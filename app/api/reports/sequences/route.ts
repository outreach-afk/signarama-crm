import { NextResponse } from 'next/server'
import { adminDb } from '@/lib/sync'
import { createClient } from '@/lib/supabase/server'
import { SEQ_REPORT_KEY, listSequences, sequenceReport, type SeqResult } from '@/lib/sequenceReport'

export const maxDuration = 60

/** GET: cached report. GET ?refresh=<sequenceId>: rebuild one sequence (signed-in users only). */
export async function GET(req: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Sign in' }, { status: 401 })
  const db = adminDb()
  const { data } = await db.from('app_settings').select('value').eq('key', SEQ_REPORT_KEY).maybeSingle()
  const cache = (data?.value || {}) as Record<string, SeqResult>
  const id = new URL(req.url).searchParams.get('refresh')
  try {
    const seqs = await listSequences()
    if (id) {
      const seq = seqs.find(s => s.id === id)
      if (!seq) return NextResponse.json({ error: 'Unknown sequence' }, { status: 404 })
      cache[id] = await sequenceReport(db, seq)
      for (const k of Object.keys(cache)) if (!seqs.some(s => s.id === k)) delete cache[k]
      await db.from('app_settings').upsert({ key: SEQ_REPORT_KEY, value: cache }, { onConflict: 'key' })
    }
    return NextResponse.json({ sequences: seqs.map(s => ({ id: s.id, name: String(s.name).replace(/&amp;/g, '&'), active: !!s.active })), report: cache })
  } catch (e) {
    return NextResponse.json({ error: String(e), report: cache }, { status: 502 })
  }
}
