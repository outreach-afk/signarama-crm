'use client'

import { useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { createClient } from '@/lib/supabase/client'
import Link from 'next/link'
import { AlertTriangle, ChevronDown, ChevronRight, ExternalLink, Phone } from 'lucide-react'
import type { Lead } from '@/types/database'
import type { FollowUp } from '@/lib/cadence'
import { fullName } from '@/lib/leads'
import { FLAG_COLOR, FLAG_INFO, FLAG_ORDER, flagsFor, worst, type Flag, type FlagKey } from '@/lib/flags'
import { ChannelPill, OwnerChip, card, useTeam } from '@/components/LeadBits'

export type Flagged = { l: Lead; flags: Flag[] }

export function useFlags(leads: Lead[], followUps: Map<string, FollowUp>) {
  return useMemo(() => {
    const now = Date.now()
    const m = new Map<string, Flag[]>()
    for (const l of leads) {
      const fl = flagsFor(l, followUps.get(l.id) || null, now)
      if (fl.length) m.set(l.id, fl)
    }
    return m
  }, [leads, followUps])
}

export function FlagDots({ flags }: { flags?: Flag[] }) {
  if (!flags?.length) return null
  const w = worst(flags)!
  return (
    <span title={flags.map(f => `${FLAG_INFO[f.key].label}: ${f.text}`).join('\n')}
      style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 11, fontWeight: 700, color: FLAG_COLOR[w], whiteSpace: 'nowrap' }}>
      <AlertTriangle size={11} /> {FLAG_INFO[flags[0].key].label}{flags.length > 1 ? ` +${flags.length - 1}` : ''}
    </span>
  )
}

