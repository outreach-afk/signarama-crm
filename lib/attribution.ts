// Who gets credit for a lead. Used by "My results" (commission) and How it works.
// Rules are strict on purpose: a number shown to Ray has to survive a second look.

type L = {
  id: string; created_at: string; updated_at?: string; email: string | null; first_name: string | null; last_name: string | null
  company: string | null; source: string; source_subtype?: string | null; stage: string; assigned_to?: string | null
  deal_value?: number | null; tags?: string[] | null
}
export type Act = { lead_id: string; type: string; created_at: string; user_id?: string | null; outcome?: string | null; body?: string | null }

const norm = (s: string) => s.toLowerCase().trim()

/** true when the person was on our Apollo outreach list before they came in warm. */
export function apolloIndex(leads: L[]) {
  const byEmail = new Map<string, string>(), byNameCo = new Map<string, string>()
  for (const l of leads) {
    if (l.source !== 'apollo') continue
    if (l.email) byEmail.set(norm(l.email), l.created_at)
    if (l.first_name && l.last_name && l.company) byNameCo.set(`${norm(l.first_name)} ${norm(l.last_name)}|${norm(l.company)}`, l.created_at)
  }
  return (l: L) => {
    const a = (l.email && byEmail.get(norm(l.email))) || (l.first_name && l.last_name && l.company && byNameCo.get(`${norm(l.first_name)} ${norm(l.last_name)}|${norm(l.company)}`)) || null
    return !!a && a < l.created_at
  }
}

export type CreditKey = 'apollo' | 'linkedin' | 'added' | 'followed_up' | 'owned'
export const CREDIT: Record<CreditKey, { label: string; tier: 'sourced' | 'worked'; hint: string; color: string }> = {
  apollo: { label: 'Apollo outreach', tier: 'sourced', color: '#8B5CF6', hint: 'On our Apollo email list before they came in, or an Apollo contact moved into a conversation.' },
  linkedin: { label: 'LinkedIn / Lead Finder', tier: 'sourced', color: '#0EA5E9', hint: 'Came from the Revscale LinkedIn or Lead Finder outreach campaigns and replied or moved forward.' },
  added: { label: 'Walk-in / call you logged', tier: 'sourced', color: '#F59E0B', hint: 'A walk-in, phone call or referral you added to the CRM.' },
  followed_up: { label: 'You followed up', tier: 'worked', color: '#10B981', hint: 'You logged at least one call, email or text, or moved the stage yourself.' },
  owned: { label: 'Your lead', tier: 'worked', color: '#64748B', hint: 'Assigned to you.' },
}

const OUTBOUND = ['linkedin_outbound', 'lead_finder']
const TOUCH = ['call', 'email', 'sms']

export type Credit = { lead: L; keys: CreditKey[]; touches: number; firstTouch: string | null; wonAt: string | null; quotedAt: string | null }

/**
 * Leads credited to `person`. `outreachOwner` = whoever runs the Apollo / LinkedIn programs:
 * those leads are credited to them even before anyone logged a touch.
 */
export function creditFor(person: string, leads: L[], acts: Act[], outreachOwner: boolean): Credit[] {
  const apolloFirst = apolloIndex(leads)
  const byLead = new Map<string, Act[]>()
  for (const a of acts) { const x = byLead.get(a.lead_id); if (x) x.push(a); else byLead.set(a.lead_id, [a]) }
  const out: Credit[] = []
  for (const l of leads) {
    const mine = (byLead.get(l.id) || []).filter(a => a.user_id === person)
    const touches = mine.filter(a => TOUCH.includes(a.type))
    const keys: CreditKey[] = []
    if (outreachOwner) {
      if ((l.source === 'revscale' && apolloFirst(l)) || (l.source === 'apollo' && l.stage !== 'new')) keys.push('apollo')
      if (l.source === 'revscale' && OUTBOUND.includes(l.source_subtype || '') && (l.stage !== 'new' || (l.tags || []).includes('rs:replied'))) keys.push('linkedin')
    }
    if (['walk_in', 'referral', 'other', 'website'].includes(l.source) && l.assigned_to === person) keys.push('added')
    if (touches.length || mine.some(a => a.type === 'stage_change')) keys.push('followed_up')
    if (!keys.length && l.assigned_to === person && l.stage !== 'new') keys.push('owned')
    if (!keys.length) continue
    const all = byLead.get(l.id) || []
    const stageAt = (re: RegExp) => all.filter(a => a.type === 'stage_change' && re.test(a.body || '')).map(a => a.created_at).sort().pop() || null
    out.push({
      lead: l, keys, touches: touches.length,
      firstTouch: touches.map(a => a.created_at).sort()[0] || null,
      wonAt: ['won', 'completed'].includes(l.stage) ? (stageAt(/→ (won|completed)/) || l.updated_at || l.created_at) : null,
      quotedAt: stageAt(/→ (quoted|negotiating)/),
    })
  }
  return out
}
