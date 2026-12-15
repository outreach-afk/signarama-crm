'use client'

// "How it works": where leads come from, what happens to them, which system does what, and what the
// sales system has produced. Built for Ray: every number is live from the CRM.
import { useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { createClient } from '@/lib/supabase/client'
import { card, h1, sub, useFollowUps, useLeads, useTeam } from '@/components/LeadBits'
import SequenceReport from '@/components/SequenceReport'
import type { Lead } from '@/types/database'

type Period = 'all' | '90' | '30'
const DAY = 86_400_000
const money = (n: number) => n >= 1000 ? `$${(n / 1000).toFixed(n >= 10000 ? 0 : 1)}k` : `$${Math.round(n)}`
const num = (n: number) => n.toLocaleString('en-US')

const SOURCES = [
  { key: 'inquiry', label: 'Website inquiry', color: '#10B981', hint: 'Filled in the quote form; Revscale Inquiry Qualifier emails them in a minute' },
  { key: 'web_pixel', label: 'Website visitor', color: '#3B82F6', hint: 'Identified by the Revscale pixel; did not fill in a form' },
  { key: 'apollo', label: 'Apollo outreach', color: '#F59E0B', hint: 'Was on our Apollo outreach list before they visited or asked for a quote, or an Apollo contact we moved into a conversation' },
  { key: 'manual', label: 'Walk-in, call, referral', color: '#A78BFA', hint: 'Added by hand in the CRM' },
] as const
const OUTCOMES = [
  { key: 'waiting', label: 'Not contacted yet', color: '#64748B' },
  { key: 'working', label: 'Being worked', color: '#3B82F6' },
  { key: 'quoted', label: 'Quoted', color: '#F59E0B' },
  { key: 'won', label: 'Won', color: '#10B981' },
  { key: 'lost', label: 'Lost', color: '#EF4444' },
  { key: 'unqualified', label: 'Unqualified', color: '#94A3B8' },
] as const
type SKey = typeof SOURCES[number]['key']
type OKey = typeof OUTCOMES[number]['key']

const norm = (s: string | null | undefined) => (s || '').trim().toLowerCase()

/** Apollo contact creation date by email and by name+company, to tell whether Apollo reached someone first. */
function apolloIndex(leads: Lead[]) {
  const byEmail = new Map<string, string>(), byNameCo = new Map<string, string>()
  for (const l of leads) {
    if (l.source !== 'apollo') continue
    if (l.email) byEmail.set(norm(l.email), l.created_at)
    if (l.first_name && l.last_name && l.company) byNameCo.set(`${norm(l.first_name)} ${norm(l.last_name)}|${norm(l.company)}`, l.created_at)
  }
  return (l: Lead) => {
    const a = (l.email && byEmail.get(norm(l.email))) || (l.first_name && l.last_name && l.company && byNameCo.get(`${norm(l.first_name)} ${norm(l.last_name)}|${norm(l.company)}`)) || null
    return !!a && a < l.created_at // in Apollo before they came in warm
  }
}

function sourceOf(l: Lead, apolloFirst: (l: Lead) => boolean): SKey | null {
  if (l.source === 'revscale' && (l.source_subtype === 'inquiry' || l.source_subtype === 'web_pixel')) {
    if (apolloFirst(l)) return 'apollo' // on our Apollo outreach list before they came in warm
    return l.source_subtype
  }
  if (['walk_in', 'referral', 'website', 'other'].includes(l.source)) return 'manual'
  if (l.source === 'apollo' && l.stage !== 'new') return 'apollo' // an Apollo contact we moved into a conversation
  return null
}
function outcomeOf(l: Lead, touched: boolean): OKey {
  if (l.stage === 'won' || l.stage === 'completed') return 'won'
  if (l.stage === 'quoted' || l.stage === 'negotiating') return 'quoted'
  if (l.stage === 'lost') return 'lost'
  if (l.stage === 'unqualified') return 'unqualified'
  if (l.stage === 'contacted' || touched) return 'working'
  return 'waiting'
}

/** Count activities of one kind (e.g. automatic welcome texts) without downloading them. */
function useCount(outcome: string, bodyStartsWith: string | null, since: string | null) {
  const supabase = useMemo(() => createClient(), [])
  return useQuery({
    queryKey: ['flow-count', outcome, bodyStartsWith, since],
    staleTime: 120_000,
    queryFn: async () => {
      let q = supabase.from('activities').select('id', { count: 'exact', head: true }).eq('outcome', outcome)
      if (bodyStartsWith) q = q.like('body', `${bodyStartsWith}%`)
      if (since) q = q.gte('created_at', since)
      const { count } = await q
      return count || 0
    },
  }).data ?? 0
}

export default function FlowClient() {
  const team = useTeam()
  const { leads, isLoading } = useLeads()
  const { acts } = useFollowUps(leads)
  const [period, setPeriod] = useState<Period>('all')
  const since = period === 'all' ? null : new Date(Date.now() - Number(period) * DAY).toISOString()
  const inPeriod = (iso: string) => !since || iso >= since

  const touchedIds = useMemo(() => new Set(acts.filter(a => ['call', 'email', 'sms'].includes(a.type)).map(a => a.lead_id)), [acts])

  const flow = useMemo(() => {
    const m = new Map<string, number>()
    const bySource = new Map<SKey, Lead[]>()
    const apolloFirst = apolloIndex(leads)
    for (const l of leads) {
      if (!inPeriod(l.created_at)) continue
      const s = sourceOf(l, apolloFirst); if (!s) continue
      const o = outcomeOf(l, touchedIds.has(l.id))
      m.set(`${s}|${o}`, (m.get(`${s}|${o}`) || 0) + 1)
      bySource.set(s, [...(bySource.get(s) || []), l])
    }
    return { m, bySource }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [leads, touchedIds, since])

  const apolloContacts = leads.filter(l => l.source === 'apollo').length
  const touches = acts.filter(a => ['call', 'email', 'sms'].includes(a.type) && inPeriod(a.created_at))
  const welcomeTexts = useCount('welcome', 'Automatic welcome text sent', since)
  const quoteAuto = useCount('quote_auto', null, since)
  const research = useCount('enrichment', null, since)
  const briefs = useCount('intake', null, since)

  const warm = SOURCES.reduce((n, s) => n + (flow.bySource.get(s.key)?.length || 0), 0)
  const all = SOURCES.flatMap(s => flow.bySource.get(s.key) || [])
  const quotedPlus = all.filter(l => ['quoted', 'negotiating', 'won', 'completed'].includes(l.stage))
  const won = all.filter(l => ['won', 'completed'].includes(l.stage))
  const wonValue = won.reduce((n, l) => n + (Number(l.deal_value) || 0), 0)
  const pipeline = all.filter(l => ['quoted', 'negotiating'].includes(l.stage)).reduce((n, l) => n + (Number(l.deal_value) || 0), 0)
  const contacted = all.filter(l => outcomeOf(l, touchedIds.has(l.id)) !== 'waiting').length

  const seg = (on: boolean): React.CSSProperties => ({ padding: '6px 12px', borderRadius: 7, border: 'none', cursor: 'pointer', fontSize: 12.5, fontWeight: 600, background: on ? 'var(--primary)' : 'transparent', color: on ? '#fff' : 'var(--text-secondary)' })

  return (
    <div style={{ padding: 32, maxWidth: 1180 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 16, flexWrap: 'wrap', marginBottom: 22 }}>
        <div>
          <h1 style={h1}>How it works</h1>
          <p style={sub}>Where every lead comes from, what happens to it, which system does each step, and what the sales system has produced. All numbers are live from the CRM.</p>
        </div>
        <div style={{ display: 'flex', gap: 2, padding: 3, background: 'var(--surface-2)', borderRadius: 9 }}>
          <button style={seg(period === 'all')} onClick={() => setPeriod('all')}>All time</button>
          <button style={seg(period === '90')} onClick={() => setPeriod('90')}>Last 90 days</button>
          <button style={seg(period === '30')} onClick={() => setPeriod('30')}>Last 30 days</button>
        </div>
      </div>

      {/* 1. Results */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 12, marginBottom: 22 }}>
        {[
          ['Warm leads in', num(warm), 'Inquiries, website visitors, Apollo replies, walk-ins and calls'],
          ['Contacted', `${num(contacted)}`, warm ? `${Math.round((contacted / warm) * 100)}% of warm leads got a call, email or text` : ''],
          ['Quoted', num(quotedPlus.length), warm ? `${Math.round((quotedPlus.length / warm) * 100)}% of warm leads` : ''],
          ['Won', num(won.length), wonValue ? `${money(wonValue)} marked as won` : 'Add the job value when marking Won'],
          ['Open quotes', money(pipeline), 'Value of Quoted + Negotiating (where a value was entered)'],
        ].map(([k, v, h]) => (
          <div key={k} style={{ ...card, padding: '16px 18px' }}>
            <div style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{k}</div>
            <div style={{ fontFamily: 'Bricolage Grotesque, sans-serif', fontSize: 28, fontWeight: 700, marginTop: 4, fontVariantNumeric: 'tabular-nums' }}>{isLoading ? '…' : v}</div>
            <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2, lineHeight: 1.45 }}>{h}</div>
          </div>
        ))}
      </div>

      {/* 2. Flow */}
      <section style={{ ...card, padding: '20px 22px', marginBottom: 22 }}>
        <h2 style={{ fontFamily: 'Bricolage Grotesque, sans-serif', fontSize: 18, fontWeight: 700 }}>Where leads come from, and where they end up</h2>
        <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 2, marginBottom: 14 }}>
          Each band is a group of leads. Hover a band for the count. Left: how they came in. Right: where they are now.
        </p>
        {isLoading ? <p style={{ color: 'var(--text-secondary)' }}>Loading…</p> : <Sankey m={flow.m} />}
        <div style={{ overflowX: 'auto', marginTop: 16 }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13, fontVariantNumeric: 'tabular-nums', minWidth: 640 }}>
            <thead>
              <tr style={{ color: 'var(--text-secondary)', fontSize: 11.5, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                <th style={{ textAlign: 'left', padding: '8px 6px' }}>Came in through</th>
                {OUTCOMES.map(o => <th key={o.key} style={{ textAlign: 'right', padding: '8px 6px' }}>{o.label}</th>)}
                <th style={{ textAlign: 'right', padding: '8px 6px' }}>Total</th>
                <th style={{ textAlign: 'right', padding: '8px 6px' }}>Quoted → won</th>
              </tr>
            </thead>
            <tbody>
              {SOURCES.map(s => {
                const row = OUTCOMES.map(o => flow.m.get(`${s.key}|${o.key}`) || 0)
                const total = row.reduce((a, b) => a + b, 0)
                const q = (flow.m.get(`${s.key}|quoted`) || 0) + (flow.m.get(`${s.key}|won`) || 0)
                const w = flow.m.get(`${s.key}|won`) || 0
                return (
                  <tr key={s.key} style={{ borderTop: '1px solid var(--border)' }} title={s.hint}>
                    <td style={{ padding: '9px 6px' }}><span style={{ display: 'inline-block', width: 9, height: 9, borderRadius: 2, background: s.color, marginRight: 8 }} />{s.label}</td>
                    {row.map((n, i) => <td key={i} style={{ textAlign: 'right', padding: '9px 6px', color: n ? 'var(--text)' : 'var(--text-muted)' }}>{n || '—'}</td>)}
                    <td style={{ textAlign: 'right', padding: '9px 6px', fontWeight: 700 }}>{total}</td>
                    <td style={{ textAlign: 'right', padding: '9px 6px' }}>{q ? `${Math.round((w / q) * 100)}%` : '—'}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
        <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 10 }}>
          &ldquo;Apollo outreach&rdquo; = warm leads who were already on our Apollo outreach list (same email, or same name and company) before they visited or asked for a quote, plus Apollo contacts moved into a conversation. {num(apolloContacts)} Apollo contacts in total. Quotes and wins count what the team marks in the CRM.
        </p>
      </section>

      <SequenceReport canRefresh={!team.viewOnly} />

      {/* 3. The process, step by step, with the system behind each step */}
      <section style={{ ...card, padding: '20px 22px', marginBottom: 22 }}>
        <h2 style={{ fontFamily: 'Bricolage Grotesque, sans-serif', fontSize: 18, fontWeight: 700, marginBottom: 14 }}>What happens to a lead, and which system does it</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12 }}>
          {[
            { n: 1, t: 'Get found', sys: 'Apollo · Website · Walk-ins', items: [`${num(apolloContacts)} businesses in Apollo cold email sequences`, 'Website form and Revscale pixel catch visitors', 'Walk-ins and calls added by hand'] },
            { n: 2, t: 'Identify and qualify', sys: 'Revscale', items: ['Pixel names website visitors', 'Inquiry Qualifier emails each inquiry in 1 minute and asks 11 questions (size, budget, decision maker, deadline)'] },
            { n: 3, t: 'Into the CRM', sys: 'CRM (hourly sync) · Apollo · Slack', items: ['New warm leads arrive every hour, 6am–8pm', `Researched in Apollo (${num(research)} look-ups)`, `Job size, decision maker and owner set (${num(briefs)} briefs)`, 'Alert posted in Slack #corona-crm-alerts'] },
            { n: 4, t: 'Follow up', sys: 'CRM Today list · RingCentral · Gmail', items: [`${num(welcomeTexts)} automatic welcome texts`, `${num(touches.length)} calls, emails and texts logged by the team`, 'Step-by-step scripts and templates for every touch'] },
            { n: 5, t: 'Quote and close', sys: 'CRM · RingCentral · Apollo', items: [`${num(quotedPlus.length)} quoted`, `${num(quoteAuto)} automatic quote follow-ups (text / Apollo sequence)`, 'Lost and unqualified leads keep a reason'] },
            { n: 6, t: 'Report', sys: 'CRM Reports · this page', items: ['Leads per week, conversion by source, why we lose jobs, team activity'] },
          ].map((s, i, a) => (
            <div key={s.n} style={{ position: 'relative', padding: '14px 16px', borderRadius: 12, background: 'var(--surface)', border: '1px solid var(--border)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ width: 24, height: 24, borderRadius: 999, background: 'var(--primary)', color: '#fff', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700 }}>{s.n}</span>
                <b style={{ fontSize: 14.5 }}>{s.t}</b>
              </div>
              <div style={{ fontSize: 11.5, color: '#F59E0B', fontWeight: 600, margin: '6px 0 6px' }}>{s.sys}</div>
              <ul style={{ margin: 0, paddingLeft: 16, fontSize: 12.5, color: 'var(--text-secondary)', lineHeight: 1.55 }}>{s.items.map(x => <li key={x}>{x}</li>)}</ul>
              {i < a.length - 1 && <span aria-hidden style={{ position: 'absolute', right: -11, top: 18, color: 'var(--text-muted)', fontSize: 16 }}>›</span>}
            </div>
          ))}
        </div>
      </section>

      {/* 4. Systems map */}
      <section style={{ ...card, padding: '20px 22px' }}>
        <h2 style={{ fontFamily: 'Bricolage Grotesque, sans-serif', fontSize: 18, fontWeight: 700 }}>How the systems connect</h2>
        <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 2, marginBottom: 10 }}>The CRM sits in the middle: it collects from the lead sources and drives the follow-up tools.</p>
        <SystemsMap />
      </section>
    </div>
  )
}