/** The Red flags panel at the top of Today. */
export default function RedFlags({ items }: { items: Flagged[] }) {
  const team = useTeam()
  const [pick, setPick] = useState<FlagKey | 'red' | null>(null)
  const [open, setOpen] = useState(true)
  const [limit, setLimit] = useState(15)

  const counts = useMemo(() => {
    const c = new Map<FlagKey, number>()
    for (const { flags } of items) for (const f of flags) c.set(f.key, (c.get(f.key) || 0) + 1)
    return c
  }, [items])
  const reds = items.filter(x => worst(x.flags) === 'red')
  const { data: snap } = useQuery({
    queryKey: ['pipeline-check'],
    staleTime: 10 * 60_000,
    queryFn: async () => {
      const { data } = await createClient().from('app_settings').select('value').eq('key', 'pipeline_check').maybeSingle()
      return ((data as { value?: unknown } | null)?.value || null) as { at: string; history: { date: string; red: number }[] } | null
    },
  })
  const hist = snap?.history || []
  const trend = hist.length > 1 ? `Red flags by day: ${hist.slice(-7).map(h => h.red).join(' → ')}` : null

  const shown = useMemo(() => {
    const list = pick === null || pick === 'red' ? (pick === 'red' ? reds : items) : items.filter(x => x.flags.some(f => f.key === pick))
    const rank = (x: Flagged) => Math.min(...x.flags.map(f => FLAG_ORDER.indexOf(f.key)))
    return [...list].sort((a, b) => rank(a) - rank(b) || b.flags.length - a.flags.length)
  }, [items, reds, pick])

  if (!items.length) return null
  const chip = (k: FlagKey | 'red' | null, label: string, n: number, color: string) => (
    <button key={String(k)} onClick={() => { setPick(pick === k ? null : k); setOpen(true); setLimit(15) }} style={{
      padding: '4px 10px', borderRadius: 99, fontSize: 12, fontWeight: 600, cursor: 'pointer',
      border: `1px solid ${pick === k ? color : 'var(--border)'}`, background: pick === k ? `${color}1f` : 'transparent', color: pick === k ? color : 'var(--text-secondary)',
    }}>{label} <b style={{ color, fontVariantNumeric: 'tabular-nums' }}>{n}</b></button>
  )

  return (
    <div style={{ ...card, marginBottom: 20, overflow: 'visible', borderColor: reds.length ? 'rgba(239,68,68,0.45)' : 'var(--border)' }}>
      <div style={{ padding: '14px 20px', borderBottom: open ? '1px solid var(--border)' : 'none', borderLeft: `3px solid ${reds.length ? '#EF4444' : '#F59E0B'}`, borderRadius: open ? '12px 12px 0 0' : 12, background: reds.length ? 'rgba(239,68,68,0.05)' : 'transparent' }}>
        <button onClick={() => setOpen(o => !o)} style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'none', border: 'none', padding: 0, color: 'var(--text)', cursor: 'pointer' }}>
          {open ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
          <AlertTriangle size={15} color={reds.length ? '#EF4444' : '#F59E0B'} />
          <span style={{ fontWeight: 700, fontSize: 15 }}>Red flags</span>
          <span style={{ color: '#EF4444', fontWeight: 700 }}>{reds.length}</span>
          <span style={{ color: 'var(--text-secondary)', fontSize: 13 }}>red · {items.length - reds.length} to tidy up</span>
        </button>
        <div style={{ fontSize: 12, color: 'var(--text-secondary)', margin: '4px 0 10px' }}>
          The pipeline check runs on every lead, all day. Red = a deal at risk right now. Amber = missing data that hides money or leads.
          {snap?.at && <> Daily check sent to Slack {new Date(snap.at).toLocaleString('en-US', { weekday: 'short', hour: 'numeric', minute: '2-digit' })}.</>}
          {trend && <> {trend}.</>}
        </div>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {chip('red', 'All red', reds.length, '#EF4444')}
          {FLAG_ORDER.filter(k => counts.get(k)).map(k => chip(k, FLAG_INFO[k].label, counts.get(k)!, FLAG_COLOR[FLAG_INFO[k].level]))}
        </div>
        {pick && pick !== 'red' && <div style={{ fontSize: 12.5, marginTop: 10, color: 'var(--text)' }}><b>What to do:</b> {FLAG_INFO[pick].fix}</div>}
      </div>
      {open && shown.slice(0, limit).map(({ l, flags }) => (
        <div key={l.id} style={{ display: 'flex', gap: 12, alignItems: 'center', padding: '10px 20px', borderBottom: '1px solid var(--border)', flexWrap: 'wrap' }}>
          <OwnerChip id={l.assigned_to} team={team} />
          <Link href={`/leads/${l.id}`} style={{ fontWeight: 600, fontSize: 13.5, color: 'var(--text)', textDecoration: 'none', minWidth: 160 }}>
            {fullName(l)} {l.company && <span style={{ fontWeight: 400, fontSize: 12, color: 'var(--text-secondary)' }}>{l.company}</span>}
          </Link>
          <ChannelPill lead={l} />
          <span style={{ flex: 1, minWidth: 220, display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            {flags.map(f => (
              <span key={f.key} style={{ fontSize: 12, color: FLAG_COLOR[f.level] }} title={FLAG_INFO[f.key].fix}>
                ● <span style={{ color: 'var(--text-secondary)' }}>{f.text}</span>
              </span>
            ))}
          </span>
          {l.phone && <a href={`tel:${l.phone}`} className="edit-only" style={mini('#10B981')}><Phone size={12} /> Call</a>}
          <Link href={`/leads/${l.id}`} style={mini('#3B82F6')}><ExternalLink size={12} /> Open</Link>
        </div>
      ))}
      {open && shown.length > limit && (
        <button onClick={() => setLimit(n => n + 30)} style={{ width: '100%', padding: 12, background: 'transparent', border: 'none', color: 'var(--primary)', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>
          Show 30 more · {shown.length - limit} remaining
        </button>
      )}
    </div>
  )
}

function mini(color: string): React.CSSProperties {
  return { display: 'inline-flex', alignItems: 'center', gap: 5, padding: '5px 9px', borderRadius: 7, fontSize: 12, fontWeight: 600, textDecoration: 'none', whiteSpace: 'nowrap', background: `${color}18`, color, border: `1px solid ${color}40` }
}
