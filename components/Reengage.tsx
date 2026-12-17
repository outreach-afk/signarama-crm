'use client'

// One-time re-engagement email for warm leads that were never contacted (Today → Backlog).
// Sends one at a time through /api/email/send (outreach@ Gmail + signature), which logs the email,
// so each lead leaves the backlog and enters the monthly check-in. No AI cost.

import { useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useQueryClient } from '@tanstack/react-query'
import { X } from 'lucide-react'
import type { Lead } from '@/types/database'
import { fullName } from '@/lib/leads'

const VALID = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const GAP_MS = 4000 // about 15 a minute, gentle on Gmail and on spam filters

const first = (l: Lead) => (l.first_name ? l.first_name.charAt(0).toUpperCase() + l.first_name.slice(1).toLowerCase() : 'there')
function product(l: Lead) {
  const req = (l.notes || '').startsWith('Inquiry: ') ? l.notes!.slice(9) : ''
  const p = req.match(/^\[([^\]]{2,60})\]/)?.[1] || l.project_type || ''
  return p && !/^(inquiry|sign|other)$/i.test(p) ? p.toLowerCase() : null
}

export function reengageMessage(l: Lead) {
  if (l.source_subtype === 'inquiry') {
    const need = product(l)
    return {
      subject: 'Your sign request',
      body: `Hi ${first(l)},

Following up on the request you sent Signarama Corona${need ? ` (“${need}”)` : ''}. Is the project still on?

If it is, reply with the size you have in mind and when you need it by, and I'll get you a price within one business day. If you've already taken care of it, no problem at all, just let me know and I'll close the request.

Thanks,`,
    }
  }
  return {
    subject: l.company ? `Signs for ${l.company}?` : 'Quick question',
    body: `Hi ${first(l)},

I'm with Signarama Corona, the local sign shop here in Corona. We make storefront and building signs, vehicle wraps, banners and trade-show displays for businesses around the Inland Empire.

Is there a sign project coming up that I could price for you? If now isn't the right time, just reply "not now" and I won't follow up.

Thanks,`,
  }
}

