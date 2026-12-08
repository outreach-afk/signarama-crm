import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { apolloOptions } from '@/lib/quoteAutomation'

// Settings picker: Apollo sequences and sending mailboxes. Editors only.
export async function GET() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Not signed in' }, { status: 401 })
  const { data: me } = await supabase.from('profiles').select('role').eq('id', user.id).maybeSingle()
  const role = (me as { role?: string } | null)?.role
  if (!role || !['owner', 'manager', 'bdr'].includes(role)) return NextResponse.json({ error: 'Editors only' }, { status: 403 })
  return NextResponse.json(await apolloOptions())
}
