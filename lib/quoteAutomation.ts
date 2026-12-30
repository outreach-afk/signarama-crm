// What happens automatically after a lead is moved to Quoted (runs with every hourly Revscale sync):
//   1. Apollo: the contact is found or created and added to the chosen Apollo sequence (if switched on).
//   2. Text: one day after the move, one text from the RingCentral number: "did you get the quote?"
//      Business hours only, once per lead, logged as a note so it never replaces the follow-up call.
// Only leads moved to Quoted after the automation was switched on are touched: no surprise texts to old quotes.
import type { adminDb } from '@/lib/sync'
import { sendSms, toE164 } from '@/lib/messaging'
import { inBusinessHours } from '@/lib/intake'

type Db = ReturnType<typeof adminDb>
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Row = Record<string, any>

import { DEFAULT_QUOTE_AUTOMATION, DEFAULT_QUOTE_SMS, QUOTE_KEY, type QuoteAutomation } from '@/lib/quoteSettings'
export { DEFAULT_QUOTE_AUTOMATION, DEFAULT_QUOTE_SMS, QUOTE_KEY, type QuoteAutomation }

const DAY = 86_400_000
const MAX_PER_RUN = 20

export async function loadQuoteAutomation(db: Db): Promise<QuoteAutomation> {
  const { data } = await db.from('app_settings').select('value').eq('key', QUOTE_KEY).maybeSingle()
  return { ...DEFAULT_QUOTE_AUTOMATION, ...((data?.value as Partial<QuoteAutomation>) || {}) }
}

export function quoteSmsText(template: string, lead: Row) {
  const product = (lead.project_type || '').trim()
  return template
    .replace(/\{first\}/g, (lead.first_name || 'there').replace(/\b[a-z]/g, (c: string) => c.toUpperCase()))
    .replace(/\{about\}/g, product && !/not something|^inquiry$|^sign$/i.test(product) ? ` for your ${product.toLowerCase()}` : '')
    .replace(/\{company\}/g, lead.company || 'your business')
}

const apolloHeaders = () => ({ 'Content-Type': 'application/json', 'Cache-Control': 'no-cache', 'x-api-key': process.env.APOLLO_API_KEY || '' })

/** Find the Apollo contact for this email, or create one. Never writes apollo_id on the lead (the Apollo sync owns that column). */
async function apolloContactId(lead: Row): Promise<{ id: string } | { error: string }> {
  const tagged = (lead.tags || []).find((t: string) => t.startsWith('apollo_contact:'))
  if (tagged) return { id: tagged.slice(15) }
  if (lead.source === 'apollo' && lead.apollo_id) return { id: lead.apollo_id }
  const s = await fetch('https://api.apollo.io/api/v1/contacts/search', {
    method: 'POST', headers: apolloHeaders(), body: JSON.stringify({ q_keywords: lead.email, per_page: 5 }),
  })
  if (!s.ok) return { error: `Apollo search ${s.status}: ${(await s.text()).slice(0, 160)}` }
  const found = ((await s.json()).contacts || []).find((c: Row) => (c.email || '').toLowerCase() === lead.email.toLowerCase())
  if (found) return { id: found.id }
  const c = await fetch('https://api.apollo.io/api/v1/contacts', {
    method: 'POST', headers: apolloHeaders(),
    body: JSON.stringify({
      first_name: lead.first_name || undefined, last_name: lead.last_name || undefined, email: lead.email,
      organization_name: lead.company || undefined, title: lead.title || undefined, direct_phone: lead.phone || undefined,
      label_names: ['CRM quoted'],
    }),
  })
  if (!c.ok) return { error: `Apollo create ${c.status}: ${(await c.text()).slice(0, 160)}` }
  const id = (await c.json()).contact?.id
  return id ? { id } : { error: 'Apollo did not return a contact id' }
}

async function enroll(cfg: QuoteAutomation, contactId: string): Promise<{ ok: true } | { ok: false; reason: string }> {
  const r = await fetch(`https://api.apollo.io/api/v1/emailer_campaigns/${cfg.sequenceId}/add_contact_ids`, {
    method: 'POST', headers: apolloHeaders(),
    body: JSON.stringify({ emailer_campaign_id: cfg.sequenceId, contact_ids: [contactId], send_email_from_email_account_id: cfg.mailboxId, status: 'active' }),
  })
  const text = await r.text()
  if (!r.ok) return { ok: false, reason: `Apollo ${r.status}: ${text.slice(0, 160)}` }
  try {
    const d = JSON.parse(text)
    if ((d.skipped_contact_ids || {})[contactId] || (Array.isArray(d.skipped_contact_ids) && d.skipped_contact_ids.includes(contactId))) {
      const why = (d.skipped_contact_ids || {})[contactId] || 'skipped by Apollo'
      return { ok: false, reason: `Apollo skipped them: ${String(why).replace(/_/g, ' ')}` }
    }
  } catch { /* plain OK */ }
  return { ok: true }
}

