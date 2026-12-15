'use client'

import { Fragment, useState } from 'react'
import Link from 'next/link'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { ChevronDown, ChevronRight, RefreshCw } from 'lucide-react'
import type { SeqResult } from '@/lib/sequenceReport'
import { STAGE_COLOR, card } from '@/components/LeadBits'

type Resp = { sequences: { id: string; name: string; active: boolean }[]; report: Record<string, SeqResult>; error?: string }
const money = (n: number) => `$${Math.round(n).toLocaleString('en-US')}`
const pct = (a: number, b: number) => (b ? `${Math.round((a / b) * 100)}%` : '—')

/** Apollo sequences → what each produced in the CRM. Shown on How it works and Results. */
export default function SequenceReport({ canRefresh }: { canRefresh: boolean }) {
  const qc = useQueryClient()
  const { data, isLoading } = useQuery<Resp>({ queryKey: ['seq-report'], staleTime: 10 * 60_000, queryFn: () => fetch('/api/reports/sequences').then(r => r.json()) })
  const [busy, setBusy] = useState<string | null>(null)
  const [open, setOpen] = useState<string | null>(null)

  async function refresh() {
    for (const s of data?.sequences || []) {
      setBusy(s.name)
      await fetch(`/api/reports/sequences?refresh=${s.id}`).catch(() => null)
    }
    setBusy(null)
    qc.invalidateQueries({ queryKey: ['seq-report'] })
  }

  const rows = (data?.sequences || []).map(s => ({ s, r: data?.report[s.id] })).sort((a, b) => (b.r?.crm.won || 0) - (a.r?.crm.won || 0) || (b.r?.crm.conversations || 0) - (a.r?.crm.conversations || 0) || (b.r?.apollo.enrolled || 0) - (a.r?.apollo.enrolled || 0))
  const tot = rows.reduce((t, { r }) => {
    if (!r) return t
    t.enrolled += r.apollo.enrolled; t.delivered += r.apollo.delivered; t.opened += r.apollo.opened; t.replied += r.apollo.replied
    t.conv += r.crm.conversations; t.warm += r.crm.cameInWarm; t.quoted += r.crm.quoted; t.won += r.crm.won; t.wonValue += r.crm.wonValue; t.quotedValue += r.crm.quotedValue
    return t
  }, { enrolled: 0, delivered: 0, opened: 0, replied: 0, conv: 0, warm: 0, quoted: 0, won: 0, wonValue: 0, quotedValue: 0 })
  const last = rows.map(x => x.r?.at).filter(Boolean).sort().pop()
  const th: React.CSSProperties = { padding: '10px 12px', fontWeight: 700, fontSize: 10.5, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-secondary)', textAlign: 'right', whiteSpace: 'nowrap' }
  const td: React.CSSProperties = { padding: '10px 12px', textAlign: 'right', fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }

  return (
    <div style={{ ...card, marginBottom: 20 }}>
      <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--border)', display: 'flex', gap: 12, alignItems: 'flex-start', flexWrap: 'wrap' }}>
        <div style={{ flex: 1, minWidth: 260 }}>
          <div style={{ fontWeight: 700, fontSize: 15 }}>Apollo sequences: what each one produced</div>
          <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2, lineHeight: 1.5 }}>
            Email numbers come from Apollo. A person counts as a CRM conversation only if it started <i>after</i> they were added to the sequence: they replied and we worked them, or they later came in as an inquiry, website visitor or walk-in.
            {last && <> Updated {new Date(last).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}.</>}
          </div>
        </div>
        {canRefresh && <button onClick={refresh} disabled={!!busy || !data} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '8px 12px', borderRadius: 8, fontSize: 12.5, fontWeight: 600, cursor: busy ? 'wait' : 'pointer', background: 'transparent', color: 'var(--primary)', border: '1px solid var(--border)' }}>
          <RefreshCw size={13} className={busy ? 'spin' : ''} /> {busy ? `Checking ${busy.slice(0, 28)}…` : 'Refresh from Apollo'}
        </button>}
      </div>
      {isLoading ? <div style={{ padding: 20, fontSize: 13, color: 'var(--text-secondary)' }}>Loading…</div> : (
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13, minWidth: 900 }}>
            <thead><tr>
              <th style={{ ...th, textAlign: 'left' }}>Sequence</th>
              <th style={th}>People</th><th style={th}>Delivered</th><th style={th}>Opened</th><th style={th}>Replied</th>
              <th style={th}>CRM conversations</th><th style={th}>Came in warm</th><th style={th}>Quoted</th><th style={th}>Won</th>
            </tr></thead>
            <tbody>
              {rows.map(({ s, r }) => (
                <Fragment key={s.id}>
                  <tr onClick={() => r?.deals.length && setOpen(open === s.id ? null : s.id)} style={{ borderTop: '1px solid var(--border)', cursor: r?.deals.length ? 'pointer' : 'default' }}>
                    <td style={{ ...td, textAlign: 'left', whiteSpace: 'normal', maxWidth: 360 }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                        {r?.deals.length ? (open === s.id ? <ChevronDown size={13} /> : <ChevronRight size={13} />) : <span style={{ width: 13 }} />}
                        <b style={{ fontWeight: 600 }}>{s.name}</b>
                        {!s.active && <span style={{ fontSize: 10, padding: '1px 6px', borderRadius: 99, background: 'var(--surface-2)', color: 'var(--text-secondary)' }}>paused</span>}
                      </span>
                    </td>
                    {!r ? <td colSpan={8} style={{ ...td, color: 'var(--text-muted)' }}>not checked yet</td> : <>
                      <td style={td}>{r.apollo.enrolled.toLocaleString()}</td>
                      <td style={td}>{r.apollo.delivered.toLocaleString()}</td>
                      <td style={td}>{pct(r.apollo.opened, r.apollo.delivered)}</td>
                      <td style={td}>{r.apollo.replied} <span style={{ color: 'var(--text-secondary)', fontSize: 11.5 }}>{pct(r.apollo.replied, r.apollo.delivered)}</span></td>
                      <td style={td}>{r.crm.conversations || '—'}</td>
                      <td style={td}>{r.crm.cameInWarm || '—'}</td>
                      <td style={{ ...td, color: r.crm.quoted ? '#F59E0B' : 'var(--text-muted)' }}>{r.crm.quoted || '—'}{r.crm.quotedValue ? ` · ${money(r.crm.quotedValue)}` : ''}</td>
                      <td style={{ ...td, color: r.crm.won ? '#34D399' : 'var(--text-muted)', fontWeight: r.crm.won ? 700 : 400 }}>{r.crm.won || '—'}{r.crm.wonValue ? ` · ${money(r.crm.wonValue)}` : ''}</td>
                    </>}
                  </tr>
                  {open === s.id && r?.deals.map(d => (
                    <tr key={d.leadId} style={{ background: 'var(--surface-2)' }}>
                      <td colSpan={9} style={{ padding: '8px 12px 8px 40px', fontSize: 12.5 }}>
                        <Link href={`/leads/${d.leadId}`} style={{ color: 'var(--text)', fontWeight: 600, textDecoration: 'none' }}>{d.name}</Link>
                        {d.company && <span style={{ color: 'var(--text-secondary)' }}> · {d.company}</span>}
                        <span style={{ marginLeft: 10, fontSize: 11, fontWeight: 700, color: STAGE_COLOR[d.stage] }}>{d.stage}</span>
                        <span style={{ marginLeft: 10, fontWeight: 700 }}>{d.value ? money(d.value) : <span style={{ color: 'var(--danger)' }}>no $</span>}</span>
                        <span style={{ marginLeft: 10, color: 'var(--text-secondary)' }}>{d.how}</span>
                      </td>
                    </tr>
                  ))}
                </Fragment>
              ))}
              <tr style={{ borderTop: '2px solid var(--border-strong)', fontWeight: 700 }}>
                <td style={{ ...td, textAlign: 'left' }}>All sequences</td>
                <td style={td}>{tot.enrolled.toLocaleString()}</td><td style={td}>{tot.delivered.toLocaleString()}</td><td style={td}>{pct(tot.opened, tot.delivered)}</td>
                <td style={td}>{tot.replied}</td><td style={td}>{tot.conv}</td><td style={td}>{tot.warm}</td>
                <td style={{ ...td, color: '#F59E0B' }}>{tot.quoted}{tot.quotedValue ? ` · ${money(tot.quotedValue)}` : ''}</td>
                <td style={{ ...td, color: '#34D399' }}>{tot.won}{tot.wonValue ? ` · ${money(tot.wonValue)}` : ''}</td>
              </tr>
            </tbody>
          </table>
        </div>
      )}
      {data?.error && <div style={{ padding: '10px 20px', fontSize: 12, color: 'var(--danger)' }}>Apollo: {data.error}</div>}
    </div>
  )
}
