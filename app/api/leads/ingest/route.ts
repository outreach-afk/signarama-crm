import { NextRequest, NextResponse } from 'next/server'
import { processQuoted } from '@/lib/quoteAutomation'
import { dailyCheck } from '@/lib/pipelineCheck'
import { processPixelEmails } from '@/lib/pixelAutomation'
import { processInbox } from '@/lib/inbox'
import { isSuppressed, leadsForEmail, listSuppressed, suppress } from '@/lib/suppression'
import { processArrivals, refreshIntake, loadSettings, sendPendingWelcomes } from '@/lib/intake'
import { adminDb, dedupeWarm, ingestRevscale, normalizeRevscale, reconcileApollo, revscaleStatus, syncApollo } from '@/lib/sync'

export const maxDuration = 60

// Push endpoint for Revscale leads. Revscale has no server API we can call with a key,
// so the scheduled Claude task reads leads through the Revscale connector and POSTs them here.
// Auth: `x-ingest-secret` header (this route is exempt from the login middleware).
//
// Body: { leads: [...], channel?: 'web_pixel'|'inquiry'|'linkedin_outbound'|'lead_finder', action?: 'normalize' }
//   Each lead: { id, firstName, lastName, email, phone, company, title, program, status,
//                statusBadges, replied, sentiment, createdAt, inquiry }
//   `program` ("Web Pixel" / "Outbound LinkedIn") decides the channel when `channel` is not given.
export async function POST(req: NextRequest) {
  const secret = req.headers.get('x-ingest-secret')
  if (!secret || secret !== process.env.INGEST_SECRET) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let body: any
  try { body = await req.json() } catch { return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 }) }

  const db = adminDb()
  try {
    if (body.action === 'normalize') {
      const normalized = await normalizeRevscale(db)
      const apollo = normalized.remaining ? null : await reconcileApollo(db)
      return NextResponse.json({ normalized, apollo })
    }
    if (body.action === 'apollo') {
      const r = await syncApollo(db, { startPage: Number(body.page) || 1 })
      return NextResponse.json(r.ok && r.complete ? { ...r, attribution: await reconcileApollo(db) } : r)
    }
    if (body.action === 'reconcile') {
      return NextResponse.json(await reconcileApollo(db))
    }
    if (body.action === 'dedupe') {
      return NextResponse.json(await dedupeWarm(db, body.dryRun !== false))
    }
    if (body.action === 'status') {
      return NextResponse.json(await revscaleStatus(db))
    }

    if (body.action === 'quoted') {
      return NextResponse.json(await processQuoted(db))
    }
    // Daily pipeline check. Returns { check: null } when it already ran today (pass force: true to re-run).
    if (body.action === 'inbox') {
      return NextResponse.json({ inbox: await processInbox(db, { rescanDays: Number(body.rescanDays) || undefined, pageToken: body.pageToken }) })
    }
    // Add addresses to the do-not-email list by hand, and copy over leads tagged before the list existed.
    if (body.action === 'suppress') {
      const results = []
      for (const e of (body.emails || []).slice(0, 50)) results.push(await suppress(String(e), String(body.reason || 'added by hand'), { db }))
      if (body.fromTags) {
        const { data } = await db.from('leads').select('email').contains('tags', ['do_not_email']).not('email', 'is', null).limit(500)
        for (const l of data || []) results.push(await suppress(l.email, 'asked to stop (tagged earlier)', { db }))
      }
      return NextResponse.json({ results, total: (await listSuppressed(db)).length })
    }
    // Everything the CRM holds about one address (read-only).
    if (body.action === 'lookup') {
      const leads = await leadsForEmail(db, String(body.email || ''), 'id, email, stage, source, source_subtype, tags, created_at, updated_at, revscale_id')
      const { data: acts } = await db.from('activities').select('lead_id, type, outcome, body, created_at').ilike('body', `%${String(body.email || '').replace(/[%_\\]/g, '')}%`).order('created_at').limit(30)
      return NextResponse.json({ blocked: await isSuppressed(String(body.email || ''), db), leads, acts })
    }
    if (body.action === 'pixel') {
      return NextResponse.json({ pixel: await processPixelEmails(db, Date.now(), body.dry === true) })
    }
    if (body.action === 'check') {
      return NextResponse.json({ check: await dailyCheck(db, body.force === true) })
    }
    if (body.action === 'welcomes') {
      return NextResponse.json(await sendPendingWelcomes(db))
    }
    // Re-score open warm leads (size, decision maker, brief). No Apollo calls, no texts, no owner changes.
    if (body.action === 'rescore') {
      const settings = await loadSettings(db)
      const { data } = await db.from('leads').select('*').eq('source', 'revscale').in('source_subtype', ['inquiry', 'web_pixel'])
        .not('stage', 'in', '(won,completed,lost,unqualified)').order('created_at', { ascending: false }).range(Number(body.from) || 0, (Number(body.from) || 0) + 39)
      for (const l of data || []) await refreshIntake(db, l, { settings })
      return NextResponse.json({ rescored: data?.length || 0, next: (data?.length || 0) === 40 ? (Number(body.from) || 0) + 40 : null })
    }

    const leads = body.leads
    if (!Array.isArray(leads) || leads.length === 0) {
      return NextResponse.json({ error: 'leads must be a non-empty array' }, { status: 400 })
    }
    const result = await ingestRevscale(db, leads, body.channel ?? body.source_subtype ?? null)
    const apollo = body.reconcile === false ? null : await reconcileApollo(db)
    const intake = await processArrivals(db, result.fresh, result.intakes)
    const quoted = await processQuoted(db).catch(e => ({ error: String(e) }))
    // Inbox first, so a lead who just replied never gets the next automatic email.
    const inbox = await processInbox(db).catch(e => ({ error: String(e), newReplies: [] }))
    // No automatic email leaves unless every reply was read first: an unread opt-out must never be followed by another email.
    const inboxClear = !inbox.error && !('remaining' in inbox && inbox.remaining > 0)
    const pixel = inboxClear ? await processPixelEmails(db).catch(e => ({ error: String(e) })) : { held: 'inbox not fully read' }
    const check = await dailyCheck(db).catch(e => ({ error: String(e) }))
    const { intakes, ...rest } = result
    return NextResponse.json({ imported: result.inserted + result.updated, ...rest, intakesReceived: intakes.size, intake, quoted, inbox, pixel, apollo, check })
  } catch (e) {
    return NextResponse.json({ error: 'Ingest failed', detail: e instanceof Error ? e.message : String(e) }, { status: 500 })
  }
}
