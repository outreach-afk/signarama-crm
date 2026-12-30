# Graph Report - signarama-crm  (2026-12-30)

## Corpus Check
- 104 files · ~70,786 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 3 file(s) not represented in the graph (top: (none) 2, .ico 1)

## Summary
- 800 nodes · 2056 edges · 57 communities (39 shown, 18 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 4 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `aa9bdffc`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- SettingsClient.tsx
- LeadDetailClient
- suppression.ts
- DashboardClient.tsx
- flags.ts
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
- fullName
- next
- TodayClient.tsx
- ResultsClient.tsx
- cadence.ts
- createClient
- sync.ts
- LeadBits.tsx
- vercel.json
- @supabase/supabase-js
- PlaybookClient.tsx
- draft/route.ts
- LeadsClient.tsx
- CLAUDE.md
- LeadsClient
- leads.ts
- feed/route.ts
- @supabase/ssr
- useLeads
- FocusMode
- templates.ts
- assign/route.ts
- RegisterClient.tsx
- PendingClient.tsx
- dropProps
- ReportsClient
- RoutingForm
- Connections
- QuoteAutomationForm
- digestText
- clsx@^2.1.1
- @radix-ui/react-avatar@^1.3.1
- @radix-ui/react-dialog@^1.3.1
- @radix-ui/react-select@^2.4.1
- @radix-ui/react-separator@^1.2.0
- @radix-ui/react-tooltip@^1.4.1
- sonner@^2.0.8
- tailwind-merge@^3.7.0

## God Nodes (most connected - your core abstractions)
1. `createClient()` - 49 edges
2. `next` - 43 edges
3. `react` - 39 edges
4. `LeadDetailClient()` - 36 edges
5. `adminDb()` - 34 edges
6. `useTeam()` - 34 edges
7. `fullName()` - 30 edges
8. `TodayClient()` - 29 edges
9. `LeadsClient()` - 22 edges
10. `useLeads()` - 22 edges

## Surprising Connections (you probably didn't know these)
- `logTouch()` --calls--> `maybeHandoff()`  [EXTRACTED]
  app/(dashboard)/leads/[id]/LeadDetailClient.tsx → components/LeadBits.tsx
- `triggerSync()` --calls--> `runApolloSync()`  [EXTRACTED]
  app/(dashboard)/settings/SettingsClient.tsx → lib/leads.ts
- `save()` --calls--> `createClient()`  [EXTRACTED]
  app/(dashboard)/settings/SettingsClient.tsx → lib/supabase/client.ts
- `save()` --calls--> `createClient()`  [EXTRACTED]
  app/(dashboard)/settings/SettingsClient.tsx → lib/supabase/client.ts
- `handleLogout()` --calls--> `createClient()`  [EXTRACTED]
  components/DashboardNav.tsx → lib/supabase/client.ts

## Import Cycles
- None detected.

## Communities (57 total, 18 thin omitted)

### Community 0 - "SettingsClient.tsx"
Cohesion: 0.13
Nodes (16): instant, SettingsPage(), ApolloOpts, CalendarFeed(), Diag, DoNotEmailForm(), ROLE_LABEL, Section() (+8 more)

### Community 1 - "LeadDetailClient"
Cohesion: 0.14
Nodes (6): fullName(), LeadDetailClient(), logTouch(), timeSince(), instant, LeadDetailPage()

### Community 2 - "suppression.ts"
Cohesion: 0.09
Nodes (38): editor(), GET(), POST(), bad(), esc(), GET(), page(), POST() (+30 more)

### Community 3 - "DashboardClient.tsx"
Cohesion: 0.19
Nodes (15): DashboardClient(), runSync(), daysAgo(), fmt(), fullName(), PipelineFunnel(), SourceBadge(), SourcePanel() (+7 more)

### Community 4 - "flags.ts"
Cohesion: 0.13
Nodes (19): groupTouches(), ago(), CLOSED, firstContactLead(), Flag, FLAG_INFO, FLAG_ORDER, FlagKey (+11 more)

### Community 5 - "FlowClient.tsx"
Cohesion: 0.08
Nodes (31): GET(), maxDuration, apolloIndex(), FlowClient(), money(), norm(), num(), OKey (+23 more)

### Community 6 - "PipelineClient.tsx"
Cohesion: 0.13
Nodes (21): Page(), CLOSE, LABEL, money(), OPEN, PipelineClient(), card(), WIN_CHANCE (+13 more)

### Community 7 - "ReportsClient.tsx"
Cohesion: 0.29
Nodes (7): CalendarClient(), CH_COLOR, key(), CalendarPage(), useFollowUps(), lucide-react, react

### Community 8 - "gmail.ts"
Cohesion: 0.14
Nodes (18): anthropic(), GET(), gmail(), mask(), maxDuration, ringcentral(), GET(), GET() (+10 more)

### Community 9 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 10 - "dependencies"
Cohesion: 0.12
Nodes (17): dependencies, class-variance-authority@^0.7.1, date-fns@^4.4.0, lucide-react@^1.66.0, next@16.4.4, @radix-ui/react-dropdown-menu@^2.2.1, @radix-ui/react-tabs@^1.2.1, react@19.3.0 (+9 more)

### Community 11 - "devDependencies"
Cohesion: 0.12
Nodes (16): eslintConfig, devDependencies, eslint@^9, eslint-config-next@16.4.4, @tailwindcss/turbopack@^4, @types/node@^20, @types/react@^19, @types/react-dom@^19 (+8 more)

### Community 12 - "package.json"
Cohesion: 0.17
Nodes (11): @hookform/resolvers@^7.0.1, @radix-ui/react-popover@^1.3.1, react-hook-form@^7.91.0, zod@^4.6.7, name, private, version, @hookform/resolvers (+3 more)

### Community 13 - "createClient"
Cohesion: 0.08
Nodes (26): DashboardLayout(), CommandPalette(), Opener(), PAGES, Palette(), go(), onKey(), Counts (+18 more)

### Community 14 - "scripts"
Cohesion: 0.40
Nodes (5): scripts, build, dev, lint, start

### Community 16 - "tailwindcss"
Cohesion: 0.50
Nodes (3): tailwindcss@^4, tailwindcss, config

### Community 17 - "README.md"
Cohesion: 0.50
Nodes (3): Deploy on Vercel, Getting Started, Learn More

### Community 19 - "fullName"
Cohesion: 0.21
Nodes (9): editValue(), first(), product(), Reengage(), run(), sample(), reengageMessage(), fullName() (+1 more)

### Community 20 - "next"
Cohesion: 0.07
Nodes (48): POST(), GET(), GET(), POST(), POST(), GET(), POST(), ROLES (+40 more)

### Community 21 - "TodayClient.tsx"
Cohesion: 0.18
Nodes (19): Page(), boost(), btn(), doneToday(), FocusKey(), ICON, inquiryText(), isToday() (+11 more)

### Community 22 - "ResultsClient.tsx"
Cohesion: 0.12
Nodes (17): Page(), money(), Period, PERIODS, ResultsClient(), exportCsv(), useActs(), Act (+9 more)

### Community 23 - "cadence.ts"
Cohesion: 0.24
Nodes (14): POST(), maybeHandoff(), logTouch(), Cadence, cadenceFor(), cadenceTouches(), dayKey(), followUp() (+6 more)

### Community 24 - "createClient"
Cohesion: 0.19
Nodes (12): LoginClient(), handleLogin(), instant, LoginPage(), PixelAutomationForm(), save(), SignatureForm(), save() (+4 more)

### Community 25 - "sync.ts"
Cohesion: 0.06
Nodes (68): GET(), maxDuration, maxDuration, POST(), maxDuration, POST(), GET(), maxDuration (+60 more)

### Community 26 - "LeadBits.tsx"
Cohesion: 0.13
Nodes (24): ACTIVITY_ICONS, DAILY_GOAL, Item, KEYS, CALL_OUTCOMES, ChannelPill(), DM_COLOR, NEEDS_VALUE (+16 more)

### Community 29 - "PlaybookClient.tsx"
Cohesion: 0.19
Nodes (10): PlaybookPage(), COLOR, ICON, PlaybookClient(), RULES, card, h1, useRouting() (+2 more)

### Community 30 - "draft/route.ts"
Cohesion: 0.24
Nodes (8): Any, context(), maxDuration, nextAsk(), POST(), template(), parseBrief(), stepTemplate()

### Community 31 - "LeadsClient.tsx"
Cohesion: 0.17
Nodes (10): EMPTY_FORM, OPEN_STAGES, OPTION_LABEL, STAGE_COLOR, STAGES, Tab, TONE_COLOR, View (+2 more)

### Community 33 - "LeadsClient"
Cohesion: 0.21
Nodes (10): LeadsClient(), go(), isApolloLinked(), saveLead(), Pill(), instant, LeadsPage(), apolloMatch() (+2 more)

### Community 34 - "leads.ts"
Cohesion: 0.18
Nodes (10): CLOSED_STAGES, HIDDEN_PREFIXES, isMachineTag(), LeadLike, MACHINE_PREFIXES, MACHINE_TAGS, TAG_APOLLO, TAG_APOLLO_POSSIBLE (+2 more)

### Community 35 - "feed/route.ts"
Cohesion: 0.27
Nodes (6): GET(), maxDuration, GET(), TouchLike, urgency(), calendarToken()

### Community 36 - "@supabase/ssr"
Cohesion: 0.40
Nodes (3): config, @supabase/ssr@^0.12.7, @supabase/ssr

### Community 37 - "useLeads"
Cohesion: 0.29
Nodes (10): saveLead(), setStage(), refreshSoon(), requestClose(), requestValue(), useLeads(), patch(), setStage() (+2 more)

### Community 38 - "FocusMode"
Cohesion: 0.42
Nodes (7): FocusMode(), back(), call(), later(), log(), onKey(), show()

### Community 39 - "templates.ts"
Cohesion: 0.22
Nodes (8): DEFAULT, Fill, INQUIRY, Msg, NURTURE, QUOTED, TEMPLATES, WEB_PIXEL

### Community 40 - "assign/route.ts"
Cohesion: 0.36
Nodes (6): maxDuration, DEFAULT_TEAM, HANDOFF_CHANNELS, Profile, TEAM_KEY, TeamSettings

### Community 41 - "RegisterClient.tsx"
Cohesion: 0.38
Nodes (4): instant, RegisterPage(), RegisterClient(), handleRegister()

### Community 42 - "PendingClient.tsx"
Cohesion: 0.60
Nodes (3): Page(), PendingClient(), signOut()

### Community 44 - "ReportsClient"
Cohesion: 0.18
Nodes (11): Page(), ReportsClient(), build(), idx(), weekStart(), DUE_COLOR, hasTag(), isWarm() (+3 more)

## Knowledge Gaps
- **2 isolated node(s):** `RFC-8058`, `RFC-2047`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 241 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **18 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `suppression.ts`, `DashboardClient.tsx`, `FlowClient.tsx`, `PipelineClient.tsx`, `ReportsClient.tsx`, `gmail.ts`, `dependencies`, `package.json`, `createClient`, `TodayClient.tsx`, `ResultsClient.tsx`, `createClient`, `sync.ts`, `LeadBits.tsx`, `PlaybookClient.tsx`, `draft/route.ts`, `LeadsClient.tsx`, `feed/route.ts`, `@supabase/ssr`, `assign/route.ts`, `RegisterClient.tsx`, `PendingClient.tsx`?**
  _High betweenness centrality (0.217) - this node is a cross-community bridge._
- **What connects `RFC-8058`, `RFC-2047` to the rest of the system?**
  _2 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `SettingsClient.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.12648221343873517 - nodes in this community are weakly interconnected._
- **Why does `react` connect `ReportsClient.tsx` to `SettingsClient.tsx`, `LeadDetailClient`, `DashboardClient.tsx`, `FlowClient.tsx`, `PipelineClient.tsx`, `dependencies`, `package.json`, `createClient`, `fullName`, `TodayClient.tsx`, `ResultsClient.tsx`, `createClient`, `LeadBits.tsx`, `PlaybookClient.tsx`, `LeadsClient.tsx`, `LeadsClient`, `RegisterClient.tsx`, `PendingClient.tsx`, `ReportsClient`?**
  _High betweenness centrality (0.083) - this node is a cross-community bridge._
- **Should `LeadDetailClient` be split into smaller, more focused modules?**
  _Cohesion score 0.14285714285714285 - nodes in this community are weakly interconnected._
- **Why does `createClient()` connect `createClient` to `SettingsClient.tsx`, `LeadDetailClient`, `DashboardClient.tsx`, `FlowClient.tsx`, `PipelineClient.tsx`, `ReportsClient.tsx`, `createClient`, `TodayClient.tsx`, `ResultsClient.tsx`, `LeadBits.tsx`, `PlaybookClient.tsx`, `LeadsClient.tsx`, `LeadsClient`, `useLeads`, `FocusMode`, `RegisterClient.tsx`, `PendingClient.tsx`, `RoutingForm`, `QuoteAutomationForm`?**
  _High betweenness centrality (0.063) - this node is a cross-community bridge._
- **Should `suppression.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.0919661733615222 - nodes in this community are weakly interconnected._