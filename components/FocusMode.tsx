'use client'

// Focus mode: work the Today list one lead at a time, from the keyboard.
// Idea from "one object, one verb": one lead on screen, one obvious next action, then the next lead.
import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useQuery } from '@tanstack/react-query'
import { ExternalLink, Phone, X } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { CALL_OUTCOMES, ChannelPill, SizePills, useRouting, useTeam } from '@/components/LeadBits'
import { fullName } from '@/lib/leads'
import { parseBrief } from '@/lib/opportunity'
import type { FollowUp, TouchType } from '@/lib/cadence'
import type { Lead } from '@/types/database'

export const DAILY_GOAL = 10

type Item = { l: Lead; f: FollowUp }
type Props = {
  items: Item[]
  touchesToday: number
  onLog: (l: Lead, type: TouchType, outcome: string) => Promise<boolean> | void
  onLater: (l: Lead, f: FollowUp) => void
  onClose: () => void
}

const KEYS: [string, string][] = [['C', 'call'], ['1–4', 'call result'], ['E', 'email sent'], ['S', 'text sent'], ['L', 'tomorrow'], ['J / →', 'next'], ['K / ←', 'back'], ['O', 'open lead'], ['Esc', 'exit']]

export default function FocusMode({ items, touchesToday, onLog, onLater, onClose }: Props) {
  const team = useTeam()
  const routing = useRouting()
  const supabase = useMemo(() => createClient(), [])
  // Snapshot the list when focus mode opens, so logging a lead does not reshuffle what is left.
  const [queue] = useState(() => items.map(x => x.l.id))
  const byId = useMemo(() => new Map(items.map(x => [x.l.id, x])), [items])
  const [i, setI] = useState(0)
  const [done, setDone] = useState<Record<string, string>>({})
  const [calling, setCalling] = useState(false)
  const [flash, setFlash] = useState('')
  const flashTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const id = queue[i]
  const cur = id ? byId.get(id) : undefined
  const finished = i >= queue.length

  const { data: brief } = useQuery({
    queryKey: ['intake', id],
    enabled: !!id,
    queryFn: async () => {
      const { data } = await supabase.from('activities').select('body').eq('lead_id', id).eq('outcome', 'intake').order('created_at', { ascending: false }).limit(1)
      return parseBrief((data as { body: string | null }[] | null)?.[0]?.body || '')
    },
  })

  const show = (m: string) => { setFlash(m); if (flashTimer.current) clearTimeout(flashTimer.current); flashTimer.current = setTimeout(() => setFlash(''), 1600) }
  const next = () => { setCalling(false); setI(n => Math.min(n + 1, queue.length)) }
  const back = () => { setCalling(false); setI(n => Math.max(n - 1, 0)) }

  async function log(type: TouchType, outcome: string) {
    if (!cur || team.viewOnly) return
    const ok = await onLog(cur.l, type, outcome)
    if (ok === false) { show('Could not save — check your connection'); return }
    setDone(d => ({ ...d, [cur.l.id]: `${type === 'call' ? 'Call' : type === 'email' ? 'Email' : 'Text'}: ${outcome}` }))
    show(`✓ Logged ${type === 'call' ? outcome.toLowerCase() : type === 'email' ? 'email' : 'text'}`)
    next()
  }
  function later() {
    if (!cur || team.viewOnly) return
    onLater(cur.l, cur.f)
    setDone(d => ({ ...d, [cur.l.id]: 'Moved to tomorrow' }))
    show('Moved to tomorrow'); next()
  }
  function call() {
    if (!cur?.l.phone) { show('No phone number on this lead'); return }
    window.location.href = `tel:${cur.l.phone}`
    setCalling(true)
  }

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const t = e.target as HTMLElement
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable)) return
      if (e.metaKey || e.ctrlKey || e.altKey) return
      const k = e.key.toLowerCase()
      if (k === 'escape') { onClose(); return }
      if (k === 'j' || k === 'arrowright') { e.preventDefault(); next(); return }
      if (k === 'k' || k === 'arrowleft') { e.preventDefault(); back(); return }
      if (finished || !cur) return
      if (k === 'c') call()
      else if (calling && ['1', '2', '3', '4'].includes(k)) log('call', CALL_OUTCOMES[Number(k) - 1])
      else if (k === 'e') log('email', 'Sent')
      else if (k === 's') log('sms', 'Sent')
      else if (k === 'l') later()
      else if (k === 'o') window.open(`/leads/${cur.l.id}`, '_blank')
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  useEffect(() => { document.body.style.overflow = 'hidden'; return () => { document.body.style.overflow = '' } }, [])

  const made = touchesToday
  const pct = Math.min(1, made / DAILY_GOAL)
  const ring = 2 * Math.PI * 17

  // Older leads keep the request in notes as "Inquiry: [Product] text".
  const noteReq = cur && (cur.l.notes || '').startsWith('Inquiry: ') ? cur.l.notes!.slice(9).split('\n\n')[0] : null
  const noteProduct = noteReq?.match(/^\[([^\]]{2,60})\]/)?.[1] || null
  const product = brief?.product || noteProduct || cur?.l.project_type || null
  const request = brief?.inquiry || (noteReq ? noteReq.replace(/^\[[^\]]*\]\s*/, '') : null)
  const script = (cur?.f.step?.script || '')
    .replace(/\{first\}/g, cur?.l.first_name ? cur.l.first_name.charAt(0).toUpperCase() + cur.l.first_name.slice(1).toLowerCase() : 'there')
    .replace(/\{rep\}/g, team.name(team.me))
    .replace(/\{need\}/g, (product && !/^(inquiry|sign)$/i.test(product) ? product : 'your sign project').toLowerCase())
  const missing = (brief?.qa || []).filter(x => !x.a).map(x => x.q).slice(0, 4)

  const kbd: React.CSSProperties = { display: 'inline-block', minWidth: 18, padding: '1px 5px', borderRadius: 4, border: '1px solid var(--border-strong, var(--border))', background: 'var(--surface-2)', fontSize: 11, fontWeight: 700, textAlign: 'center', color: 'var(--text)' }
  const big = (bg: string): React.CSSProperties => ({ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '12px 18px', borderRadius: 10, border: 'none', background: bg, color: '#fff', fontWeight: 700, fontSize: 14, cursor: 'pointer', textDecoration: 'none' })
  const ghost: React.CSSProperties = { display: 'inline-flex', alignItems: 'center', gap: 6, padding: '10px 14px', borderRadius: 10, border: '1px solid var(--border)', background: 'var(--surface-2)', color: 'var(--text)', fontWeight: 600, fontSize: 13, cursor: 'pointer', textDecoration: 'none' }

  return createPortal(
    <div style={{ position: 'fixed', inset: 0, zIndex: 1000, background: 'var(--bg)', display: 'flex', flexDirection: 'column' }}>
      {/* Top bar: progress, goal ring, exit */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '14px 28px', borderBottom: '1px solid var(--border)' }}>
        <b style={{ fontFamily: 'Bricolage Grotesque, sans-serif', fontSize: 16 }}>Focus mode</b>
        <span style={{ fontSize: 13, color: 'var(--text-secondary)', fontVariantNumeric: 'tabular-nums' }}>
          {finished ? `${queue.length} of ${queue.length}` : `${i + 1} of ${queue.length}`} · {Object.keys(done).length} done
        </span>
        <div style={{ flex: 1, height: 4, background: 'var(--surface-2)', borderRadius: 2, overflow: 'hidden', maxWidth: 360 }}>
          <div style={{ width: `${queue.length ? (Math.min(i, queue.length) / queue.length) * 100 : 0}%`, height: '100%', background: 'var(--primary)', transition: 'width .3s ease' }} />
        </div>
        <span title={`Calls, emails and texts you logged today. Goal: ${DAILY_GOAL}.`} style={{ display: 'inline-flex', alignItems: 'center', gap: 8, marginLeft: 'auto', fontSize: 13, color: 'var(--text-secondary)' }}>
          <svg width="40" height="40" viewBox="0 0 40 40" aria-hidden>
            <circle cx="20" cy="20" r="17" fill="none" stroke="var(--surface-2)" strokeWidth="4" />
            <circle cx="20" cy="20" r="17" fill="none" stroke={pct >= 1 ? '#34D399' : 'var(--primary)'} strokeWidth="4" strokeLinecap="round"
              strokeDasharray={`${ring * pct} ${ring}`} transform="rotate(-90 20 20)" style={{ transition: 'stroke-dasharray .4s ease' }} />
          </svg>
          <span><b style={{ color: 'var(--text)', fontVariantNumeric: 'tabular-nums' }}>{made} of {DAILY_GOAL}</b> touches today{pct >= 1 ? ' 🎉' : ''}</span>
        </span>
        <button onClick={onClose} title="Exit (Esc)" style={{ ...ghost, padding: 8 }}><X size={16} /></button>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', display: 'flex', justifyContent: 'center', padding: '28px 28px 40px' }}>
        {finished || !cur ? (
          <div style={{ textAlign: 'center', marginTop: '12vh' }}>
            <div style={{ fontSize: 44 }}>✓</div>
            <h2 style={{ fontFamily: 'Bricolage Grotesque, sans-serif', fontSize: 26, fontWeight: 700, margin: '8px 0' }}>List done</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>{Object.keys(done).length} leads worked · {made} touches logged today.</p>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'center', marginTop: 18 }}>
              <button onClick={back} style={ghost}>Go back</button>
              <button onClick={onClose} style={big('var(--primary)')}>Back to Today</button>
            </div>
          </div>
        ) : (
          <div style={{ width: '100%', maxWidth: 820 }}>
            {/* Who */}
            <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', marginBottom: 6 }}>
              <ChannelPill lead={cur.l} />
              <SizePills lead={cur.l} team={team} routing={routing} />
              {done[cur.l.id] && <span style={{ fontSize: 12, color: '#34D399', fontWeight: 600 }}>✓ {done[cur.l.id]}</span>}
            </div>
            <h2 style={{ fontFamily: 'Bricolage Grotesque, sans-serif', fontSize: 32, fontWeight: 700, lineHeight: 1.15 }}>{fullName(cur.l)}</h2>
            <div style={{ fontSize: 15, color: 'var(--text-secondary)', marginTop: 4 }}>
              {[cur.l.title, cur.l.company].filter(Boolean).join(' · ') || 'No company'}
            </div>
            <div style={{ display: 'flex', gap: 18, flexWrap: 'wrap', fontSize: 15, marginTop: 10, fontVariantNumeric: 'tabular-nums' }}>
              <span>{cur.l.phone || <span style={{ color: 'var(--text-muted)' }}>No phone</span>}</span>
              <span style={{ color: 'var(--text-secondary)' }}>{cur.l.email || 'No email'}</span>
            </div>

            {/* What to do */}
            <div style={{ marginTop: 22, padding: '16px 18px', borderRadius: 12, background: 'var(--surface)', border: '1px solid var(--border)', borderLeft: '3px solid var(--primary)' }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                {cur.f.step ? `Step ${cur.f.stepIndex + 1} of ${cur.f.cadence.steps.length} · ${cur.f.cadence.name}` : 'Follow-up'}
              </div>
              <div style={{ fontSize: 18, fontWeight: 700, marginTop: 4 }}>{cur.f.label}</div>
              {script && <p style={{ fontSize: 14, lineHeight: 1.6, color: 'var(--text-secondary)', marginTop: 6 }}>{script}</p>}
            </div>

            {/* What we know */}
            {(product || request || brief?.summary || missing.length > 0) && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 14, marginTop: 14 }}>
                <div style={{ padding: '14px 16px', borderRadius: 12, background: 'var(--surface)', border: '1px solid var(--border)' }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 6 }}>What they want</div>
                  {(product || request) ? <p style={{ fontSize: 14, lineHeight: 1.55 }}>{product && <b>{product}{request ? ': ' : ''}</b>}{request}</p> : <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>No request on file (website visitor).</p>}
                  {brief?.summary && <p style={{ fontSize: 13, lineHeight: 1.55, color: 'var(--text-secondary)', marginTop: 6 }}>{brief.summary}</p>}
                </div>
                {missing.length > 0 && (
                  <div style={{ padding: '14px 16px', borderRadius: 12, background: 'var(--surface)', border: '1px solid var(--border)' }}>
                    <div style={{ fontSize: 11, fontWeight: 700, color: '#F59E0B', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 6 }}>Ask on the call</div>
                    {missing.map((q, n) => <div key={n} style={{ fontSize: 13, lineHeight: 1.5, marginBottom: 4 }}>• {q}</div>)}
                  </div>
                )}
              </div>
            )}

            {/* Actions */}
            {!team.viewOnly && (
              <div style={{ marginTop: 22 }}>
                {calling ? (
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', padding: '12px 14px', borderRadius: 12, background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.3)' }}>
                    <b style={{ fontSize: 14, color: '#34D399', marginRight: 6 }}>How did the call go?</b>
                    {CALL_OUTCOMES.map((o, n) => (
                      <button key={o} onClick={() => log('call', o)} style={ghost}><span style={kbd}>{n + 1}</span> {o}</button>
                    ))}
                    <button onClick={() => setCalling(false)} style={{ ...ghost, background: 'transparent' }}>Didn&apos;t call</button>
                  </div>
                ) : (
                  <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
                    <button onClick={call} disabled={!cur.l.phone} style={{ ...big('#10B981'), opacity: cur.l.phone ? 1 : 0.4 }}><Phone size={16} /> Call <span style={{ ...kbd, background: 'rgba(255,255,255,0.15)', color: '#fff', borderColor: 'transparent' }}>C</span></button>
                    <button onClick={() => log('email', 'Sent')} style={ghost}><span style={kbd}>E</span> Email sent</button>
                    <button onClick={() => log('sms', 'Sent')} style={ghost}><span style={kbd}>S</span> Text sent</button>
                    <button onClick={later} style={ghost}><span style={kbd}>L</span> Tomorrow</button>
                    <a href={`/leads/${cur.l.id}`} target="_blank" rel="noreferrer" style={ghost}><ExternalLink size={13} /> Open lead to email or text <span style={kbd}>O</span></a>
                  </div>
                )}
              </div>
            )}
            <div style={{ display: 'flex', gap: 10, marginTop: 18 }}>
              <button onClick={back} disabled={i === 0} style={{ ...ghost, opacity: i === 0 ? 0.4 : 1 }}>← Back</button>
              <button onClick={next} style={ghost}>Skip →</button>
            </div>
          </div>
        )}
      </div>

      {/* Shortcut legend */}
      <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', justifyContent: 'center', padding: '10px 20px', borderTop: '1px solid var(--border)', fontSize: 12, color: 'var(--text-muted)' }}>
        {KEYS.map(([k, t]) => <span key={k}><span style={kbd}>{k}</span> {t}</span>)}
      </div>

      {flash && (
        <div style={{ position: 'fixed', bottom: 56, left: '50%', transform: 'translateX(-50%)', padding: '8px 16px', borderRadius: 999, background: 'var(--surface)', border: '1px solid var(--border)', fontSize: 13, fontWeight: 600, boxShadow: '0 8px 24px rgba(0,0,0,0.35)' }}>{flash}</div>
      )}
    </div>,
    document.body,
  )
}
