// Reads the outreach@ inbox (gmail.readonly) once an hour and reacts to emails from leads:
//   real reply      → tags email_replied + reply_at:<iso>, logs a note, red flag "Reply waiting on us", Slack
//   unsubscribe/no  → tag do_not_email (all automatic emails stop for good)
//   bounce          → tag email_bad on the failed address
//   out-of-office   → ignored
// Only headers and Gmail's short snippet are read. Rules only, no AI cost.

import { accessToken } from '@/lib/gmail'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Db = any
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Row = Record<string, any>

export const READ_SCOPE = 'https://www.googleapis.com/auth/gmail.readonly'
const SEEN_KEY = 'inbox_seen'
export const STOP_TAGS = ['email_replied', 'do_not_email', 'email_bad']

const AUTO_SUBJECT = /out of (the )?office|automatic reply|auto[- ]?reply|autoreply|away from|on vacation|on leave|abwesen|ausente|fuera de la oficina/i
const OPT_OUT = /unsubscribe|remove me|take me off|stop (emailing|sending|contacting)|do not (email|contact)|don'?t (email|contact)|not interested|no thank(s| you)|opt[- ]?out/i
const BOUNCE_FROM = /mailer-daemon|postmaster|mail delivery/i
const BOUNCE_SUBJECT = /undeliver|delivery status notification|delivery (has )?failed|returned mail|failure notice|address not found/i
const SITE = 'https://signarama-crm.vercel.app'

const emailOf = (from: string) => (from.match(/<([^>]+)>/)?.[1] || from).trim().toLowerCase()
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

export async function processInbox(db: Db) {
  const res = { canRead: false, checked: 0, replies: 0, optOuts: 0, bounces: 0, autoReplies: 0, newReplies: [] as { name: string; company: string | null; email: string; subject: string; snippet: string; url: string }[], error: null as string | null }
  const st = await inboxStatus()
  if (!st.canRead || !st.token) { res.error = st.ok ? 'Gmail connected without read permission: reconnect in Settings → Connections' : st.reason || null; return res }
  res.canRead = true
  const token = st.token

  const { data: seenRow } = await db.from('app_settings').select('value').eq('key', SEEN_KEY).maybeSingle()
  const seen: string[] = Array.isArray(seenRow?.value) ? seenRow.value : []
  const seenSet = new Set(seen)

  // Up to 3 pages (300 messages) of the last 3 days, newest first; skip what was already handled.
  const ids: string[] = []
  let pageToken = ''
  for (let page = 0; page < 3; page++) {
    const list = await gmail(token, `messages?maxResults=100&q=${encodeURIComponent('in:inbox newer_than:3d -from:me')}${pageToken ? `&pageToken=${pageToken}` : ''}`)
    ids.push(...(list.messages || []).map((m: Row) => m.id).filter((id: string) => !seenSet.has(id)))
    pageToken = list.nextPageToken || ''
    if (!pageToken) break
  }
  ids.splice(80) // at most 80 new messages per run; the rest next hour
  const done: string[] = []

  for (const id of ids) {
    const m = await gmail(token, `messages/${id}?format=metadata&metadataHeaders=From&metadataHeaders=Subject&metadataHeaders=Auto-Submitted&metadataHeaders=X-Autoreply&metadataHeaders=Precedence&metadataHeaders=Date`)
    done.push(id)
    res.checked++
    const h = Object.fromEntries(((m.payload?.headers || []) as Row[]).map(x => [String(x.name).toLowerCase(), String(x.value)]))
    const from = h.from || '', subject = h.subject || '', snippet = String(m.snippet || '').replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&')
    const at = new Date(Number(m.internalDate) || Date.now()).toISOString()

    // Bounce: find the failed address inside the notice.
    if (BOUNCE_FROM.test(from) || BOUNCE_SUBJECT.test(subject)) {
      const addr = (snippet.match(/[\w.+-]+@[\w-]+\.[\w.-]+/) || [])[0]?.toLowerCase()
      if (addr && !/signarama/i.test(addr)) { if (await tagLeads(db, addr, ['email_bad'], `Email to ${addr} bounced (${subject}). No more emails will be sent to this address.`)) res.bounces++ }
      continue
    }
    const sender = emailOf(from)
    const leads = await leadsFor(db, sender)
    if (!leads.length) continue
    const auto = (h['auto-submitted'] && h['auto-submitted'] !== 'no') || h['x-autoreply'] || /auto_reply|bulk/i.test(h.precedence || '') || AUTO_SUBJECT.test(subject)
    if (auto) { res.autoReplies++; continue }

    const optOut = OPT_OUT.test(`${subject} ${snippet.slice(0, 160)}`)
    for (const l of leads) {
      const tags = new Set<string>((l.tags || []).filter((t: string) => !t.startsWith('reply_at:')))
      tags.add('email_replied'); tags.add(`reply_at:${at}`)
      if (optOut) tags.add('do_not_email')
      await db.from('leads').update({ tags: [...tags] }).eq('id', l.id)
      await db.from('activities').insert({ lead_id: l.id, type: 'note', outcome: optOut ? 'opt_out' : 'reply', body: `${optOut ? 'Asked not to be emailed' : 'Email reply'} from ${nameOf(from) || sender} — "${subject}": ${snippet.slice(0, 300)}` })
    }
    if (optOut) res.optOuts++
    else {
      res.replies++
      const l = leads[0]
      res.newReplies.push({ name: [l.first_name, l.last_name].filter(Boolean).join(' ') || nameOf(from) || sender, company: l.company, email: sender, subject, snippet: snippet.slice(0, 200), url: `${SITE}/leads/${l.id}` })
    }
  }

  if (done.length) {
    const keep = [...done, ...seen].slice(0, 1500)
    await db.from('app_settings').upsert({ key: SEEN_KEY, value: keep }, { onConflict: 'key' })
  }
  return res
}

async function leadsFor(db: Db, email: string): Promise<Row[]> {
  if (!email || /signarama/i.test(email)) return []
  const { data } = await db.from('leads').select('id, first_name, last_name, company, tags, email').ilike('email', email.replace(/[\\%_]/g, m => `\\${m}`))
  return data || []
}

async function tagLeads(db: Db, email: string, add: string[], note: string | null) {
  const leads = await leadsFor(db, email)
  for (const l of leads) {
    const tags = new Set<string>(l.tags || []); add.forEach(t => tags.add(t))
    await db.from('leads').update({ tags: [...tags] }).eq('id', l.id)
    if (note) await db.from('activities').insert({ lead_id: l.id, type: 'note', outcome: 'bounce', body: note })
  }
  return leads.length > 0
}
