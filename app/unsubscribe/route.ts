import { NextRequest } from 'next/server'
import { readUnsubscribe, suppress } from '@/lib/suppression'

// Public (no login). GET shows one button and changes nothing, because mail scanners open links.
// POST unsubscribes; Gmail and Outlook's own Unsubscribe button also POST here (RFC 8058).
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const page = (title: string, body: string, status = 200) => new Response(`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${title}</title></head><body style="margin:0;background:#f5f6f8;color:#1a1a1a;font:16px/1.6 Arial,sans-serif"><main style="max-width:460px;margin:12vh auto;padding:32px;background:#fff;border-radius:12px;box-sizing:border-box"><p style="margin:0 0 16px;font-weight:700;color:#c10510">Signarama Corona</p><h1 style="font-size:22px;margin:0 0 12px">${title}</h1>${body}</main></body></html>`, { status, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'referrer-policy': 'no-referrer' } })
const bad = () => page('This link is not valid', '<p>Reply to the email with the word "unsubscribe" and we will remove you.</p>', 400)

export async function GET(req: NextRequest) {
  const p = req.nextUrl.searchParams
  const email = await readUnsubscribe(p.get('e'), p.get('t'))
  if (!email) return bad()
  return page('Unsubscribe', `<p>Stop all marketing emails from Signarama Corona to <b>${esc(email)}</b>?</p><form method="post"><button style="padding:12px 22px;border:0;border-radius:8px;background:#c10510;color:#fff;font:700 16px Arial,sans-serif;cursor:pointer">Unsubscribe</button></form>`)
}

export async function POST(req: NextRequest) {
  const p = req.nextUrl.searchParams
  const email = await readUnsubscribe(p.get('e'), p.get('t'))
  if (!email) return bad()
  await suppress(email, 'clicked Unsubscribe')
  return page('You are unsubscribed', `<p>${esc(email)} has been removed. You will not get any more marketing emails from us.</p>`)
}
