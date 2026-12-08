// Client-safe settings for the quote automation (lib/quoteAutomation.ts runs it on the server).

export const QUOTE_KEY = 'quote_automation'
export type QuoteAutomation = {
  smsEnabled: boolean
  smsText: string
  apolloEnabled: boolean
  sequenceId: string | null
  sequenceName: string | null
  mailboxId: string | null
  mailboxEmail: string | null
  startedAt: string | null // leads moved to Quoted before this are left alone
}
export const DEFAULT_QUOTE_SMS =
  "Hi {first}, it's Signarama Corona. Just checking that you received the quote we sent{about}. Any questions or changes? Reply here or call us at (951) 444-7269. Reply STOP to opt out."
export const DEFAULT_QUOTE_AUTOMATION: QuoteAutomation = {
  smsEnabled: false, smsText: DEFAULT_QUOTE_SMS, apolloEnabled: false,
  sequenceId: null, sequenceName: null, mailboxId: null, mailboxEmail: null, startedAt: null,
}

