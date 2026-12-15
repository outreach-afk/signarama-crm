'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Search, Trophy, X, Ban, CheckCheck, LayoutGrid, List as ListIcon } from 'lucide-react'
import type { Lead, Stage } from '@/types/database'
import { fullName, timeAgo, isClosed } from '@/lib/leads'
import { ChannelPill, DUE_COLOR, OwnerChip, STAGE_COLOR, dueText, h1, isWarm, useFollowUps, useLeads, useTeam } from '@/components/LeadBits'
import { FlagDots, useFlags } from '@/components/RedFlags'
import { FLAG_COLOR, worst } from '@/lib/flags'

const money = (n: number) => (n >= 1000 ? `$${(n / 1000).toFixed(n >= 10_000 ? 0 : 1)}k` : `$${Math.round(n)}`)
const OPEN: Stage[] = ['new', 'contacted', 'quoted', 'negotiating']
const CLOSE: { stage: Stage; label: string; icon: typeof Trophy }[] = [
  { stage: 'won', label: 'Won', icon: Trophy }, { stage: 'completed', label: 'Completed', icon: CheckCheck },
  { stage: 'lost', label: 'Lost', icon: X }, { stage: 'unqualified', label: 'Unqualified', icon: Ban },
]
/** Chance a lead at this stage becomes a job. Rough; edit as real win rates come in. */
const WIN_CHANCE: Record<string, number> = { new: 0.05, contacted: 0.15, quoted: 0.45, negotiating: 0.7 }
const LABEL: Record<string, string> = { new: 'New', contacted: 'Contacted', quoted: 'Quoted', negotiating: 'Negotiating', won: 'Won', completed: 'Completed', lost: 'Lost', unqualified: 'Unqualified' }

