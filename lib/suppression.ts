// The do-not-email list. One row per person in private_settings (key "optout:<address>"), server-only,
// so it survives lead deletes, merges and re-imports. sendGmail() refuses every address on it.
import { createHmac, randomBytes, timingSafeEqual } from 'crypto'
import { adminDb } from '@/lib/sync'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Db = any
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Row = Record<string, any>

export const SITE = 'https://signarama-crm.vercel.app'
/** Required by CAN-SPAM in every marketing email. Source: Ray's own email signature. */
export const POSTAL_ADDRESS = 'Signarama Corona, 268 N Lincoln Ave, Ste 11, Corona, CA 92882'
const PREFIX = 'optout:'
const EMAIL = /[\w.+'-]+@[\w-]+(?:\.[\w-]+)+/g

/** Same mailbox, same key: Gmail ignores dots and +tags, so heffner.blake@ and heffnerblake@ are one person. */
export function canonicalEmail(raw: string) {
  const e = String(raw || '').trim().toLowerCase()
  const at = e.lastIndexOf('@')
  if (at < 1) return e
  let local = e.slice(0, at), domain = e.slice(at + 1)
  if (domain === 'googlemail.com') domain = 'gmail.com'
  local = local.split('+')[0]
  if (domain === 'gmail.com') local = local.replace(/\./g, '')
  return `${local}@${domain}`
}
export const emailsIn = (text: string) => [...new Set((text.match(EMAIL) || []).map(x => x.toLowerCase()))].filter(x => !/@(gdm\.)?signarama/.test(x))

/** Throws when the list cannot be read: no answer must never mean "ok to send". */
export async function isSuppressed(email: string, db: Db = adminDb()) {
  const { data, error } = await db.from('private_settings').select('key').eq('key', PREFIX + canonicalEmail(email)).maybeSingle()
  if (error) throw new Error(`Do-not-email list unavailable: ${error.message}`)
  return !!data
}

export async function listSuppressed(db: Db = adminDb()) {
  const out: { email: string; reason: string; at: string }[] = []
  for (let from = 0; ; from += 1000) {
    const { data, error } = await db.from('private_settings').select('key, value, updated_at').like('key', `${PREFIX}%`).order('key').range(from, from + 999)
    if (error) throw new Error(error.message)
    for (const r of data || []) {
      let v: Row = {}
      try { v = JSON.parse(r.value) } catch { /* old value */ }
      out.push({ email: v.email || r.key.slice(PREFIX.length), reason: v.reason || '', at: v.at || r.updated_at })
    }
    if (!data || data.length < 1000) return out
  }
}

/** Every CRM lead that is this mailbox, whatever dots or capitals were typed. */
export async function leadsForEmail(db: Db, email: string, cols = 'id, first_name, last_name, company, tags, email'): Promise<Row[]> {
  const c = canonicalEmail(email)
  if (!c.includes('@') || /@(gdm\.)?signarama/.test(c)) return []
  const esc = (s: string) => s.replace(/[\\%_]/g, m => `\\${m}`)
  const [local, domain] = [c.slice(0, c.lastIndexOf('@')), c.slice(c.lastIndexOf('@') + 1)]
  const pattern = domain === 'gmail.com' ? `${esc(local[0])}%@g%mail.com` : `${esc(local)}%@${esc(domain)}`
  const out: Row[] = []
  for (let from = 0; ; from += 1000) {
    const { data, error } = await db.from('leads').select(cols).ilike('email', pattern).order('id').range(from, from + 999)
    if (error) throw new Error(error.message)
    out.push(...(data || []))
    if (!data || data.length < 1000) break
  }
  return out.filter(l => canonicalEmail(l.email || '') === c)
}

/** Mark the person unsubscribed in Apollo too, which stops their sequences. Nothing to do when they are not there. */
async function apolloOptOut(email: string): Promise<'none' | 'done' | string> {
  const headers = { 'Content-Type': 'application/json', 'x-api-key': process.env.APOLLO_API_KEY || '' }
  const s = await fetch('https://api.apollo.io/api/v1/contacts/search', { method: 'POST', headers, body: JSON.stringify({ q_keywords: email, per_page: 10 }) })
  if (!s.ok) return `search ${s.status}`
  const hits = ((await s.json()).contacts || []).filter((c: Row) => canonicalEmail(c.email || '') === canonicalEmail(email))
  if (!hits.length) return 'none'
  for (const c of hits) {
    if (!c.email_unsubscribed) {
      const u = await fetch(`https://api.apollo.io/api/v1/contacts/${c.id}`, { method: 'PUT', headers, body: JSON.stringify({ email_opt_out: true }) })
      if (!u.ok) return `opt-out ${u.status}`
      const saved = (await u.json().catch(() => ({}))).contact
      if (saved && saved.email_unsubscribed === false) return 'opt-out not accepted by Apollo'
    }
    const seqs = [...new Set(((c.contact_campaign_statuses || []) as Row[]).filter(x => ['active', 'paused'].includes(x.status)).map(x => x.emailer_campaign_id))]
    if (seqs.length) {
      const r = await fetch('https://api.apollo.io/api/v1/emailer_campaigns/remove_or_stop_contact_ids', { method: 'POST', headers, body: JSON.stringify({ emailer_campaign_ids: seqs, contact_ids: [c.id], mode: 'stop' }) })
      if (!r.ok) return `stop sequence ${r.status}`
    }
  }
  return 'done'
}

/** Put one address on the list, tag their leads, and opt them out in Apollo. Safe to call again. */
export async function suppress(email: string, reason: string, opts: { db?: Db; apollo?: boolean } = {}) {
  const db = opts.db || adminDb()
  const clean = String(email).trim().toLowerCase()
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean) || /@(gdm\.)?signarama/.test(clean)) return { email: clean, added: false, leads: 0, apollo: 'none' }
  const already = await isSuppressed(clean, db)
  if (!already) {
    const now = new Date().toISOString()
    const { error } = await db.from('private_settings').upsert({ key: PREFIX + canonicalEmail(clean), value: JSON.stringify({ email: clean, reason: reason.slice(0, 300), at: now }), updated_at: now })
    if (error) throw new Error(error.message)
  }
  const apollo = opts.apollo === false ? 'skipped' : await apolloOptOut(clean).catch(e => String(e))
  const leads = await leadsForEmail(db, clean)
  for (const l of leads) {
    if ((l.tags || []).includes('do_not_email')) continue
    await db.from('leads').update({ tags: [...(l.tags || []), 'do_not_email'] }).eq('id', l.id)
    await db.from('activities').insert({ lead_id: l.id, type: 'note', outcome: 'opt_out', body: `Added to the do-not-email list (${reason.slice(0, 200)}). The CRM will refuse to email ${clean}.` })
  }
  return { email: clean, added: !already, leads: leads.length, apollo }
}

