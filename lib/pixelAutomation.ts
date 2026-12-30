// Automatic follow-up emails for website visitors (Web Pixel leads). Runs inside the hourly ingest.
// Sends the email the cadence says is due, from outreach@ with the signature, and logs it,
// which moves the lead to its next step. Calls and texts stay with a person.
// Stops as soon as a person takes over: the lead leaves New, someone logs a call or text,
// they replied to Revscale, or the sentiment is negative.

import { followUp, groupTouches, type TouchLike } from '@/lib/cadence'
import { stepTemplate } from '@/lib/templates'
import { inBusinessHours } from '@/lib/intake'
import { DoNotEmailError, getGmailToken, loadSignature, sendGmail } from '@/lib/sendEmail'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Db = any
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Row = Record<string, any>

import { DEFAULT_PIXEL, PIXEL_KEY, type PixelAutomation } from '@/lib/pixelSettings'
const VALID = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const DAY = 86_400_000

export async function loadPixel(db: Db): Promise<PixelAutomation> {
  const { data } = await db.from('app_settings').select('value').eq('key', PIXEL_KEY).maybeSingle()
  return { ...DEFAULT_PIXEL, ...((data?.value || {}) as Partial<PixelAutomation>) }
}

/** The email to send for this step, or null when the step needs a person (a call or text to someone with a phone). */
export function pixelEmail(l: Row, stepIndex: number) {
  const first = l.first_name ? l.first_name.charAt(0).toUpperCase() + l.first_name.slice(1).toLowerCase() : 'there'
  const fill = { first, need: null, ask: null, company: l.company || null, industry: null }
  const hasPhone = !!(l.phone && l.phone.replace(/\D/g, '').length >= 10)
  if (stepIndex === 1 || stepIndex === 3) {
    if (hasPhone) return null // call / text step: leave it on Today for a person
    const t = stepTemplate('web_pixel', stepIndex, fill)
    return { subject: t.subject, body: t.email.replace('I tried to give you a call as well. ', '') }
  }
  const t = stepTemplate('web_pixel', stepIndex, fill) // 0, 2, 4, and >=5 = monthly check-in
  return { subject: t.subject, body: t.email }
}

/** dry = list what would be sent now, send nothing (ignores the on/off switch and business hours). */
export async function processPixelEmails(db: Db, now = Date.now(), dry = false) {
  const res = { due: 0, sent: 0, needsPerson: 0, skipped: 0, failed: 0, firstError: null as string | null, preview: [] as { step: string; subject: string; hasPhone: boolean }[] }
  const cfg = await loadPixel(db)
  if (!dry && (!cfg.enabled || !inBusinessHours(new Date(now)))) return res

  const since = new Date(now - DAY).toISOString()
  const { count: today } = await db.from('activities').select('id', { count: 'exact', head: true }).eq('type', 'email').eq('outcome', 'auto').gte('created_at', since)
  const budget = Math.min(cfg.perRun, Math.max(0, cfg.perDay - (today || 0)))
  if (!budget && !dry) return res

  const { data: leads } = await db.from('leads')
    .select('id, first_name, last_name, email, phone, company, stage, source, source_subtype, tags, created_at, next_step, next_step_due')
    .eq('source_subtype', 'web_pixel').eq('stage', 'new').not('email', 'is', null).limit(1000)
  const ids = (leads || []).map((l: Row) => l.id)
  const acts: TouchLike[] = []
  for (let i = 0; i < ids.length; i += 200) {
    const { data } = await db.from('activities').select('lead_id, type, created_at, outcome').in('lead_id', ids.slice(i, i + 200)).in('type', ['call', 'email', 'sms', 'stage_change'])
    acts.push(...(data || []))
  }
  const by = groupTouches(acts)

  const todo: { l: Row; f: NonNullable<ReturnType<typeof followUp>> }[] = []
  for (const l of (leads || []) as Row[]) {
    const tags: string[] = l.tags || []
    const mine = by.get(l.id) || []
    if (!VALID.test(String(l.email).trim()) || /@(gdm\.)?signarama/i.test(l.email)) continue // never our own team
    if (tags.some(t => ['email_replied', 'do_not_email', 'email_bad'].includes(t)) || tags.includes('rs:replied') || tags.some(t => /^sentiment:(negative|not_interested|unsubscribe)/.test(t))) continue
    if (mine.some(a => a.type === 'call' || a.type === 'sms')) continue // a person is working it
    const f = followUp(l as never, mine, now)
    if (!f || !['due', 'overdue'].includes(f.state) || f.stepIndex < 0) continue
    // Never two emails within 2 days, whatever the cadence says.
    const lastEmail = mine.filter(a => a.type === 'email').map(a => a.created_at).sort().pop()
    if (lastEmail && now - new Date(lastEmail).getTime() < 2 * DAY) continue
    todo.push({ l, f })
  }
  res.due = todo.length
  if (!todo.length) return res

  todo.sort((a, b) => b.f.daysOverdue - a.f.daysOverdue)
  if (dry) {
    for (const { l, f } of todo) {
      const m = pixelEmail(l, f.stepIndex)
      if (!m) res.needsPerson++
      else res.preview.push({ step: f.label, subject: m.subject, hasPhone: !!l.phone })
    }
    return res
  }
  let token: string
  try { token = await getGmailToken() } catch (e) { res.firstError = (e as Error).message; return res }
  const sig = await loadSignature(db)

  for (const { l, f } of todo) {
    if (res.sent >= budget) break
    const m = pixelEmail(l, f.stepIndex)
    if (!m) { res.needsPerson++; continue }
    const to = String(l.email).trim()
    try {
      await sendGmail(token, sig, to, m.subject, m.body)
      await db.from('activities').insert({ lead_id: l.id, type: 'email', outcome: 'auto', body: `Automatic email to ${to} — "${m.subject}" (${f.label}): ${m.body.slice(0, 160)}` })
      res.sent++
    } catch (e) {
      if (e instanceof DoNotEmailError) { // on the list but not tagged yet
        await db.from('leads').update({ tags: [...(l.tags || []), 'do_not_email'] }).eq('id', l.id)
        res.skipped++; continue
      }
      res.failed++
      res.firstError ??= (e as Error).message
      if (res.failed >= 3) break // Gmail trouble: stop, try again next hour
    }
  }
  return res
}