export default function PipelineClient() {
  const { leads, isLoading, setStage, patch } = useLeads()
  const { followUps } = useFollowUps(leads)
  const flags = useFlags(leads, followUps)
  const team = useTeam()
  const router = useRouter()
  const [scope, setScope] = useState<'warm' | 'all'>('warm')
  const [view, setView] = useState<'board' | 'list'>('board')
  const [owners, setOwners] = useState<Set<string>>(new Set())
  const [q, setQ] = useState('')
  const [onlyFlagged, setOnlyFlagged] = useState(false)
  const [dragId, setDragId] = useState<string | null>(null)
  const [over, setOver] = useState<Stage | null>(null)

  const monthStart = useMemo(() => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), 1).getTime() }, [])
  const base = useMemo(() => leads.filter(l => (l.stage === 'new' ? isWarm(l) : scope === 'all' || isWarm(l) || l.source !== 'apollo')), [leads, scope])
  const board = useMemo(() => {
    const t = q.trim().toLowerCase()
    return base.filter(l => (!owners.size || owners.has(l.assigned_to || 'none'))
      && (!onlyFlagged || worst(flags.get(l.id) || []) === 'red')
      && (!t || `${fullName(l)} ${l.company || ''} ${l.email || ''}`.toLowerCase().includes(t)))
  }, [base, owners, onlyFlagged, q, flags])

  const open = board.filter(l => !isClosed(l.stage))
  const openValue = open.reduce((t, l) => t + (l.deal_value || 0), 0)
  const forecast = open.reduce((t, l) => t + (l.deal_value || 0) * (WIN_CHANCE[l.stage] || 0), 0)
  const wonMonth = board.filter(l => ['won', 'completed'].includes(l.stage) && new Date(l.updated_at).getTime() >= monthStart)
  const wonMonthValue = wonMonth.reduce((t, l) => t + (l.deal_value || 0), 0)
  const redCount = base.filter(l => worst(flags.get(l.id) || []) === 'red').length

  function drop(stage: Stage) {
    const lead = leads.find(l => l.id === dragId)
    setDragId(null); setOver(null)
    if (lead) setStage(lead, stage)
  }
  function editValue(l: Lead) {
    const raw = window.prompt(`Job value for ${fullName(l)} ($)`, l.deal_value ? String(l.deal_value) : '')
    if (raw === null) return
    const n = Number(raw.replace(/[^0-9.]/g, ''))
    patch(l, { deal_value: raw.trim() && Number.isFinite(n) ? n : null })
  }
  const toggleOwner = (id: string) => setOwners(s => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n })
  const dropProps = (stage: Stage) => ({
    onDragOver: (e: React.DragEvent) => { e.preventDefault(); setOver(stage) },
    onDragLeave: () => setOver(o => (o === stage ? null : o)),
    onDrop: () => drop(stage),
  })

  const card = (l: Lead) => {
    const f = followUps.get(l.id)
    const fl = flags.get(l.id)
    const color = STAGE_COLOR[l.stage]
    return (
      <div key={l.id} draggable={!team.viewOnly} onDragStart={() => setDragId(l.id)} onDragEnd={() => { setDragId(null); setOver(null) }}
        onClick={() => router.push(`/leads/${l.id}`)} role="link" tabIndex={0} onKeyDown={e => { if (e.key === 'Enter') router.push(`/leads/${l.id}`) }}
        title="Click to open · drag to move" className="pipe-card"
        style={{
          borderRadius: 12, padding: '11px 12px 10px', cursor: 'pointer', opacity: dragId === l.id ? 0.35 : 1,
          background: `linear-gradient(180deg, ${color}24, ${color}08 65%), var(--surface-2)`,
          border: `1px solid ${fl ? `${FLAG_COLOR[worst(fl)!]}99` : `${color}33`}`,
        }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6, fontSize: 10.5, color: 'var(--text-secondary)' }}>
          <span>{f?.dueAt ? <span style={{ color: DUE_COLOR[f.state] }}>{dueText(f)}</span> : `Added ${timeAgo(l.created_at)}`}</span>
          <OwnerChip id={l.assigned_to} team={team} />
        </div>
        <Link href={`/leads/${l.id}`} draggable={false} onClick={e => e.stopPropagation()} style={{ display: 'block', marginTop: 6, fontWeight: 700, fontSize: 14, color: 'var(--text)', textDecoration: 'none', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{fullName(l)}</Link>
        {l.company && <div style={{ fontSize: 11.5, color: 'var(--text-secondary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', marginTop: 1 }}>{l.company}</div>}
        {f?.step && <div style={{ fontSize: 11, color: 'var(--text-secondary)', marginTop: 6 }}>Next: {f.label}</div>}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 9, gap: 6 }}>
          <ChannelPill lead={l} />
          <button onClick={e => { e.stopPropagation(); if (!team.viewOnly) editValue(l) }} title="Set job value"
            style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 15, fontWeight: 800, color: l.deal_value ? 'var(--text)' : 'var(--text-muted)', padding: 0, fontVariantNumeric: 'tabular-nums' }}>
            {l.deal_value ? money(l.deal_value) : '+ $'}
          </button>
        </div>
        {fl && <div style={{ marginTop: 7 }}><FlagDots flags={fl} /></div>}
      </div>
    )
  }

  const ctl = (on: boolean): React.CSSProperties => ({ padding: '7px 12px', fontSize: 12.5, fontWeight: 600, cursor: 'pointer', border: 'none', background: on ? 'var(--primary)' : 'transparent', color: on ? '#fff' : 'var(--text-secondary)', display: 'inline-flex', alignItems: 'center', gap: 5 })
  const stat = (label: string, value: string, note: string, color: string) => (
    <div className="glass" style={{ padding: '12px 16px', borderRadius: 14, flex: '1 1 170px' }}>
      <div style={{ fontSize: 24, fontWeight: 800, color, fontVariantNumeric: 'tabular-nums', letterSpacing: '-0.02em' }}>{value}</div>
      <div style={{ fontSize: 12, fontWeight: 600, marginTop: 2 }}>{label}</div>
      <div style={{ fontSize: 11, color: 'var(--text-secondary)', marginTop: 1 }}>{note}</div>
    </div>
  )

  return (
    <div style={{ padding: 32 }}>
      <div style={{ display: 'flex', gap: 20, alignItems: 'flex-end', flexWrap: 'wrap', marginBottom: 18 }}>
        <div style={{ marginRight: 'auto' }}>
          <h1 style={h1}>Pipeline</h1>
          <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>Click a card to open it. Drag it to another stage, or down to Won / Lost.</p>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', flex: '1 1 560px' }}>
          {stat('Open pipeline', money(openValue), `${open.length} open · ${open.filter(l => !l.deal_value && ['quoted', 'negotiating'].includes(l.stage)).length} quotes without $`, '#F59E0B')}
          {stat('Weighted forecast', money(forecast), 'value × chance of winning at each stage', '#A78BFA')}
          {stat('Won this month', money(wonMonthValue), `${wonMonth.length} job${wonMonth.length === 1 ? '' : 's'}`, '#34D399')}
        </div>
      </div>

      <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap', marginBottom: 14 }}>
        <label style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '7px 10px', borderRadius: 9, border: '1px solid var(--border)', background: 'var(--surface)', minWidth: 220 }}>
          <Search size={14} color="var(--text-secondary)" />
          <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search deals…" style={{ background: 'transparent', border: 'none', outline: 'none', color: 'var(--text)', fontSize: 13, width: '100%' }} />
        </label>
        <span style={{ display: 'inline-flex', gap: 4, alignItems: 'center' }} title="Filter by owner">
          {team.profiles.map(p => (
            <button key={p.id} onClick={() => toggleOwner(p.id)} title={team.name(p.id)} style={{ padding: 2, borderRadius: 99, cursor: 'pointer', background: 'none', border: `2px solid ${owners.has(p.id) ? 'var(--primary)' : 'transparent'}`, opacity: owners.size && !owners.has(p.id) ? 0.45 : 1 }}>
              <OwnerChip id={p.id} team={team} />
            </button>
          ))}
          {owners.size > 0 && <button onClick={() => setOwners(new Set())} style={{ fontSize: 11.5, background: 'none', border: 'none', color: 'var(--primary)', cursor: 'pointer' }}>All</button>}
        </span>
        <button onClick={() => setOnlyFlagged(v => !v)} style={{ padding: '7px 12px', fontSize: 12.5, fontWeight: 600, cursor: 'pointer', borderRadius: 9, border: `1px solid ${onlyFlagged ? '#EF4444' : 'var(--border)'}`, background: onlyFlagged ? 'rgba(239,68,68,0.12)' : 'transparent', color: onlyFlagged ? '#EF4444' : 'var(--text-secondary)' }}>⚠ Red flags {redCount}</button>
        <span style={{ marginLeft: 'auto', display: 'inline-flex', border: '1px solid var(--border)', borderRadius: 9, overflow: 'hidden' }}>
          {(['warm', 'all'] as const).map(k => <button key={k} onClick={() => setScope(k)} style={ctl(scope === k)}>{k === 'warm' ? 'Warm + manual' : 'Include Apollo'}</button>)}
        </span>
        <span style={{ display: 'inline-flex', border: '1px solid var(--border)', borderRadius: 9, overflow: 'hidden' }}>
          <button onClick={() => setView('board')} style={ctl(view === 'board')}><LayoutGrid size={13} /> Board</button>
          <button onClick={() => setView('list')} style={ctl(view === 'list')}><ListIcon size={13} /> List</button>
        </span>
      </div>

      {view === 'board' ? (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(240px, 1fr))', gap: 12, overflowX: 'auto', paddingBottom: 8 }}>
            {OPEN.map(stage => {
              const items = board.filter(l => l.stage === stage).sort((a, b) => (b.deal_value || 0) - (a.deal_value || 0) || b.created_at.localeCompare(a.created_at))
              const value = items.reduce((t, l) => t + (l.deal_value || 0), 0)
              const color = STAGE_COLOR[stage]
              return (
                <div key={stage} {...dropProps(stage)} className="glass" style={{ borderRadius: 16, outline: over === stage ? `2px solid ${color}` : 'none' }}>
                  <div style={{ padding: '12px 14px', display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ width: 9, height: 9, borderRadius: 99, background: color }} />
                    <span style={{ fontWeight: 700, fontSize: 13.5 }}>{LABEL[stage]}</span>
                    <span style={{ fontSize: 11.5, padding: '1px 7px', borderRadius: 99, background: 'var(--surface-2)', color: 'var(--text-secondary)' }}>{items.length}</span>
                    <span style={{ marginLeft: 'auto', fontSize: 12.5, fontWeight: 700, color: value ? 'var(--text)' : 'var(--text-muted)', fontVariantNumeric: 'tabular-nums' }}>{money(value)}</span>
                  </div>
                  <div style={{ padding: '0 10px 10px', display: 'flex', flexDirection: 'column', gap: 8, maxHeight: '62vh', overflowY: 'auto', minHeight: 70 }}>
                    {items.slice(0, 60).map(card)}
                    {items.length > 60 && <Link href="/leads" style={{ fontSize: 11.5, color: 'var(--primary)', textAlign: 'center', padding: 6, textDecoration: 'none' }}>+ {items.length - 60} more in Leads</Link>}
                    {!items.length && <div style={{ fontSize: 11.5, color: 'var(--text-muted)', textAlign: 'center', padding: '18px 0', border: '1px dashed var(--border)', borderRadius: 10 }}>{isLoading ? 'Loading…' : 'Drop a deal here'}</div>}
                  </div>
                </div>
              )
            })}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12, marginTop: 12 }}>
            {CLOSE.map(({ stage, label, icon: Icon }) => {
              const all = board.filter(l => l.stage === stage)
              const month = all.filter(l => new Date(l.updated_at).getTime() >= monthStart)
              const color = STAGE_COLOR[stage]
              return (
                <div key={stage} {...dropProps(stage)} className="glass" style={{ borderRadius: 14, padding: '12px 14px', display: 'flex', alignItems: 'center', gap: 12, outline: over === stage ? `2px solid ${color}` : 'none', background: over === stage ? `${color}22` : undefined }}>
                  <span style={{ width: 34, height: 34, borderRadius: 99, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', background: `${color}26`, color }}><Icon size={16} /></span>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 700, fontSize: 13.5 }}>{label}</div>
                    <div style={{ fontSize: 11.5, color: 'var(--text-secondary)' }}>{month.length} this month{stage === 'won' || stage === 'completed' ? ` · ${money(month.reduce((t, l) => t + (l.deal_value || 0), 0))}` : ''} · {all.length} total</div>
                  </div>
                </div>
              )
            })}
          </div>
        </>
      ) : (
        <div className="glass" style={{ borderRadius: 16, overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13, minWidth: 820 }}>
            <thead>
              <tr style={{ textAlign: 'left', color: 'var(--text-secondary)', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                {['Deal', 'Stage', 'Value', 'Owner', 'Next step', 'Flags'].map(h => <th key={h} style={{ padding: '12px 14px', fontWeight: 700 }}>{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {[...open].sort((a, b) => OPEN.indexOf(b.stage) - OPEN.indexOf(a.stage) || (b.deal_value || 0) - (a.deal_value || 0)).slice(0, 300).map(l => {
                const f = followUps.get(l.id)
                return (
                  <tr key={l.id} onClick={() => router.push(`/leads/${l.id}`)} style={{ borderTop: '1px solid var(--border)', cursor: 'pointer' }}>
                    <td style={{ padding: '10px 14px' }}><b>{fullName(l)}</b> <span style={{ color: 'var(--text-secondary)', fontSize: 12 }}>{l.company}</span></td>
                    <td style={{ padding: '10px 14px' }}><span style={{ fontSize: 11.5, fontWeight: 700, padding: '2px 8px', borderRadius: 99, background: `${STAGE_COLOR[l.stage]}22`, color: STAGE_COLOR[l.stage] }}>{LABEL[l.stage]}</span></td>
                    <td style={{ padding: '10px 14px', fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>{l.deal_value ? money(l.deal_value) : <span style={{ color: 'var(--text-muted)' }}>—</span>}</td>
                    <td style={{ padding: '10px 14px' }}><OwnerChip id={l.assigned_to} team={team} /></td>
                    <td style={{ padding: '10px 14px', fontSize: 12, color: 'var(--text-secondary)' }}>{f ? <>{f.label} <span style={{ color: DUE_COLOR[f.state] }}>{dueText(f)}</span></> : '—'}</td>
                    <td style={{ padding: '10px 14px' }}><FlagDots flags={flags.get(l.id)} /></td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
