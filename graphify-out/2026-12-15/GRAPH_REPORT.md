# Graph Report - signarama-crm  (2026-12-15)

## Corpus Check
- 97 files · ~65,595 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 3 file(s) not represented in the graph (top: (none) 2, .ico 1)

## Summary
- 737 nodes · 1876 edges · 44 communities (30 shown, 14 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 4 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `e6657976`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- SettingsClient.tsx
- LeadDetailClient.tsx
- intake.ts
- leads.ts
- draft/route.ts
- FlowClient.tsx
- PipelineClient.tsx
- ReportsClient.tsx
- SettingsClient.tsx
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
- RedFlags.tsx
- Reengage.tsx
- TodayClient.tsx
- cadence.ts
- LeadBits.tsx
- pipelineCheck.ts
- feed/route.ts
- database.ts
- vercel.json
- FocusMode
- templates.ts
- assign/route.ts
- useLeads
- CLAUDE.md
- eslint.config.mjs
- @radix-ui/react-select@^2.4.1
- @radix-ui/react-separator@^1.2.0
- dropProps
- @radix-ui/react-tabs@^1.2.1
- date-fns@^4.4.0
- @hookform/resolvers@^7.0.1
- @radix-ui/react-dropdown-menu@^2.2.1
- react-dom
- sonner@^2.0.8
- zod@^4.6.7

## God Nodes (most connected - your core abstractions)
1. `createClient()` - 47 edges
2. `next` - 41 edges
3. `react` - 39 edges
4. `LeadDetailClient()` - 35 edges
5. `useTeam()` - 34 edges
6. `adminDb()` - 32 edges
7. `fullName()` - 30 edges
8. `TodayClient()` - 29 edges
9. `useLeads()` - 22 edges
10. `LeadsClient()` - 22 edges

## Surprising Connections (you probably didn't know these)
- `save()` --calls--> `createClient()`  [EXTRACTED]
  app/(dashboard)/settings/SettingsClient.tsx → lib/supabase/client.ts
- `triggerSync()` --calls--> `runApolloSync()`  [EXTRACTED]
  app/(dashboard)/settings/SettingsClient.tsx → lib/leads.ts
- `useCount()` --calls--> `createClient()`  [EXTRACTED]
  app/(dashboard)/flow/FlowClient.tsx → lib/supabase/client.ts
- `FlowClient()` --calls--> `useFollowUps()`  [EXTRACTED]
  app/(dashboard)/flow/FlowClient.tsx → components/LeadBits.tsx
- `FlowClient()` --calls--> `useLeads()`  [EXTRACTED]
  app/(dashboard)/flow/FlowClient.tsx → components/LeadBits.tsx

## Import Cycles
- None detected.

## Communities (44 total, 14 thin omitted)

### Community 0 - "SettingsClient.tsx"
Cohesion: 0.08
Nodes (33): POST(), instant, SettingsPage(), ApolloOpts, CalendarFeed(), Connections(), Diag, ROLE_LABEL (+25 more)

### Community 1 - "LeadDetailClient.tsx"
Cohesion: 0.12
Nodes (17): ACTIVITY_ICONS, fullName(), LeadDetailClient(), logTouch(), timeSince(), instant, LeadDetailPage(), maybeHandoff() (+9 more)

### Community 2 - "intake.ts"
Cohesion: 0.06
Nodes (67): GET(), maxDuration, maxDuration, POST(), maxDuration, POST(), GET(), maxDuration (+59 more)

### Community 3 - "leads.ts"
Cohesion: 0.06
Nodes (49): DashboardClient(), runSync(), daysAgo(), fmt(), fullName(), PipelineFunnel(), SourceBadge(), SourcePanel() (+41 more)

### Community 4 - "draft/route.ts"
Cohesion: 0.18
Nodes (16): Any, context(), maxDuration, nextAsk(), POST(), template(), POST(), cadenceFor() (+8 more)

### Community 5 - "FlowClient.tsx"
Cohesion: 0.05
Nodes (39): apolloIndex(), FlowClient(), money(), norm(), num(), OKey, outcomeOf(), OUTCOMES (+31 more)

### Community 6 - "PipelineClient.tsx"
Cohesion: 0.17
Nodes (17): Page(), CLOSE, LABEL, money(), OPEN, PipelineClient(), card(), editValue() (+9 more)

### Community 7 - "ReportsClient.tsx"
Cohesion: 0.12
Nodes (17): CalendarClient(), CH_COLOR, key(), CalendarPage(), Page(), ReportsClient(), build(), idx() (+9 more)

### Community 8 - "SettingsClient.tsx"
Cohesion: 0.05
Nodes (53): POST(), GET(), GET(), anthropic(), GET(), gmail(), mask(), maxDuration (+45 more)

### Community 9 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 10 - "dependencies"
Cohesion: 0.12
Nodes (16): dependencies, clsx@^2.1.1, lucide-react@^1.66.0, next@16.4.4, @radix-ui/react-avatar@^1.3.1, @radix-ui/react-popover@^1.3.1, @radix-ui/react-tooltip@^1.4.1, react@19.3.0 (+8 more)

### Community 11 - "devDependencies"
Cohesion: 0.18
Nodes (11): devDependencies, @tailwindcss/turbopack@^4, @types/node@^20, @types/react@^19, @types/react-dom@^19, typescript@^5, @tailwindcss/turbopack, @types/node (+3 more)

### Community 12 - "package.json"
Cohesion: 0.17
Nodes (11): class-variance-authority@^0.7.1, @radix-ui/react-dialog@^1.3.1, react-hook-form@^7.91.0, tailwind-merge@^3.7.0, name, private, version, class-variance-authority (+3 more)

### Community 13 - "createClient"
Cohesion: 0.05
Nodes (48): LoginClient(), handleLogin(), instant, LoginPage(), Page(), PendingClient(), signOut(), instant (+40 more)

### Community 14 - "scripts"
Cohesion: 0.40
Nodes (5): scripts, build, dev, lint, start

### Community 16 - "tailwindcss"
Cohesion: 0.50
Nodes (3): tailwindcss@^4, tailwindcss, config

### Community 17 - "README.md"
Cohesion: 0.50
Nodes (3): Deploy on Vercel, Getting Started, Learn More

### Community 19 - "RedFlags.tsx"
Cohesion: 0.18
Nodes (14): Flagged, mini(), ago(), CLOSED, firstContactLead(), Flag, FLAG_COLOR, FLAG_INFO (+6 more)

### Community 20 - "Reengage.tsx"
Cohesion: 0.39
Nodes (6): first(), product(), Reengage(), run(), sample(), reengageMessage()

### Community 21 - "TodayClient.tsx"
Cohesion: 0.18
Nodes (16): Page(), boost(), btn(), doneToday(), FocusKey(), ICON, inquiryText(), isToday() (+8 more)

### Community 22 - "cadence.ts"
Cohesion: 0.17
Nodes (11): PlaybookPage(), COLOR, ICON, PlaybookClient(), RULES, Cadence, CADENCES, FRESH_DAYS (+3 more)

### Community 23 - "LeadBits.tsx"
Cohesion: 0.18
Nodes (13): DAILY_GOAL, Item, KEYS, CALL_OUTCOMES, ChannelPill(), DM_COLOR, pending, useRouting() (+5 more)

### Community 24 - "pipelineCheck.ts"
Cohesion: 0.20
Nodes (8): groupTouches(), CHECK_KEY, CheckSnapshot, Db, digestText(), pacific(), pageAll(), runPipelineCheck()

### Community 25 - "feed/route.ts"
Cohesion: 0.24
Nodes (7): GET(), maxDuration, GET(), FollowUp, TouchLike, urgency(), calendarToken()

### Community 26 - "database.ts"
Cohesion: 0.20
Nodes (9): Activity, ActivityInsert, ActivityType, AiDraft, Lead, LeadInsert, Source, Stage (+1 more)

### Community 28 - "FocusMode"
Cohesion: 0.42
Nodes (7): FocusMode(), back(), call(), later(), log(), onKey(), show()

### Community 29 - "templates.ts"
Cohesion: 0.22
Nodes (8): DEFAULT, Fill, INQUIRY, Msg, NURTURE, QUOTED, TEMPLATES, WEB_PIXEL

### Community 30 - "assign/route.ts"
Cohesion: 0.36
Nodes (6): maxDuration, DEFAULT_TEAM, HANDOFF_CHANNELS, Profile, TEAM_KEY, TeamSettings

### Community 31 - "useLeads"
Cohesion: 0.39
Nodes (8): saveLead(), setStage(), requestClose(), requestValue(), useLeads(), patch(), setStage(), isClosed()

### Community 33 - "eslint.config.mjs"
Cohesion: 0.33
Nodes (5): eslintConfig, eslint@^9, eslint-config-next@16.4.4, eslint, eslint-config-next

## Knowledge Gaps
- **1 isolated node(s):** `RFC-2047`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 226 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **14 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `SettingsClient.tsx` to `SettingsClient.tsx`, `LeadDetailClient.tsx`, `intake.ts`, `leads.ts`, `draft/route.ts`, `FlowClient.tsx`, `PipelineClient.tsx`, `ReportsClient.tsx`, `dependencies`, `package.json`, `createClient`, `RedFlags.tsx`, `TodayClient.tsx`, `cadence.ts`, `feed/route.ts`, `assign/route.ts`?**
  _High betweenness centrality (0.199) - this node is a cross-community bridge._
- **What connects `RFC-2047` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `SettingsClient.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.07536231884057971 - nodes in this community are weakly interconnected._
- **Why does `react` connect `createClient` to `SettingsClient.tsx`, `LeadDetailClient.tsx`, `leads.ts`, `FlowClient.tsx`, `PipelineClient.tsx`, `ReportsClient.tsx`, `dependencies`, `package.json`, `RedFlags.tsx`, `Reengage.tsx`, `TodayClient.tsx`, `cadence.ts`, `LeadBits.tsx`?**
  _High betweenness centrality (0.092) - this node is a cross-community bridge._
- **Should `LeadDetailClient.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.12 - nodes in this community are weakly interconnected._
- **Why does `createClient()` connect `createClient` to `SettingsClient.tsx`, `LeadDetailClient.tsx`, `leads.ts`, `FlowClient.tsx`, `PipelineClient.tsx`, `ReportsClient.tsx`, `RedFlags.tsx`, `TodayClient.tsx`, `LeadBits.tsx`, `FocusMode`, `useLeads`?**
  _High betweenness centrality (0.065) - this node is a cross-community bridge._
- **Should `intake.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06293706293706294 - nodes in this community are weakly interconnected._