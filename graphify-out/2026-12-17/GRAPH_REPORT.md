# Graph Report - signarama-crm  (2026-12-17)

## Corpus Check
- 101 files · ~67,747 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 3 file(s) not represented in the graph (top: (none) 2, .ico 1)

## Summary
- 764 nodes · 1954 edges · 37 communities (25 shown, 12 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 4 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `df24b12d`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- SettingsClient.tsx
- LeadBits.tsx
- react
- leads.ts
- cadence.ts
- useTeam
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
- @radix-ui/react-popover@^1.3.1
- react-hook-form@^7.91.0
- createClient
- sync.ts
- database.ts
- vercel.json
- @supabase/supabase-js
- CLAUDE.md
- @supabase/ssr
- date-fns@^4.4.0
- @hookform/resolvers@^7.0.1
- @radix-ui/react-dropdown-menu@^2.2.1
- ReportsClient
- @radix-ui/react-dialog@^1.3.1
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
9. `useLeads()` - 22 edges
10. `LeadsClient()` - 22 edges

## Surprising Connections (you probably didn't know these)
- `triggerSync()` --calls--> `runApolloSync()`  [EXTRACTED]
  app/(dashboard)/settings/SettingsClient.tsx → lib/leads.ts
- `handleLogout()` --calls--> `createClient()`  [EXTRACTED]
  components/DashboardNav.tsx → lib/supabase/client.ts
- `POST()` --calls--> `processInbox()`  [EXTRACTED]
  app/api/leads/ingest/route.ts → lib/inbox.ts
- `POST()` --calls--> `refreshIntake()`  [EXTRACTED]
  app/api/leads/ingest/route.ts → lib/intake.ts
- `POST()` --calls--> `processPixelEmails()`  [EXTRACTED]
  app/api/leads/ingest/route.ts → lib/pixelAutomation.ts

## Import Cycles
- None detected.

## Communities (37 total, 12 thin omitted)

### Community 0 - "SettingsClient.tsx"
Cohesion: 0.06
Nodes (43): POST(), instant, SettingsPage(), ApolloOpts, CalendarFeed(), Connections(), Diag, ROLE_LABEL (+35 more)

### Community 1 - "LeadBits.tsx"
Cohesion: 0.06
Nodes (61): ACTIVITY_ICONS, fullName(), LeadDetailClient(), logTouch(), saveLead(), timeSince(), instant, LeadDetailPage() (+53 more)

### Community 2 - "react"
Cohesion: 0.15
Nodes (9): Page(), DAILY_GOAL, Item, KEYS, CALL_OUTCOMES, FollowUp, react, react-dom (+1 more)

### Community 3 - "leads.ts"
Cohesion: 0.06
Nodes (49): DashboardClient(), runSync(), daysAgo(), fmt(), fullName(), PipelineFunnel(), SourceBadge(), SourcePanel() (+41 more)

### Community 4 - "cadence.ts"
Cohesion: 0.05
Nodes (54): Any, context(), maxDuration, nextAsk(), POST(), template(), GET(), maxDuration (+46 more)

### Community 5 - "useTeam"
Cohesion: 0.06
Nodes (40): apolloIndex(), FlowClient(), money(), norm(), num(), OKey, outcomeOf(), OUTCOMES (+32 more)

### Community 6 - "PipelineClient.tsx"
Cohesion: 0.15
Nodes (14): Page(), CLOSE, LABEL, money(), OPEN, PipelineClient(), card(), drop() (+6 more)

### Community 7 - "ReportsClient.tsx"
Cohesion: 0.23
Nodes (9): CalendarClient(), CH_COLOR, key(), CalendarPage(), DUE_COLOR, h1, sub, useFollowUps() (+1 more)

### Community 8 - "gmail.ts"
Cohesion: 0.10
Nodes (29): anthropic(), GET(), gmail(), mask(), maxDuration, ringcentral(), GET(), GET() (+21 more)

### Community 9 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 10 - "dependencies"
Cohesion: 0.11
Nodes (18): dependencies, clsx@^2.1.1, lucide-react@^1.66.0, next@16.4.4, @radix-ui/react-separator@^1.2.0, @radix-ui/react-tabs@^1.2.1, @radix-ui/react-tooltip@^1.4.1, react@19.3.0 (+10 more)

### Community 11 - "devDependencies"
Cohesion: 0.12
Nodes (16): eslintConfig, devDependencies, eslint@^9, eslint-config-next@16.4.4, @tailwindcss/turbopack@^4, @types/node@^20, @types/react@^19, @types/react-dom@^19 (+8 more)

### Community 12 - "package.json"
Cohesion: 0.17
Nodes (11): class-variance-authority@^0.7.1, @radix-ui/react-avatar@^1.3.1, @radix-ui/react-select@^2.4.1, tailwind-merge@^3.7.0, name, private, version, class-variance-authority (+3 more)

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
Cohesion: 0.33
Nodes (8): first(), product(), Reengage(), run(), sample(), reengageMessage(), fullName(), lucide-react

### Community 20 - "next"
Cohesion: 0.07
Nodes (40): POST(), GET(), GET(), GET(), maxDuration, POST(), GET(), POST() (+32 more)

### Community 21 - "TodayClient.tsx"
Cohesion: 0.18
Nodes (20): boost(), btn(), doneToday(), FocusKey(), ICON, inquiryText(), isToday(), lastLine() (+12 more)

### Community 24 - "createClient"
Cohesion: 0.07
Nodes (31): LoginClient(), handleLogin(), instant, LoginPage(), Page(), PendingClient(), signOut(), instant (+23 more)

### Community 25 - "sync.ts"
Cohesion: 0.10
Nodes (41): GET(), maxDuration, maxDuration, POST(), maxDuration, POST(), GET(), maxDuration (+33 more)

### Community 26 - "database.ts"
Cohesion: 0.20
Nodes (8): Activity, ActivityInsert, ActivityType, AiDraft, Database, LeadInsert, Source, User

### Community 36 - "@supabase/ssr"
Cohesion: 0.40
Nodes (3): config, @supabase/ssr@^0.12.7, @supabase/ssr

### Community 44 - "ReportsClient"
Cohesion: 0.21
Nodes (9): Page(), ReportsClient(), build(), idx(), weekStart(), isWarm(), alsoPixel(), inquiryAt() (+1 more)

## Knowledge Gaps
- **1 isolated node(s):** `RFC-2047`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 232 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **12 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `SettingsClient.tsx`, `LeadBits.tsx`, `leads.ts`, `cadence.ts`, `useTeam`, `PipelineClient.tsx`, `ReportsClient.tsx`, `gmail.ts`, `@supabase/ssr`, `dependencies`, `package.json`, `createClient`, `TodayClient.tsx`, `createClient`, `sync.ts`, `database.ts`?**
  _High betweenness centrality (0.197) - this node is a cross-community bridge._
- **What connects `RFC-2047` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `SettingsClient.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.06170598911070781 - nodes in this community are weakly interconnected._
- **Why does `react` connect `react` to `SettingsClient.tsx`, `LeadBits.tsx`, `leads.ts`, `cadence.ts`, `useTeam`, `PipelineClient.tsx`, `ReportsClient.tsx`, `dependencies`, `ReportsClient`, `createClient`, `package.json`, `fullName`, `TodayClient.tsx`, `createClient`, `database.ts`?**
  _High betweenness centrality (0.089) - this node is a cross-community bridge._
- **Should `LeadBits.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.05789473684210526 - nodes in this community are weakly interconnected._
- **Why does `createClient()` connect `createClient` to `SettingsClient.tsx`, `LeadBits.tsx`, `react`, `leads.ts`, `useTeam`, `ReportsClient.tsx`, `createClient`, `TodayClient.tsx`, `database.ts`?**
  _High betweenness centrality (0.067) - this node is a cross-community bridge._
- **Should `leads.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06140350877192982 - nodes in this community are weakly interconnected._