// ── Unsubscribe links ──
async function linkSecret(db: Db): Promise<string> {
  const key = 'unsubscribe_secret'
  const read = async () => (await db.from('private_settings').select('value').eq('key', key).maybeSingle()).data?.value as string | undefined
  const have = await read()
  if (have) return have
  await db.from('private_settings').upsert({ key, value: randomBytes(32).toString('hex') }, { onConflict: 'key', ignoreDuplicates: true })
  const made = await read()
  if (!made) throw new Error('Could not create the unsubscribe key')
  return made
}
const sign = (secret: string, email: string) => createHmac('sha256', secret).update(`unsubscribe:${email}`).digest('base64url').slice(0, 32)

export async function unsubscribeUrl(email: string, db: Db = adminDb()) {
  const e = email.trim().toLowerCase()
  return `${SITE}/unsubscribe?e=${Buffer.from(e).toString('base64url')}&t=${sign(await linkSecret(db), e)}`
}
export async function readUnsubscribe(e: string | null, t: string | null, db: Db = adminDb()) {
  if (!e || !t) return null
  const email = Buffer.from(e, 'base64url').toString()
  const a = Buffer.from(sign(await linkSecret(db), email)), b = Buffer.from(t)
  return a.length === b.length && timingSafeEqual(a, b) ? email : null
}
