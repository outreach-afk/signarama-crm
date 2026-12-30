import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { listSuppressed, suppress } from '@/lib/suppression'

async function editor() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return false
  const { data } = await supabase.from('profiles').select('role').eq('id', user.id).maybeSingle()
  return ['owner', 'manager', 'bdr'].includes((data as { role?: string } | null)?.role || '')
}

export async function GET() {
  if (!(await editor())) return NextResponse.json({ error: 'Editors only' }, { status: 403 })
  return NextResponse.json({ list: await listSuppressed() })
}

export async function POST(req: NextRequest) {
  if (!(await editor())) return NextResponse.json({ error: 'Editors only' }, { status: 403 })
  const { email } = await req.json().catch(() => ({}))
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || '').trim())) return NextResponse.json({ error: 'Enter a valid email address.' }, { status: 400 })
  try { return NextResponse.json({ ok: true, ...(await suppress(String(email), 'added by hand in the CRM')) }) }
  catch (e) { return NextResponse.json({ error: (e as Error).message }, { status: 500 }) }
}
