import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { DoNotEmailError, getGmailToken, loadSignature, sendGmail } from '@/lib/sendEmail'

export async function POST(req: NextRequest) {
  try {
    const { leadId, to, subject, body } = await req.json()

    if (!to || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(to).trim())) return NextResponse.json({ error: 'This lead has no valid email address.' }, { status: 400 })
    if (!body?.trim()) return NextResponse.json({ error: 'Empty message' }, { status: 400 })

    const token = await getGmailToken()
    const supabase = await createClient()
    const sig = await loadSignature(supabase)

    try { await sendGmail(token, sig, to, subject || 'Follow up', body) }
    catch (e) { return NextResponse.json({ error: (e as Error).message }, { status: e instanceof DoNotEmailError ? 409 : 502 }) }

    // Log activity
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await supabase.from('activities').insert([{ lead_id: leadId, type: 'email', outcome: 'Sent', body: `Email to ${to} — "${subject}": ${body.slice(0, 200)}` }] as any)

    return NextResponse.json({ ok: true })
  } catch (e: unknown) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 })
  }
}