export async function processQuoted(db: Db, now = Date.now()) {
  const res = { checked: 0, enrolled: 0, enrollSkipped: 0, texted: 0, textWaiting: 0, textFailed: 0, firstError: null as string | null }
  const cfg = await loadQuoteAutomation(db)
  if ((!cfg.smsEnabled && !cfg.apolloEnabled) || !cfg.startedAt) return res
  const startedAt = new Date(cfg.startedAt).getTime()

  const { data: leads } = await db.from('leads').select('id, first_name, last_name, email, phone, company, title, project_type, tags, source, apollo_id')
    .eq('stage', 'quoted').limit(500)
  const todo = (leads || []).filter(l => {
    const t: string[] = l.tags || []
    if (t.includes('do_not_email')) return false // asked us to stop: no sequence and no automatic text
    const needApollo = cfg.apolloEnabled && cfg.sequenceId && cfg.mailboxId && l.email && !t.some(x => x.startsWith('quote_seq'))
    const needSms = cfg.smsEnabled && !t.some(x => x.startsWith('quote_sms'))
    return needApollo || needSms
  })
  if (!todo.length) return res

  // When did each one move to Quoted? The latest stage change on the lead.
  const quotedAt = new Map<string, number>()
  for (let i = 0; i < todo.length; i += 200) {
    const { data: acts } = await db.from('activities').select('lead_id, created_at').eq('type', 'stage_change')
      .in('lead_id', todo.slice(i, i + 200).map(l => l.id)).order('created_at', { ascending: false })
    for (const a of acts || []) if (!quotedAt.has(a.lead_id)) quotedAt.set(a.lead_id, new Date(a.created_at).getTime())
  }

  let budget = MAX_PER_RUN
  for (const l of todo) {
    const at = quotedAt.get(l.id)
    if (!at || at < startedAt) continue // quoted before the automation existed
    if (budget-- <= 0) break
    res.checked++
    const tags: string[] = [...(l.tags || [])]
    const notes: { body: string }[] = []

    if (cfg.apolloEnabled && cfg.sequenceId && cfg.mailboxId && l.email && !tags.some(x => x.startsWith('quote_seq'))) {
      const c = await apolloContactId(l)
      if ('error' in c) { tags.push('quote_seq:failed'); res.enrollSkipped++; res.firstError ??= c.error; notes.push({ body: `Not added to Apollo "${cfg.sequenceName}": ${c.error}` }) }
      else {
        if (!tags.some(x => x.startsWith('apollo_contact:'))) tags.push(`apollo_contact:${c.id}`)
        const e = await enroll(cfg, c.id)
        if (e.ok) { tags.push('quote_seq:ok'); res.enrolled++; notes.push({ body: `Added to Apollo sequence "${cfg.sequenceName}" (sending from ${cfg.mailboxEmail || 'the chosen mailbox'}).` }) }
        else { tags.push('quote_seq:skipped'); res.enrollSkipped++; res.firstError ??= e.reason; notes.push({ body: `Not added to Apollo "${cfg.sequenceName}": ${e.reason}` }) }
      }
    }

    if (cfg.smsEnabled && !tags.some(x => x.startsWith('quote_sms'))) {
      const age = now - at
      if (age > 7 * DAY) tags.push('quote_sms:skipped')
      else if (!toE164(l.phone)) tags.push('quote_sms:no_mobile')
      else if (age < DAY || !inBusinessHours(new Date(now))) res.textWaiting++
      else {
        const text = quoteSmsText(cfg.smsText || DEFAULT_QUOTE_SMS, l)
        const r = await sendSms(l.phone, text)
        if (r.ok) { tags.push('quote_sms:sent'); res.texted++; notes.push({ body: `Automatic quote follow-up text sent to ${l.phone}: ${text}` }) }
        else { tags.push('quote_sms:failed'); res.textFailed++; res.firstError ??= r.error; notes.push({ body: `Automatic quote follow-up text NOT sent: ${r.error}` }) }
      }
    }

    if (tags.length !== (l.tags || []).length) await db.from('leads').update({ tags }).eq('id', l.id)
    if (notes.length) await db.from('activities').insert(notes.map(n => ({ lead_id: l.id, type: 'note', outcome: 'quote_auto', body: n.body })))
  }
  return res
}

/** Active sequences and sending mailboxes, for the Settings picker. */
export async function apolloOptions() {
  const [s, m] = await Promise.all([
    fetch('https://api.apollo.io/api/v1/emailer_campaigns/search', { method: 'POST', headers: apolloHeaders(), body: JSON.stringify({ per_page: 100 }) }),
    fetch('https://api.apollo.io/api/v1/email_accounts', { headers: apolloHeaders() }),
  ])
  const seq = s.ok ? ((await s.json()).emailer_campaigns || []) : []
  const mb = m.ok ? ((await m.json()).email_accounts || []) : []
  return {
    sequences: seq.filter((x: Row) => !x.archived).map((x: Row) => ({ id: x.id, name: x.name, active: !!x.active, steps: x.num_steps ?? null })),
    mailboxes: mb.filter((x: Row) => x.active).map((x: Row) => ({ id: x.id, email: x.email, default: !!x.default })),
    errors: [!s.ok && `sequences ${s.status}`, !m.ok && `mailboxes ${m.status}`].filter(Boolean),
  }
}
