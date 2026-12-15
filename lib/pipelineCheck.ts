// Daily pipeline check ("the agent"). Runs inside the hourly ingest; the first run after 7 am Pacific
// scores every open lead with lib/flags, saves the counts (so the trend can be shown to Ray) and returns
// a short digest that the hourly sync posts to Slack. Rules only: no AI cost.

import { followUp, groupTouches, type TouchLike } from '@/lib/cadence'
import { FLAG_INFO, FLAG_ORDER, flagsFor, worst, type Flag, type FlagKey } from '@/lib/flags'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Db = any
export const CHECK_KEY = 'pipeline_check'
const SITE = 'https://signarama-crm.vercel.app'

export type CheckSnapshot = {
  date: string; at: string; red: number; amber: number
  counts: Partial<Record<FlagKey, number>>
  history: { date: string; red: number; amber: number }[]
}

const pacific = (d = new Date()) => {
  const p = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Los_Angeles', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hour12: false }).formatToParts(d)
  const g = (t: string) => p.find(x => x.type === t)?.value || ''
  return { date: `${g('year')}-${g('month')}-${g('day')}`, hour: Number(g('hour')) % 24 }
}

async function pageAll(q: () => Db) {
  const out: Db[] = []
  for (let from = 0; ; from += 1000) {
    const { data, error } = await q().range(from, from + 999)
    if (error) throw error
    out.push(...(data || []))
    if (!data || data.length < 1000) break
  }
  return out
}

export async function runPipelineCheck(db: Db) {
  const cols = 'id, first_name, last_name, email, phone, company, created_at, stage, source, source_subtype, next_step, next_step_due, deal_value, assigned_to, tags'
  // Cold Apollo contacts that were never worked have no follow-up and no flags, so skip them.
  const leads = await pageAll(() => db.from('leads').select(cols).or('source.neq.apollo,stage.neq.new').order('id'))
  const acts: TouchLike[] = await pageAll(() => db.from('activities').select('lead_id, type, created_at, outcome')
    .in('type', ['call', 'email', 'sms', 'stage_change']).order('created_at'))
  const by = groupTouches(acts)
  const now = Date.now()
  const flagged: { l: Db; flags: Flag[] }[] = []
  for (const l of leads) {
    const fl = flagsFor(l, followUp(l, by.get(l.id) || [], now), now)
    if (fl.length) flagged.push({ l, flags: fl })
  }
  const counts: Partial<Record<FlagKey, number>> = {}
  for (const x of flagged) for (const f of x.flags) counts[f.key] = (counts[f.key] || 0) + 1
  const reds = flagged.filter(x => worst(x.flags) === 'red')
  return { flagged, reds, counts, red: reds.length, amber: flagged.length - reds.length }
}

export function digestText(r: Awaited<ReturnType<typeof runPipelineCheck>>, prev?: { red: number } | null) {
  const name = (l: Db) => [l.first_name, l.last_name].filter(Boolean).join(' ') || l.email || 'Unnamed'
  const trend = prev ? (r.red < prev.red ? ` (down from ${prev.red} yesterday)` : r.red > prev.red ? ` (up from ${prev.red} yesterday)` : ' (same as yesterday)') : ''
  const lines = [`*Pipeline check:* ${r.red} red flags${trend}, ${r.amber} to tidy up.`]
  const top = FLAG_ORDER.filter(k => r.counts[k]).map(k => `${FLAG_INFO[k].label}: ${r.counts[k]}`).join(' · ')
  if (top) lines.push(top)
  const rank = (x: { flags: Flag[] }) => Math.min(...x.flags.map(f => FLAG_ORDER.indexOf(f.key)))
  const list = [...r.reds].sort((a, b) => rank(a) - rank(b)).slice(0, 8)
  if (list.length) lines.push('', '*Do these first:*', ...list.map(x => `• <${SITE}/leads/${x.l.id}|${name(x.l)}>${x.l.company ? ` (${x.l.company})` : ''}: ${x.flags.filter(f => f.level === 'red').map(f => f.text).join('; ')}`))
  lines.push('', `Full list on Today: ${SITE}/today`)
  return lines.join('\n')
}

/** Once per Pacific day, after 7 am: run the check, store the snapshot, return the digest. Otherwise null. */
export async function dailyCheck(db: Db, force = false) {
  const { date, hour } = pacific()
  const { data } = await db.from('app_settings').select('value').eq('key', CHECK_KEY).maybeSingle()
  const prev = (data?.value || null) as CheckSnapshot | null
  if (!force && (hour < 7 || prev?.date === date)) return null
  const r = await runPipelineCheck(db)
  const history = [...(prev?.history || []).filter(h => h.date !== date), { date, red: r.red, amber: r.amber }].slice(-60)
  const snap: CheckSnapshot = { date, at: new Date().toISOString(), red: r.red, amber: r.amber, counts: r.counts, history }
  await db.from('app_settings').upsert({ key: CHECK_KEY, value: snap }, { onConflict: 'key' })
  const yesterday = (prev?.history || []).filter(h => h.date !== date).pop() || null
  return { red: r.red, amber: r.amber, counts: r.counts, digest: digestText(r, yesterday) }
}
