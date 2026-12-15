'use client'

import { useEffect, useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { createClient } from '@/lib/supabase/client'
import Link from 'next/link'
import { Phone, ChevronDown, ChevronRight, Clock, ExternalLink, ArrowRightLeft, Check } from 'lucide-react'
import type { Lead } from '@/types/database'
import { fullName, sentiment, timeAgo } from '@/lib/leads'
import { urgency, type FollowUp } from '@/lib/cadence'
import {
  CALL_OUTCOMES, ChannelPill, DUE_COLOR, LogTouch, OwnerChip, Pill, SizePills, card, dueText, h1, hasTag, requestClose, requestHandoff, sub, useFollowUps, useLeads, useRouting, useTeam,
} from '@/components/LeadBits'
import { sizeOf } from '@/lib/opportunity'
import FocusMode, { DAILY_GOAL } from '@/components/FocusMode'
import RedFlags, { FlagDots, useFlags } from '@/components/RedFlags'
import Reengage from '@/components/Reengage'

const DAY = 86_400_000

/** "F" on the Today page opens focus mode. */
function FocusKey({ onOpen }: { onOpen: () => void }) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement
      if (e.key.toLowerCase() !== 'f' || e.metaKey || e.ctrlKey || e.altKey) return
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable)) return
      if (document.querySelector('.palette')) return
      onOpen()
    }
    window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k)
  })
  return null
}
const isToday = (iso: string | null) => !!iso && new Date(iso).toDateString() === new Date().toDateString()
/** Touched today = done for today. The next step shows up again on its own day. */
const doneToday = (f: FollowUp) => isToday(f.lastTouchAt)
const boost = (l: Lead) => { const s = sizeOf(l.tags); return (s.size === 'large' ? 10 : 0) + (s.rush ? 8 : 0) }
const inquiryText = (l: Lead) => (l.notes || '').startsWith('Inquiry: ') ? l.notes!.slice(9).split('\n\n')[0] : null
const ICON: Record<string, string> = { call: 'Call', email: 'Email', sms: 'Text' }

function lastLine(f: FollowUp) {
  const parts = (['call', 'email', 'sms'] as const).filter(t => f.last[t]).map(t => `${ICON[t].toLowerCase()} ${timeAgo(f.last[t])}`)
  return parts.length ? `Last ${parts.join(' · ')}` : 'No contact logged yet'
}