/** Two-column Sankey: sources on the left, current outcome on the right. */
function Sankey({ m }: { m: Map<string, number> }) {
  const W = 900, H = 340, nodeW = 14, gap = 10, padL = 170, padR = 150
  const sTot = SOURCES.map(s => OUTCOMES.reduce((n, o) => n + (m.get(`${s.key}|${o.key}`) || 0), 0))
  const oTot = OUTCOMES.map(o => SOURCES.reduce((n, s) => n + (m.get(`${s.key}|${o.key}`) || 0), 0))
  const total = sTot.reduce((a, b) => a + b, 0)
  if (!total) return <p style={{ color: 'var(--text-secondary)' }}>No leads in this period.</p>
  const usable = (n: number) => H - gap * (n - 1)
  const scaleL = usable(SOURCES.length) / total, scaleR = usable(OUTCOMES.length) / total
  const minH = 3
  let y = 0
  const sPos = sTot.map(t => { const h = Math.max(t ? minH : 0, t * scaleL); const p = { y, h }; y += h + gap; return p })
  y = 0
  const oPos = oTot.map(t => { const h = Math.max(t ? minH : 0, t * scaleR); const p = { y, h }; y += h + gap; return p })
  const sOff = sPos.map(p => p.y), oOff = oPos.map(p => p.y)
  const x1 = padL + nodeW, x2 = W - padR
  const links: React.ReactNode[] = []
  SOURCES.forEach((s, si) => OUTCOMES.forEach((o, oi) => {
    const n = m.get(`${s.key}|${o.key}`) || 0
    if (!n) return
    const hl = n * scaleL, hr = n * scaleR
    const ya = sOff[si], yb = oOff[oi]; sOff[si] += hl; oOff[oi] += hr
    const mx = (x1 + x2) / 2
    const d = `M${x1},${ya} C${mx},${ya} ${mx},${yb} ${x2},${yb} L${x2},${yb + hr} C${mx},${yb + hr} ${mx},${ya + hl} ${x1},${ya + hl} Z`
    links.push(<path key={`${s.key}-${o.key}`} d={d} fill={s.color} fillOpacity={0.28} stroke="none"><title>{`${s.label} → ${o.label}: ${n}`}</title></path>)
  }))
  return (
    <div style={{ overflowX: 'auto' }}>
      <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', minWidth: 640, height: 'auto', display: 'block' }} role="img" aria-label="Lead flow from source to current outcome">
        {links}
        {SOURCES.map((s, i) => sTot[i] ? (
          <g key={s.key}>
            <rect x={padL} y={sPos[i].y} width={nodeW} height={sPos[i].h} rx={2} fill={s.color} />
            <text x={padL - 8} y={sPos[i].y + sPos[i].h / 2} textAnchor="end" dominantBaseline="middle" fontSize="12.5" fill="var(--text)">{s.label} <tspan fill="var(--text-secondary)">{sTot[i]}</tspan></text>
          </g>
        ) : null)}
        {OUTCOMES.map((o, i) => oTot[i] ? (
          <g key={o.key}>
            <rect x={x2} y={oPos[i].y} width={nodeW} height={oPos[i].h} rx={2} fill={o.color} />
            <text x={x2 + nodeW + 8} y={oPos[i].y + oPos[i].h / 2} dominantBaseline="middle" fontSize="12.5" fill="var(--text)">{o.label} <tspan fill="var(--text-secondary)">{oTot[i]}</tspan></text>
          </g>
        ) : null)}
      </svg>
    </div>
  )
}

