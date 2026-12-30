// Gmail send used by the Email button and by automations. Plain text + HTML, both with the signature.
import { encodeHeader, gmailError } from '@/lib/messaging'
import { accessToken } from '@/lib/gmail'
import { POSTAL_ADDRESS, isSuppressed, unsubscribeUrl } from '@/lib/suppression'
import { DEFAULT_SIGNATURE, SIGNATURE_KEY, bodyHtml, signatureText, type Signature } from '@/lib/signature'

export async function getGmailToken() {
  const r = await accessToken()
  if (!r.ok || !r.token) throw new Error(gmailError(r.status, r.text))
  return r.token
}

/** multipart/alternative: plain text + HTML, both ending with the signature. */
export function makeRaw(to: string, from: string, subject: string, body: string, sig: Signature, unsubscribe: string) {
  const boundary = `sig_${Date.now().toString(36)}`
  const withSig = sig.enabled && sig.html.trim()
  // CAN-SPAM: every email carries the postal address, says it is marketing, and has a working opt-out.
  const text = `${withSig ? `${body.trim()}\n\n--\n${signatureText(sig.html)}` : body.trim()}\n\n${POSTAL_ADDRESS}\nThis is a marketing email from Signarama Corona. Unsubscribe: ${unsubscribe}`
  const footer = `<p style="margin:18px 0 0;padding-top:10px;border-top:1px solid #dddddd;font-family:Arial,sans-serif;font-size:12px;line-height:1.6;color:#555555">${POSTAL_ADDRESS}<br>This is a marketing email from Signarama Corona. <a href="${unsubscribe.replace(/&/g, '&amp;')}" style="color:#1a56db;text-decoration:underline">Unsubscribe</a></p>`
  const html = `<div style="font-family:Arial,sans-serif;font-size:14px;color:#222222">${bodyHtml(body)}${withSig ? `<br>${sig.html}` : ''}${footer}</div>`
  const b64 = (s: string) => Buffer.from(s, 'utf8').toString('base64').replace(/.{76}/g, '$&\r\n')
  const msg = [
    `From: ${encodeHeader('Signarama Corona')} <${from}>`,
    `To: ${to}`,
    `Subject: ${encodeHeader(subject)}`,
    `List-Unsubscribe: <${unsubscribe}>, <mailto:${from}?subject=unsubscribe>`,
    'List-Unsubscribe-Post: List-Unsubscribe=One-Click',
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

export class DoNotEmailError extends Error {}

/** Send one email from GMAIL_FROM. Refuses anyone on the do-not-email list, whoever asks. Throws with a readable reason on failure. */
export async function sendGmail(token: string, sig: Signature, to: string, subject: string, body: string) {
  if (await isSuppressed(to)) throw new DoNotEmailError(`${to} asked not to be emailed. Nothing was sent.`)
  const unsubscribe = await unsubscribeUrl(to)
  const r = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ raw: makeRaw(to, process.env.GMAIL_FROM!, subject, body, sig, unsubscribe) }),
  })
  if (!r.ok) throw new Error(gmailError(r.status, await r.text()))
}