export default function TodayClient() {
  const { leads, isLoading, setStage, patch } = useLeads()
  const { followUps, logTouch, acts } = useFollowUps(leads)
  const [focus, setFocus] = useState(false)
  const [openScript, setOpenScript] = useState<string | null>(null)
  const [showSoon, setShowSoon] = useState(false)
  const [limit, setLimit] = useState(30)
  const [showDone, setShowDone] = useState(false)
  const [reengage, setReengage] = useState(false)
  const [calling, setCalling] = useState<string | null>(null)
  const team = useTeam()
  const routing = useRouting()
  const supabase = useMemo(() => createClient(), [])

  // Whose list: default to mine when I own open leads, otherwise everyone's.
  const [ownerPick, setOwnerPick] = useState<'mine' | 'unassigned' | 'everyone' | null>(null)
  const ownsAny = !!team.me && leads.some(l => l.assigned_to === team.me && followUps.has(l.id))
  const owner = ownerPick ?? (ownsAny ? 'mine' : 'everyone')
  const inScope = (l: Lead, who = owner) => who === 'everyone' || (who === 'mine' ? l.assigned_to === team.me : !l.assigned_to)

  const handedToMe = useMemo(() => leads.filter(l => !!team.me && l.assigned_to === team.me && hasTag(l, 'handoff_new')), [leads, team.me])
  const handoffIds = handedToMe.map(l => l.id).join(',')
  const { data: handoffNotes = {} } = useQuery({
    queryKey: ['handoff-notes', handoffIds],
    enabled: handedToMe.length > 0,
    queryFn: async () => {
      const { data } = await supabase.from('activities').select('lead_id, body, created_at').eq('type', 'handoff')
        .in('lead_id', handoffIds.split(',')).order('created_at', { ascending: false })
      const m: Record<string, { body: string | null; created_at: string }> = {}
      for (const a of (data || []) as { lead_id: string; body: string | null; created_at: string }[]) if (!m[a.lead_id]) m[a.lead_id] = a
      return m
    },
  })

  const counts = useMemo(() => {
    const c = { mine: 0, unassigned: 0, everyone: 0 }
    for (const l of leads) {
      const f = followUps.get(l.id)
      if (!f || !(f.state === 'overdue' || f.state === 'due') || doneToday(f)) continue
      c.everyone++
      if (team.me && l.assigned_to === team.me) c.mine++
      if (!l.assigned_to) c.unassigned++
    }
    return c
  }, [leads, followUps, team.me])

  const { now, soon, backlog, replies, done } = useMemo(() => {
    const now: { l: Lead; f: FollowUp }[] = [], soon: { l: Lead; f: FollowUp }[] = [], backlog: Lead[] = [], done: { l: Lead; f: FollowUp }[] = []
    const t = Date.now()
    for (const l of leads) {
      if (!inScope(l)) continue
      const f = followUps.get(l.id)
      if (!f) continue
      if (doneToday(f)) done.push({ l, f })
      else if (f.state === 'overdue' || f.state === 'due') now.push({ l, f })
      else if (f.state === 'backlog') backlog.push(l)
      else if (f.dueAt && f.dueAt - t < 7 * DAY) soon.push({ l, f })
    }
    now.sort((a, b) => urgency(b.l, b.f) + boost(b.l) - urgency(a.l, a.f) - boost(a.l) || (a.f.dueAt || 0) - (b.f.dueAt || 0))
    done.sort((a, b) => (b.f.lastTouchAt || '').localeCompare(a.f.lastTouchAt || ''))
    soon.sort((a, b) => (a.f.dueAt || 0) - (b.f.dueAt || 0))
    const inNow = new Set(now.map(x => x.l.id))
    const replies = leads.filter(l => inScope(l) && l.source === 'revscale' && hasTag(l, 'rs:replied') && l.stage === 'new' && sentiment(l)?.tone !== 'negative' && !inNow.has(l.id))
    return { now, soon, backlog, replies, done }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [leads, followUps, owner, team.me])

  const flags = useFlags(leads, followUps)
  const flagged = useMemo(() => leads.filter(l => flags.has(l.id) && inScope(l)).map(l => ({ l, flags: flags.get(l.id)! })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [leads, flags, owner, team.me])

  const canHandOff = (l: Lead) => team.ready && l.source_subtype === 'inquiry' && l.assigned_to === team.settings.opener && l.assigned_to !== team.settings.closer

  const snooze = (l: Lead, days: number, f: FollowUp) =>
    patch(l, { next_step_due: new Date(Date.now() + days * DAY).toISOString(), next_step: l.next_step || f.label })

  const row = ({ l, f }: { l: Lead; f: FollowUp }) => {
    const q = inquiryText(l)
    const open = openScript === l.id
    const stepNo = f.step ? `Step ${f.stepIndex + 1} of ${f.cadence.steps.length}` : f.state === 'due' && f.stepIndex >= f.cadence.steps.length ? 'Nurture' : 'Reminder'
    return (
      <div key={l.id} style={{ padding: '14px 20px', borderBottom: '1px solid var(--border)' }}>
        <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start', flexWrap: 'wrap' }}>
          <div style={{ flex: 1, minWidth: 280 }}>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
              <OwnerChip id={l.assigned_to} team={team} />
              <Link href={`/leads/${l.id}`} style={{ fontWeight: 600, fontSize: 14, color: 'var(--text)', textDecoration: 'none' }}>{fullName(l)}</Link>
              {l.company && <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{l.company}</span>}
              <ChannelPill lead={l} />
              <SizePills lead={l} team={team} routing={routing} />
              {hasTag(l, 'rs:qualified') && <Pill color="#34D399">Qualified</Pill>}
              <Pill color={DUE_COLOR[f.state]}>{dueText(f)}</Pill>
              <FlagDots flags={flags.get(l.id)} />
            </div>
            <button onClick={() => setOpenScript(open ? null : l.id)}
              style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 6, padding: 0, background: 'none', border: 'none', cursor: f.step ? 'pointer' : 'default', color: 'var(--text)', fontSize: 13, textAlign: 'left' }}>
              {f.step && (open ? <ChevronDown size={14} /> : <ChevronRight size={14} />)}
              <span style={{ color: 'var(--text-secondary)' }}>{stepNo}:</span> <b style={{ fontWeight: 600 }}>{f.label}</b>
            </button>
            {open && f.step && (
              <div style={{ margin: '8px 0 2px 20px', padding: '10px 12px', background: 'var(--surface-2)', borderRadius: 8, fontSize: 12.5, lineHeight: 1.6, color: 'var(--text-secondary)', maxWidth: 640 }}>
                {f.step.script.replace(/\{first\}/g, l.first_name || 'there').replace(/\{need\}/g, q ? 'your sign project' : 'your project').replace(/\{rep\}/g, '[your name]')}
              </div>
            )}
            {q && <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 5, lineHeight: 1.5, maxWidth: 640 }}>“{q.length > 180 ? `${q.slice(0, 180)}…` : q}”</div>}
            <div style={{ fontSize: 11, color: 'var(--text-secondary)', marginTop: 5, opacity: 0.85 }}>
              {lastLine(f)} · arrived {timeAgo(l.created_at)}{l.phone ? ` · ${l.phone}` : ''}{l.email ? ` · ${l.email}` : ''}
            </div>
          </div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center', justifyContent: 'flex-end' }}>
            <span className="edit-only" style={{ display: 'contents' }}>
            {l.phone && <a href={`tel:${l.phone}`} onClick={() => setCalling(l.id)} style={btn('#10B981')}><Phone size={12} /> Call</a>}
            <LogTouch compact onLog={(type, outcome) => logTouch(l, type, outcome)} />
            {canHandOff(l) && (
              <button onClick={() => requestHandoff(l, 'Handed off early', false)} style={{ ...btn('#F59E0B'), cursor: 'pointer' }} title={`Pass this lead to ${team.name(team.settings.closer)} now`}>
                <ArrowRightLeft size={12} /> Hand off
              </button>
            )}
            <select value="" onChange={e => { const v = e.target.value; if (v === 'lost' || v === 'unqualified') requestClose(l, v); else if (v) snooze(l, Number(v), f) }}
              style={{ ...btn('#64748B'), cursor: 'pointer', appearance: 'none', outline: 'none' }} title="Push this follow-up back, or close the lead">
              <option value="">Later ▾</option>
              <option value="1">Tomorrow</option>
              <option value="3">In 3 days</option>
              <option value="7">Next week</option>
              <option value="unqualified">Unqualified…</option>
              <option value="lost">Lost…</option>
            </select>
            </span>
            <Link href={`/leads/${l.id}`} style={btn('#3B82F6')}><ExternalLink size={12} /> Open</Link>
          </div>
        </div>
        {calling === l.id && (
          <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap', marginTop: 10, padding: '8px 10px', background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.3)', borderRadius: 8 }}>
            <span style={{ fontSize: 12.5, fontWeight: 600, color: '#34D399', marginRight: 4 }}>How did the call go?</span>
            {CALL_OUTCOMES.map(o => (
              <button key={o} onClick={() => { setCalling(null); logTouch(l, 'call', o) }} style={{ ...btn('#10B981'), cursor: 'pointer' }}>{o}</button>
            ))}
            <button onClick={() => setCalling(null)} style={{ ...btn('#64748B'), cursor: 'pointer' }}>Didn&apos;t call</button>
          </div>
        )}
      </div>
    )
  }

  const overdue = now.filter(x => x.f.state === 'overdue').length
  const touchesToday = acts.filter(a => a.user_id === team.me && ['call', 'email', 'sms'].includes(a.type) && new Date(a.created_at).toDateString() === new Date().toDateString()).length
  return (
    <div style={{ padding: 32, maxWidth: 1180 }}>
      <FocusKey onOpen={() => { if (now.length && !team.viewOnly) setFocus(true) }} />
      {focus && (
        <FocusMode items={now} touchesToday={touchesToday} onClose={() => setFocus(false)}
          onLog={(l, type, outcome) => logTouch(l, type, outcome)} onLater={(l, f) => snooze(l, 1, f)} />
      )}
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap', alignItems: 'flex-start', marginBottom: 20 }}>
        <div>
          <h1 style={h1}>Today</h1>
          <p style={sub}>
            {isLoading ? 'Loading…' : now.length === 0 ? (owner === 'mine' ? 'Nothing due on your leads.' : 'Nothing due. Every active lead has had its follow-up.') :
              `${now.length} follow-up${now.length === 1 ? '' : 's'} to do${overdue ? `, ${overdue} overdue` : ''}. Work from the top: the order is by urgency.`}
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
          <span style={{ display: 'inline-flex', border: '1px solid var(--border)', borderRadius: 9, overflow: 'hidden' }}>
            {(['mine', 'unassigned', 'everyone'] as const).map(k => (
              <button key={k} onClick={() => setOwnerPick(k)} style={{
                padding: '7px 12px', fontSize: 12.5, fontWeight: 600, cursor: 'pointer', border: 'none',
                background: owner === k ? 'var(--primary)' : 'transparent', color: owner === k ? '#fff' : 'var(--text-secondary)',
              }}>
                {k === 'mine' ? 'Mine' : k === 'unassigned' ? 'No owner' : 'Everyone'} <span style={{ opacity: 0.8, fontVariantNumeric: 'tabular-nums' }}>{counts[k]}</span>
              </button>
            ))}
          </span>
          <span title="Calls, emails and texts you logged today" style={{ fontSize: 12.5, color: touchesToday >= DAILY_GOAL ? '#34D399' : 'var(--text-secondary)', fontVariantNumeric: 'tabular-nums' }}>
            <b style={{ color: 'var(--text)' }}>{touchesToday}/{DAILY_GOAL}</b> today{touchesToday >= DAILY_GOAL ? ' ✓' : ''}
          </span>
          {now.length > 0 && !team.viewOnly && (
            <button onClick={() => setFocus(true)} title="Work the list one lead at a time (F)" style={{ ...btn('#3B82F6'), padding: '9px 14px', fontSize: 13, cursor: 'pointer', background: 'var(--primary)', color: '#fff' }}>
              ▶ Focus mode <span style={{ opacity: 0.75, fontSize: 11 }}>F</span>
            </button>
          )}
          <Link href="/playbook" style={{ ...btn('#F59E0B'), padding: '9px 14px', fontSize: 13 }}>Follow-up playbook</Link>
        </div>
      </div>

      {!isLoading && <RedFlags items={flagged} />}

      {handedToMe.length > 0 && (
        <div style={{ ...card, marginBottom: 20, overflow: 'visible', borderColor: 'rgba(245,158,11,0.45)' }}>
          <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--border)', borderLeft: '3px solid #F59E0B', borderRadius: '12px 12px 0 0', background: 'rgba(245,158,11,0.06)' }}>
            <div style={{ fontWeight: 700, fontSize: 15, display: 'flex', alignItems: 'center', gap: 8 }}>
              <ArrowRightLeft size={15} color="#F59E0B" /> Handed to you <span style={{ color: '#F59E0B' }}>{handedToMe.length}</span>
            </div>
            <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }}>These leads finished the first steps and are now yours. Read the note, then press Got it.</div>
          </div>
          {handedToMe.map(l => {
            const n = handoffNotes[l.id]
            return (
              <div key={l.id} style={{ display: 'flex', gap: 14, padding: '14px 20px', borderBottom: '1px solid var(--border)', flexWrap: 'wrap', alignItems: 'flex-start' }}>
                <div style={{ flex: 1, minWidth: 280 }}>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                    <Link href={`/leads/${l.id}`} style={{ fontWeight: 600, fontSize: 14, color: 'var(--text)', textDecoration: 'none' }}>{fullName(l)}</Link>
                    {l.company && <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{l.company}</span>}
                    <ChannelPill lead={l} />
                    {n && <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>handed over {timeAgo(n.created_at)}</span>}
                  </div>
                  <div style={{ fontSize: 12.5, color: 'var(--text-secondary)', marginTop: 6, whiteSpace: 'pre-wrap', lineHeight: 1.55, maxWidth: 680 }}>
                    {n?.body || 'Loading the handoff note…'}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 6 }}>
                  {l.phone && <a href={`tel:${l.phone}`} style={btn('#10B981')}><Phone size={12} /> Call</a>}
                  <Link href={`/leads/${l.id}`} style={btn('#3B82F6')}><ExternalLink size={12} /> Open</Link>
                  <button onClick={() => patch(l, { tags: (l.tags || []).filter(t => t !== 'handoff_new') })} style={{ ...btn('#F59E0B'), cursor: 'pointer' }}><Check size={12} /> Got it</button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {now.length > 0 && (
        <div style={{ ...card, marginBottom: 20, overflow: 'visible' }}>
          <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--border)', borderLeft: '3px solid #F59E0B', borderRadius: '12px 12px 0 0' }}>
            <div style={{ fontWeight: 700, fontSize: 15 }}>Do now <span style={{ color: '#F59E0B', marginLeft: 6 }}>{now.length}</span></div>
            <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }}>Log each call, email or text (emails and texts sent from the CRM log themselves). A lead you touched today moves to Done today. Bigger jobs and rush deadlines sort to the top.</div>
          </div>
          {now.slice(0, limit).map(row)}
          {now.length > limit && (
            <button onClick={() => setLimit(n => n + 30)} style={{ width: '100%', padding: 12, background: 'transparent', border: 'none', color: 'var(--primary)', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>
              Show 30 more · {now.length - limit} remaining
            </button>
          )}
        </div>
      )}

      {done.length > 0 && (
        <div style={{ ...card, marginBottom: 20 }}>
          <button onClick={() => setShowDone(s => !s)} style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 8, padding: '14px 20px', background: 'transparent', border: 'none', color: 'var(--text)', cursor: 'pointer', textAlign: 'left' }}>
            {showDone ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
            <Check size={15} color="#34D399" />
            <span style={{ fontWeight: 700, fontSize: 15 }}>Done today</span>
            <span style={{ color: '#34D399' }}>{done.length}</span>
            <span style={{ fontSize: 12, color: 'var(--text-secondary)', marginLeft: 8 }}>Touched today, so off the list. Each comes back on the day of its next step.</span>
          </button>
          {showDone && done.map(({ l, f }) => {
            const last = (['call', 'email', 'sms'] as const).filter(t => isToday(f.last[t] || null)).map(t => ICON[t].toLowerCase())
            return (
              <Link key={l.id} href={`/leads/${l.id}`} style={{ display: 'flex', gap: 12, alignItems: 'center', padding: '10px 20px', borderTop: '1px solid var(--border)', textDecoration: 'none', color: 'inherit', flexWrap: 'wrap' }}>
                <OwnerChip id={l.assigned_to} team={team} />
                <span style={{ fontWeight: 600, fontSize: 13.5, minWidth: 180 }}>{fullName(l)}</span>
                <span style={{ fontSize: 12, color: '#34D399' }}>✓ {last.join(' + ')} {timeAgo(f.lastTouchAt)}</span>
                <span style={{ fontSize: 12.5, color: 'var(--text-secondary)', flex: 1 }}>Next: {f.label}{f.dueAt && f.state !== 'due' && f.state !== 'overdue' ? ` · ${new Date(f.dueAt).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}` : ' · today if needed'}</span>
                <ChannelPill lead={l} />
              </Link>
            )
          })}
        </div>
      )}

      {replies.length > 0 && (
        <div style={{ ...card, marginBottom: 20 }}>
          <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--border)', borderLeft: '3px solid #34D399', borderRadius: '12px 12px 0 0' }}>
            <div style={{ fontWeight: 700, fontSize: 15 }}>Replies waiting on us <span style={{ color: '#34D399', marginLeft: 6 }}>{replies.length}</span></div>
            <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }}>Replied to LinkedIn outreach with a positive or neutral tone and nobody has picked it up.</div>
          </div>
          {replies.slice(0, 15).map(l => (
            <div key={l.id} style={{ display: 'flex', gap: 12, alignItems: 'center', padding: '11px 20px', borderBottom: '1px solid var(--border)', flexWrap: 'wrap' }}>
              <Link href={`/leads/${l.id}`} style={{ flex: 1, minWidth: 240, fontWeight: 600, fontSize: 14, color: 'var(--text)', textDecoration: 'none' }}>
                {fullName(l)} <span style={{ fontWeight: 400, fontSize: 12, color: 'var(--text-secondary)' }}>{l.company}</span>
              </Link>
              {sentiment(l) && <Pill color={sentiment(l)!.tone === 'positive' ? '#34D399' : '#FCD34D'}>{sentiment(l)!.label}</Pill>}
              <button onClick={() => setStage(l, 'contacted')} style={{ ...btn('#F59E0B'), cursor: 'pointer' }}>Start follow-up</button>
            </div>
          ))}
        </div>
      )}

      <div style={{ ...card, marginBottom: 20 }}>
        <button onClick={() => setShowSoon(s => !s)} style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 8, padding: '14px 20px', background: 'transparent', border: 'none', color: 'var(--text)', cursor: 'pointer', textAlign: 'left' }}>
          {showSoon ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
          <Clock size={15} color="#64748B" />
          <span style={{ fontWeight: 700, fontSize: 15 }}>Coming up in the next 7 days</span>
          <span style={{ color: 'var(--text-secondary)' }}>{soon.length}</span>
          <Link href="/calendar" onClick={e => e.stopPropagation()} style={{ marginLeft: 'auto', fontSize: 12, color: 'var(--primary)', textDecoration: 'none' }}>Open calendar →</Link>
        </button>
        {showSoon && soon.slice(0, 40).map(({ l, f }) => (
          <Link key={l.id} href={`/leads/${l.id}`} style={{ display: 'flex', gap: 12, alignItems: 'center', padding: '10px 20px', borderTop: '1px solid var(--border)', textDecoration: 'none', color: 'inherit', flexWrap: 'wrap' }}>
            <span style={{ width: 92, fontSize: 12, color: 'var(--text-secondary)' }}>{new Date(f.dueAt!).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}</span>
            <span style={{ fontWeight: 600, fontSize: 13.5, minWidth: 180 }}>{fullName(l)}</span>
            <span style={{ fontSize: 12.5, color: 'var(--text-secondary)', flex: 1 }}>{f.label}</span>
            <ChannelPill lead={l} />
          </Link>
        ))}
      </div>

      {reengage && <Reengage leads={backlog} onClose={() => setReengage(false)} />}
      {backlog.length > 0 && (
        <div style={{ ...card, padding: '16px 20px', display: 'flex', gap: 16, alignItems: 'center', flexWrap: 'wrap' }}>
          <div style={{ flex: 1, minWidth: 260 }}>
            <div style={{ fontWeight: 700, fontSize: 15 }}>Backlog <span style={{ color: '#94A3B8', marginLeft: 6 }}>{backlog.length}</span></div>
            <div style={{ fontSize: 12.5, color: 'var(--text-secondary)', marginTop: 3, lineHeight: 1.5 }}>
              Warm leads older than 30 days with no contact logged. They are not in the daily list because chasing a three-month-old inquiry as if it were new does not work.
              Send one re-engagement email to each (log it and it enters the monthly nurture), or mark it lost.
            </div>
          </div>
          {!team.viewOnly && <button onClick={() => setReengage(true)} style={{ ...btn('#10B981'), padding: '9px 14px', fontSize: 13, cursor: 'pointer' }}>Re-engage by email…</button>}
          <Link href="/leads?view=revscale&channel=inquiry" style={{ ...btn('#3B82F6'), padding: '9px 14px', fontSize: 13 }}>Review inquiries</Link>
        </div>
      )}
    </div>
  )
}

function btn(color: string): React.CSSProperties {
  return {
    display: 'inline-flex', alignItems: 'center', gap: 5,
    padding: '5px 9px', borderRadius: 7, fontSize: 12, fontWeight: 600, textDecoration: 'none', whiteSpace: 'nowrap',
    background: `${color}18`, color, border: `1px solid ${color}40`,
  }
}
