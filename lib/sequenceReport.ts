// What each Apollo sequence produced: Apollo's email stats + what happened to those people in the CRM.
// A person counts for a sequence only if the CRM conversation started AFTER they were added to it
// (a warm/manual lead created after enrollment, or the Apollo contact itself moved past "new").

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Db = any
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Row = Record<string, any>
export const SEQ_REPORT_KEY = 'sequence_report'

export type SeqResult = {
  id: string; name: string; active: boolean; createdAt: string
  apollo: { enrolled: number; delivered: number; opened: number; replied: number; bounced: number; unsubscribed: number }
  crm: { conversations: number; cameInWarm: number; quoted: number; won: number; wonValue: number; quotedValue: number }
  deals: { leadId: string; name: string; company: string | null; stage: string; value: number | null; how: string }[]
  at: string
}

const H = () => ({ 'Content-Type': 'application/json', 'x-api-key': process.env.APOLLO_API_KEY || '' })
const norm = (s: unknown) => String(s || '').trim().toLowerCase()
const clean = (s: string) => s.replace(/&amp;/g, '&')

export async function listSequences() {
  const r = await fetch('https://api.apollo.io/api/v1/emailer_campaigns/search', { method: 'POST', headers: H(), body: JSON.stringify({ per_page: 100 }) })
  if (!r.ok) throw new Error(`Apollo sequences ${r.status}`)
  return ((await r.json()).emailer_campaigns || []).filter((s: Row) => !s.archived) as Row[]
}

export async function sequenceReport(db: Db, seq: Row): Promise<SeqResult> {
  // 1. Everyone ever enrolled, with the date they were added to THIS sequence.
  const people: { id: string; email: string; nameCo: string; added: string }[] = []
  let enrolled = 0
  for (let page = 1; page <= 60; page++) {
    const r = await fetch('https://api.apollo.io/api/v1/contacts/search', { method: 'POST', headers: H(), body: JSON.stringify({ emailer_campaign_ids: [seq.id], page, per_page: 100 }) })
    if (!r.ok) throw new Error(`Apollo contacts ${r.status}`)
    const d = await r.json()
    enrolled = d.pagination?.total_entries ?? enrolled
    for (const c of (d.contacts || []) as Row[]) {
      const st = ((c.contact_campaign_statuses || []) as Row[]).find(s => s.emailer_campaign_id === seq.id)
      people.push({
        id: c.id, email: norm(c.email),
        nameCo: c.first_name && c.last_name && (c.organization_name || c.account?.name) ? `${norm(c.first_name)} ${norm(c.last_name)}|${norm(c.organization_name || c.account?.name)}` : '',
        added: st?.added_at || c.created_at,
      })
    }
    if (page >= (d.pagination?.total_pages ?? 1)) break
  }

  // 2. Match them to CRM leads.
  const emails = [...new Set(people.map(p => p.email).filter(Boolean))]
  const ids = people.map(p => p.id)
  const rows: Row[] = []
  const cols = 'id, first_name, last_name, email, company, source, source_subtype, stage, deal_value, apollo_id, created_at'
  for (let i = 0; i < ids.length; i += 200) { const { data } = await db.from('leads').select(cols).in('apollo_id', ids.slice(i, i + 200)); rows.push(...(data || [])) }
  for (let i = 0; i < emails.length; i += 200) { const { data } = await db.from('leads').select(cols).neq('source', 'apollo').in('email', emails.slice(i, i + 200)); rows.push(...(data || [])) }
  const byApollo = new Map(rows.filter(r => r.apollo_id).map(r => [r.apollo_id, r]))
  const byEmail = new Map<string, Row[]>()
  for (const r of rows) if (r.source !== 'apollo' && r.email) { const k = norm(r.email); byEmail.set(k, [...(byEmail.get(k) || []), r]) }

  const RANK: Record<string, number> = { new: 0, contacted: 1, quoted: 2, negotiating: 3, won: 4, completed: 4 }
  const crm = { conversations: 0, cameInWarm: 0, quoted: 0, won: 0, wonValue: 0, quotedValue: 0 }
  const deals: SeqResult['deals'] = []
  const seen = new Set<string>()
  for (const p of people) {
    const own = byApollo.get(p.id)
    const warm = (byEmail.get(p.email) || []).filter(r => r.created_at >= p.added) // came in after we emailed them
    const cands = [...(own && own.stage !== 'new' ? [own] : []), ...warm].filter(r => !seen.has(r.id))
    if (!cands.length) continue
    cands.forEach(r => seen.add(r.id))
    crm.conversations++
    if (warm.length) crm.cameInWarm++
    const best = cands.sort((a, b) => (RANK[b.stage] ?? -1) - (RANK[a.stage] ?? -1))[0]
    const how = warm.length ? `Came in as ${warm[0].source_subtype || warm[0].source} after the sequence` : 'Replied / worked from Apollo'
    if (['won', 'completed'].includes(best.stage)) { crm.won++; crm.wonValue += best.deal_value || 0 }
    else if (['quoted', 'negotiating'].includes(best.stage)) { crm.quoted++; crm.quotedValue += best.deal_value || 0 }
    if ((RANK[best.stage] ?? 0) >= 2) deals.push({ leadId: best.id, name: [best.first_name, best.last_name].filter(Boolean).join(' ') || best.email, company: best.company, stage: best.stage, value: best.deal_value, how })
  }

  return {
    id: seq.id, name: clean(seq.name), active: !!seq.active, createdAt: seq.created_at,
    apollo: { enrolled, delivered: seq.unique_delivered || 0, opened: seq.unique_opened || 0, replied: seq.unique_replied || 0, bounced: seq.unique_bounced || 0, unsubscribed: seq.unique_unsubscribed || 0 },
    crm, deals, at: new Date().toISOString(),
  }
}
