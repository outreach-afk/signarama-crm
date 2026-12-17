// Pipeline check: rules that flag leads at risk of being lost. Pure code, no AI cost.
// Used live on Today and the Pipeline board, and once a day on the server for the Slack digest.

import type { FollowUp } from '@/lib/cadence'
import { sentiment } from '@/lib/leads'
import { sizeOf } from '@/lib/opportunity'

const DAY = 86_400_000
const HOUR = 3_600_000

export type FlagKey =
  | 'not_contacted' | 'overdue' | 'quote_cold' | 'reply_waiting' | 'big_job_idle'
  | 'stalled' | 'no_value' | 'no_owner' | 'no_contact_info' | 'backlog'

export type FlagLevel = 'red' | 'amber'
export type Flag = { key: FlagKey; level: FlagLevel; text: string }

/** Order = priority on Today. `fix` is the one thing to do about it. */
export const FLAG_INFO: Record<FlagKey, { level: FlagLevel; label: string; fix: string }> = {
  not_contacted: { level: 'red', label: 'Not contacted yet', fix: 'Call now. Inquiries reached within the hour close far more often.' },
  reply_waiting: { level: 'red', label: 'Reply waiting on us', fix: 'They answered our outreach. Reply today.' },
  quote_cold: { level: 'red', label: 'Quote going cold', fix: 'Call about the quote: any questions, and when do they want it installed?' },
  big_job_idle: { level: 'red', label: 'Large job, no recent contact', fix: 'Large jobs get a touch at least every 3 days.' },
  overdue: { level: 'red', label: 'Follow-up 2+ days late', fix: 'Do the step now, or push it with Later if there is a reason.' },
  stalled: { level: 'amber', label: 'Cadence done, no quote', fix: 'Quote it, mark it lost with a reason, or set a date to check back.' },
  no_value: { level: 'amber', label: 'Quoted or won, no $ value', fix: 'Enter the job value so the pipeline and reports show real money.' },
  no_owner: { level: 'amber', label: 'No owner', fix: 'Assign someone so it shows on their Today list.' },
  no_contact_info: { level: 'amber', label: 'No phone or email', fix: 'Find a phone or email, or close it as unqualified.' },
  backlog: { level: 'amber', label: 'Never contacted (30+ days)', fix: 'Send one re-engagement email, or close it.' },
}
export const FLAG_ORDER = Object.keys(FLAG_INFO) as FlagKey[]

type L = {
  created_at: string; stage: string; source: string; source_subtype?: string | null
  deal_value?: number | null; assigned_to?: string | null; phone?: string | null; email?: string | null; tags?: string[] | null
}

const QUOTE = ['quoted', 'negotiating']
const CLOSED = ['won', 'completed', 'lost', 'unqualified']
// Walk-ins and phone calls already spoke to us, so they are never 'not contacted'.
const firstContactLead = (l: L) => l.source_subtype === 'inquiry' || l.source === 'referral' || l.source === 'website'
const ago = (ms: number) => { const d = Math.floor(ms / DAY); return d >= 1 ? `${d} day${d === 1 ? '' : 's'}` : `${Math.max(1, Math.floor(ms / HOUR))} h` }

/** Flags for one lead. `f` is its follow-up (null for cold Apollo contacts and closed leads). */
export function flagsFor(l: L, f: FollowUp | null, now = Date.now()): Flag[] {
  const out: Flag[] = []
  const add = (key: FlagKey, text: string) => out.push({ key, level: FLAG_INFO[key].level, text })
  const tags = l.tags || []

  if (['won', 'completed'].includes(l.stage) && !l.deal_value) add('no_value', 'Won with no job value')
  if (CLOSED.includes(l.stage)) return out

  if (l.stage === 'new' && l.source === 'revscale' && tags.includes('rs:replied') && sentiment(l as never)?.tone !== 'negative') add('reply_waiting', 'Replied, nobody picked it up')
  // Email reply seen in the outreach@ inbox and nobody has called, emailed or texted since.
  const replyAt = tags.find(t => t.startsWith('reply_at:'))?.slice(9)
  if (replyAt && !tags.includes('do_not_email') && !out.some(x => x.key === 'reply_waiting') && (!f?.lastTouchAt || f.lastTouchAt < replyAt))
    add('reply_waiting', `Replied by email ${ago(now - new Date(replyAt).getTime())} ago`)
  if (!f) return out

  const age = now - new Date(l.created_at).getTime()
  const lastTouch = f.lastTouchAt ? new Date(f.lastTouchAt).getTime() : null
  const idle = now - (lastTouch ?? new Date(l.created_at).getTime())

  if (f.state === 'backlog') add('backlog', `Arrived ${ago(age)} ago, no contact logged`)
  else if (!f.touches && firstContactLead(l) && !QUOTE.includes(l.stage) && age > HOUR) add('not_contacted', `Waiting ${ago(age)} for first contact`)

  if (QUOTE.includes(l.stage)) {
    if (idle > 5 * DAY) add('quote_cold', `No contact for ${ago(idle)} since the quote`)
    if (!l.deal_value) add('no_value', 'Quoted with no job value')
  }
  if (sizeOf(tags).size === 'large' && f.state !== 'backlog' && idle > 3 * DAY && !out.some(x => x.key === 'quote_cold')) add('big_job_idle', `Large job, last contact ${ago(idle)} ago`)
  if (f.state === 'overdue' && f.daysOverdue >= 2 && !out.some(x => x.key === 'not_contacted')) add('overdue', `${f.label}: ${f.daysOverdue} days late`)
  if (l.stage === 'contacted' && f.step === null && f.stepIndex >= f.cadence.steps.length) add('stalled', 'All follow-up steps done, still no quote')
  if (!l.assigned_to) add('no_owner', 'Nobody owns this lead')
  if (!l.phone && !l.email) add('no_contact_info', 'No way to reach them')
  return out
}

export const worst = (fl: Flag[]): FlagLevel | null => (fl.some(x => x.level === 'red') ? 'red' : fl.length ? 'amber' : null)
export const FLAG_COLOR: Record<FlagLevel, string> = { red: '#EF4444', amber: '#F59E0B' }
