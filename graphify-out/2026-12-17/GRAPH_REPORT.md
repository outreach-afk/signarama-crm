# Graph Report - signarama-crm  (2026-12-17)

## Corpus Check
- 100 files · ~66,894 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 3 file(s) not represented in the graph (top: (none) 2, .ico 1)

## Summary
- 752 nodes · 1930 edges · 54 communities (41 shown, 13 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 4 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `a9d13d55`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- SettingsClient.tsx
- LeadDetailClient.tsx
- intake.ts
- DashboardClient.tsx
- cadence.ts
- FlowClient.tsx
- PipelineClient.tsx
- ReportsClient.tsx
- gmail.ts
- compilerOptions
- dependencies
- devDependencies
- package.json
- createClient
- scripts
- Props
- tailwindcss
- README.md
- AGENTS.md
- next
- quoteAutomation.ts
- TodayClient.tsx
- cadence.ts
- LeadBits.tsx
- createClient
- sync.ts
- database.ts
- vercel.json
- FocusMode
- templates.ts
- sendEmail.ts
- adminDb
- CLAUDE.md
- eslint.config.mjs
- ResultsClient.tsx
- sequences/route.ts
- client.ts
- @radix-ui/react-tabs@^1.2.1
- date-fns@^4.4.0
- @hookform/resolvers@^7.0.1
- @radix-ui/react-dropdown-menu@^2.2.1
- LeadsClient.tsx
- sonner@^2.0.8
- zod@^4.6.7
- ReportsClient
- ResultsClient
- leads.ts
- pixelAutomation.ts
- LeadsClient
- SequenceReport.tsx
- PendingClient.tsx
- @radix-ui/react-dialog@^1.3.1
- tailwind-merge@^3.7.0
- @tanstack/react-query-devtools@^5.105.2

## God Nodes (most connected - your core abstractions)
1. `createClient()` - 49 edges
2. `next` - 41 edges
3. `react` - 39 edges
4. `LeadDetailClient()` - 35 edges
5. `useTeam()` - 34 edges
6. `adminDb()` - 32 edges
7. `fullName()` - 30 edges
8. `TodayClient()` - 29 edges
9. `LeadsClient()` - 22 edges
10. `useLeads()` - 22 edges

## Surprising Connections (you probably didn't know these)
- `save()` --calls--> `createClient()`  [EXTRACTED]
  app/(dashboard)/settings/SettingsClient.tsx → lib/supabase/client.ts
- `signOut()` --calls--> `createClient()`  [EXTRACTED]
  app/(auth)/pending/PendingClient.tsx → lib/supabase/client.ts
- `handleRegister()` --calls--> `createClient()`  [EXTRACTED]
  app/(auth)/register/RegisterClient.tsx → lib/supabase/client.ts
- `handleLogout()` --calls--> `createClient()`  [EXTRACTED]
  components/DashboardNav.tsx → lib/supabase/client.ts
- `SettingsClient()` --calls--> `useTeam()`  [EXTRACTED]
  app/(dashboard)/settings/SettingsClient.tsx → components/LeadBits.tsx

## Import Cycles
- None detected.

## Communities (54 total, 13 thin omitted)

### Community 0 - "SettingsClient.tsx"
Cohesion: 0.12
Nodes (14): instant, SettingsPage(), ApolloOpts, CalendarFeed(), Connections(), Diag, ROLE_LABEL, RoutingForm() (+6 more)

### Community 1 - "LeadDetailClient.tsx"
Cohesion: 0.12
Nodes (21): ACTIVITY_ICONS, fullName(), LeadDetailClient(), logTouch(), saveLead(), timeSince(), instant, LeadDetailPage() (+13 more)

### Community 2 - "intake.ts"
Cohesion: 0.09
Nodes (32): maxDuration, POST(), Any, describe(), enrichLead(), EnrichResult, FREE_MAIL, brief() (+24 more)

### Community 3 - "DashboardClient.tsx"
Cohesion: 0.16
Nodes (18): DashboardClient(), runSync(), daysAgo(), fmt(), fullName(), PipelineFunnel(), SourceBadge(), SourcePanel() (+10 more)

### Community 4 - "cadence.ts"
Cohesion: 0.12
Nodes (26): Any, context(), maxDuration, nextAsk(), POST(), template(), GET(), maxDuration (+18 more)

### Community 5 - "FlowClient.tsx"
Cohesion: 0.13
Nodes (16): apolloIndex(), FlowClient(), money(), norm(), num(), OKey, outcomeOf(), OUTCOMES (+8 more)

### Community 6 - "PipelineClient.tsx"
Cohesion: 0.06
Nodes (45): Page(), CLOSE, LABEL, money(), OPEN, PipelineClient(), card(), drop() (+37 more)

### Community 7 - "ReportsClient.tsx"
Cohesion: 0.15
Nodes (14): CalendarClient(), CH_COLOR, key(), CalendarPage(), card, ChannelPill(), DUE_COLOR, h1 (+6 more)

### Community 8 - "gmail.ts"
Cohesion: 0.14
Nodes (18): anthropic(), GET(), gmail(), mask(), maxDuration, ringcentral(), GET(), GET() (+10 more)

### Community 9 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 10 - "dependencies"
Cohesion: 0.12
Nodes (17): dependencies, clsx@^2.1.1, lucide-react@^1.66.0, next@16.4.4, @radix-ui/react-popover@^1.3.1, @radix-ui/react-select@^2.4.1, @radix-ui/react-separator@^1.2.0, @radix-ui/react-tooltip@^1.4.1 (+9 more)

### Community 11 - "devDependencies"
Cohesion: 0.18
Nodes (11): devDependencies, @tailwindcss/turbopack@^4, @types/node@^20, @types/react@^19, @types/react-dom@^19, typescript@^5, @tailwindcss/turbopack, @types/node (+3 more)

### Community 12 - "package.json"
Cohesion: 0.17
Nodes (11): class-variance-authority@^0.7.1, @radix-ui/react-avatar@^1.3.1, react-dom@19.3.0, react-hook-form@^7.91.0, name, private, version, class-variance-authority (+3 more)

### Community 13 - "createClient"
Cohesion: 0.08
Nodes (28): DashboardLayout(), CommandPalette(), Opener(), PAGES, Palette(), go(), onKey(), Counts (+20 more)

### Community 14 - "scripts"
Cohesion: 0.40
Nodes (5): scripts, build, dev, lint, start

### Community 16 - "tailwindcss"
Cohesion: 0.50
Nodes (3): tailwindcss@^4, tailwindcss, config

### Community 17 - "README.md"
Cohesion: 0.50
Nodes (3): Deploy on Vercel, Getting Started, Learn More

### Community 19 - "next"
Cohesion: 0.16
Nodes (12): POST(), GET(), GET(), GET(), POST(), ROLES, encodeHeader(), apolloOptions() (+4 more)

### Community 20 - "quoteAutomation.ts"
Cohesion: 0.18
Nodes (18): POST(), RFC-2047, inBusinessHours(), ringcentralError(), sendSms(), toE164(), apolloContactId(), apolloHeaders() (+10 more)

### Community 21 - "TodayClient.tsx"
Cohesion: 0.13
Nodes (24): Page(), boost(), btn(), doneToday(), FocusKey(), ICON, inquiryText(), isToday() (+16 more)

### Community 22 - "cadence.ts"
Cohesion: 0.19
Nodes (10): PlaybookPage(), COLOR, ICON, PlaybookClient(), RULES, useLeads(), patch(), useTeam() (+2 more)

### Community 23 - "LeadBits.tsx"
Cohesion: 0.15
Nodes (19): DM_COLOR, NEEDS_VALUE, pending, STAGE_COLOR, STAGES, TouchType, budgetFrom(), DEFAULT_ROUTING (+11 more)

### Community 24 - "createClient"
Cohesion: 0.16
Nodes (14): LoginClient(), handleLogin(), instant, LoginPage(), PixelAutomationForm(), save(), QuoteAutomationForm(), save() (+6 more)

### Community 25 - "sync.ts"
Cohesion: 0.19
Nodes (19): GET(), channelFor(), mergeRevscaleTags(), objectIdDate(), slug(), calendarToken(), chunk(), clean() (+11 more)

### Community 26 - "database.ts"
Cohesion: 0.22
Nodes (8): Activity, ActivityInsert, ActivityType, AiDraft, LeadInsert, Source, Stage, User

### Community 28 - "FocusMode"
Cohesion: 0.42
Nodes (7): FocusMode(), back(), call(), later(), log(), onKey(), show()

### Community 29 - "templates.ts"
Cohesion: 0.22
Nodes (8): DEFAULT, Fill, INQUIRY, Msg, NURTURE, QUOTED, TEMPLATES, WEB_PIXEL

### Community 30 - "sendEmail.ts"
Cohesion: 0.24
Nodes (14): POST(), gmailError(), processPixelEmails(), getGmailToken(), loadSignature(), makeRaw(), sendGmail(), bodyHtml() (+6 more)

### Community 31 - "adminDb"
Cohesion: 0.31
Nodes (12): GET(), maxDuration, maxDuration, POST(), GET(), maxDuration, POST(), dailyCheck() (+4 more)

### Community 33 - "eslint.config.mjs"
Cohesion: 0.33
Nodes (5): eslintConfig, eslint@^9, eslint-config-next@16.4.4, eslint, eslint-config-next

### Community 34 - "ResultsClient.tsx"
Cohesion: 0.22
Nodes (12): Period, PERIODS, Act, apolloIndex(), CREDIT, Credit, creditFor(), CreditKey (+4 more)

### Community 35 - "sequences/route.ts"
Cohesion: 0.28
Nodes (11): GET(), maxDuration, clean(), Db, H(), listSequences(), norm(), Row (+3 more)

### Community 36 - "client.ts"
Cohesion: 0.18
Nodes (7): instant, RegisterPage(), RegisterClient(), handleRegister(), config, @supabase/ssr@^0.12.7, @supabase/ssr

### Community 41 - "LeadsClient.tsx"
Cohesion: 0.17
Nodes (10): EMPTY_FORM, OPEN_STAGES, OPTION_LABEL, STAGE_COLOR, STAGES, Tab, TONE_COLOR, View (+2 more)

### Community 44 - "ReportsClient"
Cohesion: 0.24
Nodes (8): isApolloLinked(), Page(), ReportsClient(), build(), idx(), weekStart(), apolloMatch(), inquiryAt()

### Community 45 - "ResultsClient"
Cohesion: 0.20
Nodes (5): Page(), money(), ResultsClient(), exportCsv(), useActs()

### Community 46 - "leads.ts"
Cohesion: 0.18
Nodes (10): Channel, CLOSED_STAGES, HIDDEN_PREFIXES, isOpenStage(), LeadLike, MACHINE_PREFIXES, MACHINE_TAGS, TAG_APOLLO (+2 more)

### Community 47 - "pixelAutomation.ts"
Cohesion: 0.25
Nodes (8): Db, loadPixel(), pixelEmail(), Row, DEFAULT_PIXEL, PIXEL_KEY, PixelAutomation, stepTemplate()

### Community 48 - "LeadsClient"
Cohesion: 0.28
Nodes (7): LeadsClient(), go(), saveLead(), Pill(), instant, LeadsPage(), revscaleSignals()

### Community 49 - "SequenceReport.tsx"
Cohesion: 0.47
Nodes (4): money(), pct(), Resp, SequenceReport()

### Community 50 - "PendingClient.tsx"
Cohesion: 0.60
Nodes (3): Page(), PendingClient(), signOut()

## Knowledge Gaps
- **1 isolated node(s):** `RFC-2047`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 228 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **13 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `LeadDetailClient.tsx`, `intake.ts`, `DashboardClient.tsx`, `cadence.ts`, `PipelineClient.tsx`, `ReportsClient.tsx`, `gmail.ts`, `dependencies`, `package.json`, `createClient`, `quoteAutomation.ts`, `TodayClient.tsx`, `cadence.ts`, `createClient`, `sync.ts`, `sendEmail.ts`, `adminDb`, `ResultsClient.tsx`, `sequences/route.ts`, `client.ts`, `LeadsClient.tsx`, `SequenceReport.tsx`, `PendingClient.tsx`?**
  _High betweenness centrality (0.188) - this node is a cross-community bridge._
- **What connects `RFC-2047` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `SettingsClient.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.11857707509881422 - nodes in this community are weakly interconnected._
- **Why does `react` connect `createClient` to `SettingsClient.tsx`, `LeadDetailClient.tsx`, `DashboardClient.tsx`, `FlowClient.tsx`, `PipelineClient.tsx`, `ReportsClient.tsx`, `dependencies`, `package.json`, `TodayClient.tsx`, `cadence.ts`, `LeadBits.tsx`, `createClient`, `ResultsClient.tsx`, `client.ts`, `LeadsClient.tsx`, `ReportsClient`, `ResultsClient`, `LeadsClient`, `SequenceReport.tsx`, `PendingClient.tsx`?**
  _High betweenness centrality (0.092) - this node is a cross-community bridge._
- **Should `LeadDetailClient.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.11827956989247312 - nodes in this community are weakly interconnected._
- **Why does `createClient()` connect `createClient` to `SettingsClient.tsx`, `LeadDetailClient.tsx`, `ResultsClient.tsx`, `DashboardClient.tsx`, `client.ts`, `FlowClient.tsx`, `PipelineClient.tsx`, `ReportsClient.tsx`, `LeadsClient.tsx`, `ResultsClient`, `createClient`, `LeadsClient`, `PendingClient.tsx`, `TodayClient.tsx`, `cadence.ts`, `LeadBits.tsx`, `FocusMode`?**
  _High betweenness centrality (0.068) - this node is a cross-community bridge._
- **Should `intake.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.08677098150782361 - nodes in this community are weakly interconnected._