export default function Reengage({ leads, onClose }: { leads: Lead[]; onClose: () => void }) {
  const qc = useQueryClient()
  // Frozen when the window opens: sent leads leave the backlog while sending, and the count must not shrink.
  const [list] = useState(() => leads.filter(l => l.email && VALID.test(l.email.trim()) && !(l.tags || []).some(t => ['email_replied', 'do_not_email', 'email_bad'].includes(t))))
  const inq = list.filter(l => l.source_subtype === 'inquiry')
  const pix = list.filter(l => l.source_subtype !== 'inquiry')
  const [state, setState] = useState<'preview' | 'sending' | 'done'>('preview')
  const [sent, setSent] = useState(0)
  const [failed, setFailed] = useState<string[]>([])
  const [confirm, setConfirm] = useState(false)
  const stop = useRef(false)

  async function run() {
    setState('sending'); stop.current = false
    for (const l of list) {
      if (stop.current) break
      const m = reengageMessage(l)
      try {
        const r = await fetch('/api/email/send', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ leadId: l.id, to: l.email!.trim(), subject: m.subject, body: m.body }) })
        const j = await r.json().catch(() => ({}))
        if (r.ok && j.ok) setSent(n => n + 1)
        else {
          setFailed(f => [...f, `${fullName(l)}: ${j.error || r.status}`])
          if (r.status === 502 || r.status === 500) { stop.current = true; break } // Gmail problem: stop, don't hammer it
        }
      } catch (e) { setFailed(f => [...f, `${fullName(l)}: ${String(e)}`]) }
      await new Promise(res => setTimeout(res, GAP_MS))
    }
    qc.invalidateQueries({ queryKey: ['touches'] }); qc.invalidateQueries({ queryKey: ['leads'] })
    setState('done')
  }

  const sample = (l?: Lead) => l ? reengageMessage(l) : null
  const box: React.CSSProperties = { background: 'var(--surface-2)', border: '1px solid var(--border)', borderRadius: 10, padding: '12px 14px', fontSize: 12.5, lineHeight: 1.6, whiteSpace: 'pre-wrap', color: 'var(--text)' }
  const btn = (primary: boolean): React.CSSProperties => ({ padding: '9px 16px', borderRadius: 8, fontSize: 13, fontWeight: 600, cursor: 'pointer', background: primary ? 'var(--primary)' : 'transparent', color: primary ? '#fff' : 'var(--text-secondary)', border: primary ? 'none' : '1px solid var(--border)' })

  return createPortal(
    <div style={{ position: 'fixed', inset: 0, zIndex: 1100, background: 'rgba(4,6,12,0.62)', backdropFilter: 'blur(5px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }} onClick={() => state !== 'sending' && onClose()}>
      <div onClick={e => e.stopPropagation()} style={{ width: 720, maxWidth: '100%', maxHeight: '90vh', overflowY: 'auto', borderRadius: 16, padding: 24, background: '#141925', border: '1px solid var(--border-strong)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
          <div>
            <div style={{ fontWeight: 700, fontSize: 17 }}>Re-engage the backlog</div>
            <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 3 }}>
              One email to each of {list.length} never-contacted leads with an email address ({inq.length} inquiries, {pix.length} website visitors). {leads.length - list.length} have no email and are skipped.
            </div>
          </div>
          {state !== 'sending' && <button onClick={onClose} className="icon-btn" aria-label="Close"><X size={16} /></button>}
        </div>

        {state === 'preview' && (
          <>
            <p style={{ fontSize: 12.5, color: 'var(--text-secondary)', margin: '14px 0 8px' }}>Sent from outreach@ with your signature, one every 4 seconds (about {Math.ceil(list.length * GAP_MS / 60000)} minutes; keep this tab open). Each email is logged, so the lead moves to the monthly check-in and replies show up in Gmail.</p>
            {inq[0] && <><div style={{ fontSize: 12, fontWeight: 700, margin: '12px 0 6px' }}>Inquiries · example for {fullName(inq[0])}</div><div style={box}><b>Subject: {sample(inq[0])!.subject}</b>{'\n\n'}{sample(inq[0])!.body}</div></>}
            {pix[0] && <><div style={{ fontSize: 12, fontWeight: 700, margin: '12px 0 6px' }}>Website visitors · example for {fullName(pix[0])}</div><div style={box}><b>Subject: {sample(pix[0])!.subject}</b>{'\n\n'}{sample(pix[0])!.body}</div></>}
            <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 8, marginTop: 16, flexWrap: 'wrap' }}>
              {confirm && <span style={{ fontSize: 12.5, color: '#F59E0B' }}>This sends {list.length} real emails. Sure?</span>}
              <button onClick={onClose} style={btn(false)}>Cancel</button>
              {!confirm
                ? <button onClick={() => setConfirm(true)} disabled={!list.length} style={btn(true)}>Send to {list.length}…</button>
                : <button onClick={run} style={{ ...btn(true), background: '#10B981' }}>Yes, send {list.length} emails</button>}
            </div>
          </>
        )}

        {state !== 'preview' && (
          <div style={{ marginTop: 16 }}>
            <div style={{ height: 8, borderRadius: 99, background: 'var(--surface-2)', overflow: 'hidden' }}>
              <div style={{ height: '100%', width: `${list.length ? ((sent + failed.length) / list.length) * 100 : 0}%`, background: '#10B981', transition: 'width .3s' }} />
            </div>
            <div style={{ fontSize: 13, marginTop: 10, fontVariantNumeric: 'tabular-nums' }}>
              {state === 'sending' ? 'Sending… ' : 'Finished. '}<b>{sent}</b> sent{failed.length ? `, ${failed.length} failed` : ''} of {list.length}.
            </div>
            {failed.length > 0 && <div style={{ ...box, marginTop: 10, color: 'var(--danger)', maxHeight: 140, overflowY: 'auto' }}>{failed.join('\n')}</div>}
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 16 }}>
              {state === 'sending' ? <button onClick={() => { stop.current = true }} style={btn(false)}>Stop after this one</button> : <button onClick={onClose} style={btn(true)}>Close</button>}
            </div>
          </div>
        )}
      </div>
    </div>,
    document.body,
  )
}