/** Static map of which system talks to which. */
function SystemsMap() {
  const box = (x: number, y: number, w: number, title: string, line: string, color: string, key: string) => (
    <g key={key}>
      <rect x={x} y={y} width={w} height={54} rx={10} fill="var(--surface)" stroke={color} strokeWidth={1.5} />
      <text x={x + w / 2} y={y + 22} textAnchor="middle" fontSize="13.5" fontWeight={700} fill="var(--text)">{title}</text>
      <text x={x + w / 2} y={y + 40} textAnchor="middle" fontSize="11" fill="var(--text-secondary)">{line}</text>
    </g>
  )
  const arrow = (d: string, label: string, lx: number, ly: number, key: string) => (
    <g key={key}>
      <path d={d} fill="none" stroke="var(--text-muted)" strokeWidth={1.4} markerEnd="url(#arr)" />
      <text x={lx} y={ly} textAnchor="middle" fontSize="10.5" fill="var(--text-secondary)">{label}</text>
    </g>
  )
  return (
    <div style={{ overflowX: 'auto' }}>
      <svg viewBox="0 0 900 400" style={{ width: '100%', minWidth: 680, height: 'auto', display: 'block' }} role="img" aria-label="Systems map">
        <defs><marker id="arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="var(--text-muted)" /></marker></defs>
        {box(20, 30, 180, 'Apollo', 'cold email to local businesses', '#F59E0B', 'apollo')}
        {box(20, 170, 180, 'Website', 'visitors and quote form', '#3B82F6', 'web')}
        {box(20, 310, 180, 'Walk-ins and calls', 'added by hand', '#A78BFA', 'walk')}
        {box(270, 170, 190, 'Revscale', 'pixel + Inquiry Qualifier', '#10B981', 'rs')}
        {box(530, 160, 160, 'Signarama CRM', 'leads, follow-ups, reports', '#E30613', 'crm')}
        {box(740, 30, 140, 'RingCentral', 'texts and calls', '#64748B', 'rc')}
        {box(740, 120, 140, 'Gmail', 'emails + signature', '#64748B', 'gm')}
        {box(740, 210, 140, 'Slack', 'new-lead alerts', '#64748B', 'sl')}
        {box(740, 300, 140, 'The team', 'Today list, Focus mode', '#64748B', 'team')}
        {arrow('M200,57 C260,57 260,180 300,180', 'replies / visits', 250, 100, 'a1')}
        {arrow('M200,197 L270,197', 'identifies', 235, 190, 'a2')}
        {arrow('M460,197 L530,187', 'hourly sync', 495, 182, 'a3')}
        {arrow('M200,337 C400,337 500,300 560,214', 'Add Lead', 400, 330, 'a4')}
        {arrow('M560,160 C520,90 300,40 200,46', 'research + quote sequence', 400, 58, 'a5')}
        {arrow('M690,175 L740,62', '', 0, 0, 'a6')}
        {arrow('M690,182 L740,148', '', 0, 0, 'a7')}
        {arrow('M690,192 L740,236', '', 0, 0, 'a8')}
        {arrow('M690,204 L740,322', '', 0, 0, 'a9')}
        <text x={715} y={110} textAnchor="middle" fontSize="10.5" fill="var(--text-secondary)" transform="rotate(-62 715 110)">welcome + quote texts</text>
      </svg>
    </div>
  )
}
