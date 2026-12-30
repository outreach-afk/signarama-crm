// Reads the outreach@ inbox (gmail.readonly) once an hour and reacts to emails from leads:
//   real reply      → tags email_replied + reply_at:<iso>, logs a note, red flag "Reply waiting on us", Slack
//   unsubscribe/no  → do-not-email list (lib/suppression): sender, the address we wrote to, and any address they name
//   bounce          → tag email_bad on the failed address
//   out-of-office   → ignored
// People often answer from another address (work instead of personal, or Gmail with dots), so a reply is matched by
// sender, by the address we originally wrote to in that thread, and by addresses in the text. Rules only, no AI cost.

import { accessToken } from '@/lib/gmail'
import { emailsIn, leadsForEmail, suppress } from '@/lib/suppression'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Db = any
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Row = Record<string, any>

export const READ_SCOPE = 'https://www.googleapis.com/auth/gmail.readonly'
const SEEN_KEY = 'inbox_seen'
export const STOP_TAGS = ['email_replied', 'do_not_email', 'email_bad']

const AUTO_SUBJECT = /out of (the )?office|automatic reply|auto[- ]?reply|autoreply|away from|on vacation|on leave|abwesen|ausente|fuera de la oficina/i
const OPT_OUT = /unsubscribe|\b(remove|delete) (me|us)\b|\b(remove|delete) (my|our|this)\b.{0,25}\b(e-?mail|address|name|contact|info)|\b(remove|delete)\b[^.\n]{0,60}\b(mailing|e-?mail|contact|marketing|distribution)? ?list\b|take (me|us|my)\b[^.\n]{0,30}\boff\b|(stop|quit|cease) (all )?(e-?mail|sending|contacting|messag|writing|spam)|(do not|don'?t|never) (e-?mail|contact|message|write) (me|us|this|again)|(do not|don'?t|never|stop) send(ing)? (me |us )?(any )?(more |further )?(e-?mails?|messages?|these|this)|not interested(?! in (the|that|a|this)\b)|opt(ed|ing)?[- ]?(me )?out|no longer (wish|want) to (receive|get|hear)/i
/** Short answers that mean "stop" only when they are the whole start of the reply. */
const SHORT_NO = /^\W*(stop|not now|no|no,? thank(s| you))\b\W*(\n|$)/i
/** Angry or legal wording: removed like any opt-out, and also flagged to a person. */
const COMPLAINT = /attorney|lawyer|\bftc\b|can-?spam|legal action|lawsuit|formal complaint|harass|reporting you|\bspam(ming|mer)?\b/i
const BOUNCE_FROM = /mailer-daemon|postmaster|mail delivery/i
const BOUNCE_SUBJECT = /undeliver|delivery status notification|delivery (has )?failed|returned mail|failure notice|address not found/i
const SITE = 'https://signarama-crm.vercel.app'

