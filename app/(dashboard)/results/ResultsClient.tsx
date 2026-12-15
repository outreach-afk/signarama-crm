'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { useQuery } from '@tanstack/react-query'
import { Download } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { fullName, timeAgo } from '@/lib/leads'
import { CREDIT, creditFor, type Act, type Credit, type CreditKey } from '@/lib/attribution'
import { ChannelPill, card, h1, sub, useLeads, useTeam } from '@/components/LeadBits'
import SequenceReport from '@/components/SequenceReport'

const DAY = 86_400_000
const money = (n: number) => `$${Math.round(n).toLocaleString('en-US')}`
const PERIODS = [{ k: 'month', label: 'This month' }, { k: '90', label: '90 days' }, { k: 'all', label: 'All time' }] as const
type Period = typeof PERIODS[number]['k']

function useActs() {
  const supabase = useMemo(() => createClient(), [])
  return useQuery({
    queryKey: ['credit-acts'],
    staleTime: 5 * 60_000,
    queryFn: async () => {
      const out: Act[] = []
      for (let from = 0; ; from += 1000) {
        const { data, error } = await supabase.from('activities').select('lead_id, type, created_at, user_id, body')
          .in('type', ['call', 'email', 'sms', 'stage_change']).order('created_at').range(from, from + 999)
        if (error) throw error
        out.push(...(data as Act[]))
        if (!data || data.length < 1000) break
      }
      return out
    },
  })
}

