// Gmail send used by the Email button and by automations. Plain text + HTML, both with the signature.
import { encodeHeader, gmailError } from '@/lib/messaging'
import { accessToken } from '@/lib/gmail'
import { DEFAULT_SIGNATURE, SIGNATURE_KEY, bodyHtml, signatureText, type Signature } from '@/lib/signature'

export async function getGmailToken() {
  const r = await accessToken()
  if (!r.ok || !r.token) throw new Error(gmailError(r.status, r.text))
  return r.token
}

/** multipart/alternative: plain text + HTML, both ending with the signature. */
export function makeRaw(to: string, from: string, subject: string, body: string, sig: Signature) {
  const boundary = `sig_${Date.now().toString(36)}`
  const withSig = sig.enabled && sig.html.trim()
  const text = withSig ? `${body.trim()}\n\n--\n${signatureText(sig.html)}` : body
  const html = `<div style="font-family:Arial,sans-serif;font-size:14px;color:#222222">${bodyHtml(body)}${withSig ? `<br>${sig.html}` : ''}</div>`
  const b64 = (s: string) => Buffer.from(s, 'utf8').toString('base64').replace(/.{76}/g, '$&\r\n')
  const msg = [
    `From: ${encodeHeader('Signarama Corona')} <${from}>`,
    `To: ${to}`,
    `Subject: ${encodeHeader(subject)}`,
    'MIME-Version: 1.0',
    `Content-Type: multipart/alternative; boundary="${boundary}"`,
    '',
    `--${boundary}`,
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: base64',
    '',
    b64(text),
    `--${boundary}`,
    'Content-Type: text/html; charset=UTF-8',
    'Content-Transfer-Encoding: base64',
    '',
    b64(html),
    `--${boundary}--`,
  ].join('\r\n')
  return Buffer.from(msg).toString('base64url')
}


// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function loadSignature(db: any): Promise<Signature> {
  const { data } = await db.from('app_settings').select('value').eq('key', SIGNATURE_KEY).maybeSingle()
  return { ...DEFAULT_SIGNATURE, ...((data as { value?: Partial<Signature> } | null)?.value || {}) } as Signature
}

/** Send one email from GMAIL_FROM. Throws with a readable reason on failure. */
export async function sendGmail(token: string, sig: Signature, to: string, subject: string, body: string) {
  const r = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ raw: makeRaw(to, process.env.GMAIL_FROM!, subject, body, sig) }),
  })
  if (!r.ok) throw new Error(gmailError(r.status, await r.text()))
}