const emailOf = (from: string) => (from.match(/<([^>]+)>/)?.[1] || from).trim().toLowerCase()
/** Only what they typed: cut at the quoted copy of our email, which contains our own "Unsubscribe" line. */
export const ownWords = (t: string) => t.replace(/\r/g, '').split(/\n?On [^\n]{5,200}\n?[^\n]{0,120}wrote:|\n_{8,}|\n-{2,} ?(?:Original|Forwarded)|\n\*?(?:From|De|Von):\*? |\n>/i)[0].trim().slice(0, 700)
export const classify = (own: string) => ({ complaint: COMPLAINT.test(own), optOut: OPT_OUT.test(own) || SHORT_NO.test(own) || COMPLAINT.test(own) })
function bodyText(p: Row | undefined): string {
  if (!p) return ''
  if (p.mimeType === 'text/plain' && p.body?.data) return Buffer.from(p.body.data, 'base64url').toString('utf8')
  const parts = ((p.parts || []) as Row[]).map(bodyText).filter(Boolean)
  if (parts.length) return parts[0]
  return p.mimeType === 'text/html' && p.body?.data
    ? Buffer.from(p.body.data, 'base64url').toString('utf8').replace(/<style[\s\S]*?<\/style>/gi, '').replace(/<(br|\/p|\/div|hr)[^>]*>/gi, '\n').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&#39;/g, "'").replace(/&amp;/g, '&') : ''
}
const nameOf = (from: string) => from.replace(/<[^>]+>/, '').replace(/"/g, '').trim()

async function gmail(token: string, path: string) {
  const r = await fetch(`https://gmail.googleapis.com/gmail/v1/users/me/${path}`, { headers: { Authorization: `Bearer ${token}` } })
  if (!r.ok) throw new Error(`Gmail ${r.status}: ${(await r.text()).slice(0, 200)}`)
  return r.json()
}

export async function inboxStatus() {
  const t = await accessToken()
  if (!t.ok || !t.token) return { ok: false, canRead: false, reason: 'Gmail not connected' }
  const info = await fetch(`https://oauth2.googleapis.com/tokeninfo?access_token=${t.token}`).then(r => r.json()).catch(() => ({}))
  return { ok: true, canRead: String(info.scope || '').includes('gmail.readonly'), token: t.token }
}

type Reply = { name: string; company: string | null; email: string; subject: string; snippet: string; url: string }

/** rescanDays: look again at older replies and act on opt-outs only (used to catch up after a rule change). */
export async function processInbox(db: Db, opts: { rescanDays?: number; pageToken?: string } = {}) {
  const res = { canRead: false, checked: 0, remaining: 0, replies: 0, optOuts: 0, bounces: 0, autoReplies: 0, newReplies: [] as Reply[], removed: [] as { email: string; from: string; leads: number; apollo: string }[], next: null as string | null, error: null as string | null }
  const st = await inboxStatus()
  if (!st.canRead || !st.token) { res.error = st.ok ? 'Gmail connected without read permission: reconnect in Settings → Connections' : st.reason || null; return res }
  res.canRead = true
  const token = st.token
  const rescan = !!opts.rescanDays

  const { data: seenRow, error: seenError } = await db.from('app_settings').select('value').eq('key', SEEN_KEY).maybeSingle()
  if (seenError) throw new Error(seenError.message)
  const seen: string[] = Array.isArray(seenRow?.value) ? seenRow.value : []
  const seenSet = new Set(seen)

  // Archived mail and Spam count too: an opt-out sitting in the spam folder still has to be honoured.
  const q = rescan ? `subject:re newer_than:${opts.rescanDays}d -from:me -in:sent` : 'newer_than:4d -from:me -in:sent'
  let ids: string[] = []
  let pageToken = opts.pageToken || ''
  for (let page = 0; page < (rescan ? 1 : 5); page++) {
    const list = await gmail(token, `messages?includeSpamTrash=true&maxResults=${rescan ? 40 : 100}&q=${encodeURIComponent(q)}${pageToken ? `&pageToken=${pageToken}` : ''}`)
    ids.push(...(list.messages || []).map((m: Row) => m.id).filter((id: string) => rescan || !seenSet.has(id)))
    pageToken = list.nextPageToken || ''
    if (!pageToken) break
  }
  if (rescan) res.next = pageToken || null
  res.remaining = Math.max(0, ids.length - 80)
  ids = ids.slice(0, 80)
  const done: string[] = []

  for (const id of ids) {
    const m = await gmail(token, `messages/${id}?format=metadata&metadataHeaders=From&metadataHeaders=Subject&metadataHeaders=Auto-Submitted&metadataHeaders=X-Autoreply&metadataHeaders=Precedence&metadataHeaders=Date`)
    res.checked++
    const h = Object.fromEntries(((m.payload?.headers || []) as Row[]).map(x => [String(x.name).toLowerCase(), String(x.value)]))
    const from = h.from || '', subject = h.subject || '', snippet = String(m.snippet || '').replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&')
    const at = new Date(Number(m.internalDate) || Date.now()).toISOString()
    const sender = emailOf(from)
    const finish = () => { done.push(id) }

    // Bounce: find the failed address inside the notice.
    if (BOUNCE_FROM.test(from) || BOUNCE_SUBJECT.test(subject)) {
      const addr = emailsIn(snippet)[0]
      if (!rescan && addr && await tagLeads(db, addr, ['email_bad'], `Email to ${addr} bounced (${subject}). No more emails will be sent to this address.`)) res.bounces++
      finish(); continue
    }
    if (/@(gdm\.)?signarama/.test(sender)) { finish(); continue }

    let leads = await leadsForEmail(db, sender)
    const isReply = m.threadId !== m.id || /^\s*(re|aw|sv|fw|fwd)\s*:/i.test(subject) || /unsubscribe/i.test(subject)
    if (!leads.length && !isReply) { finish(); continue } // newsletters and other mail

    // Who did we write to? The thread's own recipients, plus addresses in the message (quoted "To:" line, or typed).
    const text = bodyText((await gmail(token, `messages/${id}?format=full`)).payload) || snippet
    const own = ownWords(text)
    const wroteTo: string[] = []
    if (m.threadId !== m.id) {
      const th = await gmail(token, `threads/${m.threadId}?format=metadata&metadataHeaders=To&metadataHeaders=From`)
      for (const x of (th.messages || []) as Row[]) if ((x.labelIds || []).includes('SENT')) for (const hh of (x.payload?.headers || []) as Row[]) if (/^to$/i.test(hh.name)) wroteTo.push(...emailsIn(hh.value))
    }
    const ours = wroteTo.length > 0 || /outreach@signarama-corona\.com|signarama corona/i.test(text)
    if (!leads.length && !ours) { finish(); continue } // a reply to somebody else's conversation
    const named = [...new Set([...wroteTo, ...emailsIn(own), ...[...text.matchAll(/(?:^|\n)\*?To:\*? ([^\n]+)/g)].flatMap(x => emailsIn(x[1]))])]
    if (!leads.length) for (const e of named) leads.push(...await leadsForEmail(db, e))
    leads = [...new Map(leads.map(l => [l.id, l])).values()]

    const { optOut, complaint } = classify(/unsubscribe/i.test(subject) ? `${subject}\n${own}` : own)
    const auto = (h['auto-submitted'] && h['auto-submitted'] !== 'no') || h['x-autoreply'] || /auto_reply|bulk/i.test(h.precedence || '') || AUTO_SUBJECT.test(subject)
    if (auto) { res.autoReplies++; finish(); continue }

    if (optOut) {
      // Their own address and every address of theirs we could tie to it. Other people in the thread are left alone
      // only if we never wrote to them, which is what `named` already means.
      const what = `${complaint ? 'complaint' : 'asked to stop'} on ${at.slice(0, 10)}: "${own.replace(/\s+/g, ' ').slice(0, 160)}"`
      let hit = 0
      for (const e of new Set([sender, ...named])) {
        const r = await suppress(e, what, { db })
        if (r.added) { hit++; res.removed.push({ email: r.email, from: sender, leads: r.leads, apollo: r.apollo }) }
      }
      if (hit) res.optOuts++
      if (complaint && (hit || !rescan)) res.newReplies.push({ name: nameOf(from) || sender, company: null, email: sender, subject: `COMPLAINT, already removed from all emails. ${subject}`, snippet: own.slice(0, 200), url: leads[0] ? `${SITE}/leads/${leads[0].id}` : `${SITE}/settings` })
    }
    for (const l of leads) {
      const { data: fresh } = await db.from('leads').select('tags').eq('id', l.id).maybeSingle()
      const old: string[] = fresh?.tags || l.tags || []
      if (rescan && old.includes('email_replied')) continue
      const tags = new Set<string>(old.filter(t => !t.startsWith('reply_at:')))
      tags.add('email_replied'); tags.add(`reply_at:${at}`)
      const { error } = await db.from('leads').update({ tags: [...tags] }).eq('id', l.id)
      if (error) throw new Error(error.message)
      await db.from('activities').insert({ lead_id: l.id, type: 'note', outcome: optOut ? 'opt_out' : 'reply', body: `${optOut ? 'Asked not to be emailed' : 'Email reply'} from ${nameOf(from) || sender} (${sender}) — "${subject}": ${own.slice(0, 300) || snippet.slice(0, 300)}` })
    }
    if (!optOut && leads.length) {
      res.replies++
      const l = leads[0]
      if (!rescan) res.newReplies.push({ name: [l.first_name, l.last_name].filter(Boolean).join(' ') || nameOf(from) || sender, company: l.company, email: sender, subject, snippet: own.slice(0, 200) || snippet.slice(0, 200), url: `${SITE}/leads/${l.id}` })
    }
    finish()
  }

  if (done.length && !rescan) {
    const keep = [...done, ...seen].slice(0, 3000)
    await db.from('app_settings').upsert({ key: SEEN_KEY, value: keep }, { onConflict: 'key' })
  }
  return res
}

async function tagLeads(db: Db, email: string, add: string[], note: string | null) {
  const leads = await leadsForEmail(db, email)
  for (const l of leads) {
    const tags = new Set<string>(l.tags || []); add.forEach(t => tags.add(t))
    await db.from('leads').update({ tags: [...tags] }).eq('id', l.id)
    if (note) await db.from('activities').insert({ lead_id: l.id, type: 'note', outcome: 'bounce', body: note })
  }
  return leads.length > 0
}