export default function ResultsClient() {
  const { leads, isLoading } = useLeads()
  const { data: acts = [], isLoading: actsLoading } = useActs()
  const team = useTeam()
  const [person, setPerson] = useState<string | null>(null)
  const who = person || team.me
  const whoRole = who ? team.byId.get(who)?.role : undefined
  const [outreach, setOutreach] = useState<boolean | null>(null)
  const runsOutreach = outreach ?? whoRole === 'owner'
  const [period, setPeriod] = useState<Period>('all')
  const [rate, setRate] = useState('')
  useEffect(() => { try { setRate(localStorage.getItem('commission-rate') || '') } catch { /* no storage */ } }, [])
  const saveRate = (v: string) => { setRate(v); try { localStorage.setItem('commission-rate', v) } catch { /* no storage */ } }

  const credits = useMemo(() => (who ? creditFor(who, leads, acts, runsOutreach) : []), [who, leads, acts, runsOutreach])
  const since = period === 'all' ? 0 : period === '90' ? Date.now() - 90 * DAY : new Date(new Date().getFullYear(), new Date().getMonth(), 1).getTime()
  const inP = (iso: string | null) => !!iso && new Date(iso).getTime() >= since

  const view = useMemo(() => {
    const leadsIn = credits.filter(c => inP(c.lead.created_at) || inP(c.firstTouch) || inP(c.wonAt) || inP(c.quotedAt))
    const won = credits.filter(c => inP(c.wonAt))
    const quoted = credits.filter(c => inP(c.quotedAt) || (c.wonAt && inP(c.wonAt)))
    const sourced = leadsIn.filter(c => c.keys.some(k => CREDIT[k].tier === 'sourced'))
    const touches = credits.reduce((t, c) => t + c.touches, 0)
    const wonValue = won.reduce((t, c) => t + (c.lead.deal_value || 0), 0)
    const openQuotes = credits.filter(c => ['quoted', 'negotiating'].includes(c.lead.stage))
    const byKey = new Map<CreditKey, { leads: number; won: number; value: number }>()
    for (const c of leadsIn) {
      const k = c.keys[0]
      const r = byKey.get(k) || { leads: 0, won: 0, value: 0 }
      r.leads++
      if (c.wonAt && inP(c.wonAt)) { r.won++; r.value += c.lead.deal_value || 0 }
      byKey.set(k, r)
    }
    return { leadsIn, won, quoted, sourced, touches, wonValue, openQuotes, openValue: openQuotes.reduce((t, c) => t + (c.lead.deal_value || 0), 0), byKey }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [credits, period])

  const r = Number(rate)
  const commission = r > 0 ? view.wonValue * r / 100 : null
  const noValue = view.won.filter(c => !c.lead.deal_value).length
  const rows = [...view.won, ...view.openQuotes.filter(c => !view.won.includes(c))]

  function exportCsv() {
    const esc = (s: unknown) => `"${String(s ?? '').replace(/"/g, '""')}"`
    const lines = [['Name', 'Company', 'Stage', 'Value', 'Won on', 'Credit', 'Touches by person', 'Lead created'].map(esc).join(',')]
    for (const c of credits) lines.push([fullName(c.lead as never), c.lead.company, c.lead.stage, c.lead.deal_value || '', c.wonAt?.slice(0, 10) || '', c.keys.map(k => CREDIT[k].label).join(' + '), c.touches, c.lead.created_at.slice(0, 10)].map(esc).join(','))
    const url = URL.createObjectURL(new Blob([lines.join('\n')], { type: 'text/csv' }))
    const a = document.createElement('a'); a.href = url; a.download = `results-${team.name(who).replace(/\s+/g, '-').toLowerCase()}.csv`; a.click(); URL.revokeObjectURL(url)
  }

  const tile = (label: string, value: string, note?: string, color = 'var(--text)') => (
    <div style={{ ...card, padding: '16px 18px', flex: '1 1 160px' }}>
      <div style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-secondary)', fontWeight: 700 }}>{label}</div>
      <div style={{ fontSize: 26, fontWeight: 800, marginTop: 6, color, fontVariantNumeric: 'tabular-nums' }}>{value}</div>
      {note && <div style={{ fontSize: 11.5, color: 'var(--text-secondary)', marginTop: 4 }}>{note}</div>}
    </div>
  )
  const pill = (on: boolean): React.CSSProperties => ({ padding: '7px 12px', fontSize: 12.5, fontWeight: 600, cursor: 'pointer', border: 'none', background: on ? 'var(--primary)' : 'transparent', color: on ? '#fff' : 'var(--text-secondary)' })

  return (
    <div style={{ padding: 32, maxWidth: 1180 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap', alignItems: 'flex-start', marginBottom: 20 }}>
        <div>
          <h1 style={h1}>Results by person</h1>
          <p style={sub}>Every lead and job that came from {who === team.me ? 'your' : `${team.name(who)}'s`} outreach or follow-up, with the reason for the credit. Built for commission and for showing the work.</p>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
          <select value={who || ''} onChange={e => { setPerson(e.target.value); setOutreach(null) }} style={{ padding: '8px 10px', borderRadius: 8, background: 'var(--surface-2)', color: 'var(--text)', border: '1px solid var(--border)', fontSize: 13 }}>
            {team.profiles.map(p => <option key={p.id} value={p.id}>{team.name(p.id)}</option>)}
          </select>
          <span style={{ display: 'inline-flex', border: '1px solid var(--border)', borderRadius: 9, overflow: 'hidden' }}>
            {PERIODS.map(p => <button key={p.k} onClick={() => setPeriod(p.k)} style={pill(period === p.k)}>{p.label}</button>)}
          </span>
          <button onClick={exportCsv} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '8px 12px', borderRadius: 8, fontSize: 12.5, fontWeight: 600, cursor: 'pointer', background: 'transparent', color: 'var(--text-secondary)', border: '1px solid var(--border)' }}><Download size={13} /> CSV</button>
        </div>
      </div>

      {isLoading || actsLoading ? <p style={sub}>Loading…</p> : (
        <>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 12 }}>
            {tile('Leads credited', view.leadsIn.length.toLocaleString(), `${view.sourced.length} brought in by outreach`)}
            {tile('Touches logged', view.touches.toLocaleString(), 'calls, emails and texts')}
            {tile('Quoted', String(view.quoted.length), `${money(view.openValue)} open right now`, '#F59E0B')}
            {tile('Won', String(view.won.length), noValue ? `${noValue} without a $ value` : 'all with a value', '#34D399')}
            {tile('Won value', money(view.wonValue), commission !== null ? `≈ ${money(commission)} commission at ${r}%` : 'set your rate below', '#34D399')}
          </div>
          <div style={{ display: 'flex', gap: 16, alignItems: 'center', flexWrap: 'wrap', fontSize: 12.5, color: 'var(--text-secondary)', marginBottom: 20 }}>
            <label style={{ display: 'inline-flex', gap: 6, alignItems: 'center' }}>Commission rate
              <input value={rate} onChange={e => saveRate(e.target.value.replace(/[^0-9.]/g, ''))} placeholder="%" inputMode="decimal"
                style={{ width: 56, padding: '5px 8px', borderRadius: 7, background: 'var(--surface-2)', color: 'var(--text)', border: '1px solid var(--border)' }} /> %
              <span style={{ opacity: 0.7 }}>(kept on this computer only)</span>
            </label>
            <label style={{ display: 'inline-flex', gap: 6, alignItems: 'center', cursor: 'pointer' }}>
              <input type="checkbox" checked={runsOutreach} onChange={e => setOutreach(e.target.checked)} /> Runs the Apollo and LinkedIn outreach (credit those leads)
            </label>
          </div>

          <div style={{ ...card, marginBottom: 20 }}>
            <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--border)', fontWeight: 700, fontSize: 15 }}>Where the credit comes from</div>
            {(Object.keys(CREDIT) as CreditKey[]).filter(k => view.byKey.get(k)).map(k => {
              const v = view.byKey.get(k)!
              return (
                <div key={k} style={{ display: 'flex', gap: 14, alignItems: 'center', padding: '11px 20px', borderBottom: '1px solid var(--border)', flexWrap: 'wrap' }}>
                  <span style={{ width: 10, height: 10, borderRadius: 99, background: CREDIT[k].color, flexShrink: 0 }} />
                  <span style={{ fontWeight: 600, fontSize: 13.5, minWidth: 190 }}>{CREDIT[k].label}</span>
                  <span style={{ fontSize: 10.5, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: CREDIT[k].tier === 'sourced' ? '#A78BFA' : 'var(--text-secondary)' }}>{CREDIT[k].tier === 'sourced' ? 'Brought in' : 'Worked'}</span>
                  <span style={{ flex: 1, minWidth: 200, fontSize: 12, color: 'var(--text-secondary)' }}>{CREDIT[k].hint}</span>
                  <span style={{ fontSize: 13, fontVariantNumeric: 'tabular-nums', minWidth: 210, textAlign: 'right' }}>{v.leads} leads · <b style={{ color: '#34D399' }}>{v.won} won</b> · {money(v.value)}</span>
                </div>
              )
            })}
            {!view.byKey.size && <div style={{ padding: 20, fontSize: 13, color: 'var(--text-secondary)' }}>Nothing credited in this period yet.</div>}
          </div>

          {runsOutreach && <SequenceReport canRefresh={!team.viewOnly} />}

          <div style={{ ...card }}>
            <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--border)' }}>
              <div style={{ fontWeight: 700, fontSize: 15 }}>Jobs won and open quotes <span style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>{rows.length}</span></div>
              <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }}>The list to show Ray. Click a name to see the full history on the lead page.</div>
            </div>
            {rows.map((c: Credit) => (
              <div key={c.lead.id} style={{ display: 'flex', gap: 12, alignItems: 'center', padding: '10px 20px', borderBottom: '1px solid var(--border)', flexWrap: 'wrap' }}>
                <Link href={`/leads/${c.lead.id}`} style={{ fontWeight: 600, fontSize: 13.5, color: 'var(--text)', textDecoration: 'none', minWidth: 200 }}>
                  {fullName(c.lead as never)} {c.lead.company && <span style={{ fontWeight: 400, fontSize: 12, color: 'var(--text-secondary)' }}>{c.lead.company}</span>}
                </Link>
                <ChannelPill lead={c.lead as never} />
                <span style={{ flex: 1, minWidth: 220, display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {c.keys.map(k => <span key={k} title={CREDIT[k].hint} style={{ fontSize: 11, fontWeight: 600, padding: '2px 8px', borderRadius: 99, background: `${CREDIT[k].color}22`, color: CREDIT[k].color }}>{CREDIT[k].label}</span>)}
                  {c.touches > 0 && <span style={{ fontSize: 11.5, color: 'var(--text-secondary)' }}>{c.touches} touch{c.touches === 1 ? '' : 'es'}</span>}
                </span>
                <span style={{ fontSize: 12, color: c.wonAt ? '#34D399' : '#F59E0B', minWidth: 110 }}>{c.wonAt ? `Won ${timeAgo(c.wonAt)}` : 'Quote open'}</span>
                <span style={{ fontWeight: 700, fontSize: 13.5, minWidth: 80, textAlign: 'right', fontVariantNumeric: 'tabular-nums', color: c.lead.deal_value ? 'var(--text)' : 'var(--danger)' }}>{c.lead.deal_value ? money(c.lead.deal_value) : 'no $'}</span>
              </div>
            ))}
            {!rows.length && <div style={{ padding: 20, fontSize: 13, color: 'var(--text-secondary)' }}>No won jobs or open quotes in this period.</div>}
          </div>
          <p style={{ fontSize: 11.5, color: 'var(--text-secondary)', marginTop: 14, lineHeight: 1.6, maxWidth: 820 }}>
            How credit works: outreach leads count when the person was on the Apollo list <i>before</i> they came in, or replied to / moved forward from a LinkedIn or Lead Finder campaign. Follow-up credit needs a call, email or text logged by that person (or a stage change they made). Touches logged before Nov 17, 2026 have no name on them, so older work only counts through ownership and outreach.
          </p>
        </>
      )}
    </div>
  )
}
