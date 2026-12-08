# Graph Report - signarama-crm  (2026-12-08)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 632 nodes · 1582 edges · 37 communities (24 shown, 13 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 4 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `9b8b74d5`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- createClient
- TodayClient.tsx
- intake.ts
- LeadsClient.tsx
- cadence.ts
- leads.ts
- gmail.ts
- FlowClient.tsx
- SettingsClient.tsx
- compilerOptions
- dependencies
- devDependencies
- package.json
- useTeam
- scripts
- Props
- tailwindcss
- README.md
- AGENTS.md
- LeadBits.tsx
- DashboardClient.tsx
- @radix-ui/react-avatar@^1.3.1
- @radix-ui/react-dialog@^1.3.1
- @radix-ui/react-select@^2.4.1
- LeadDetailClient.tsx
- @supabase/supabase-js
- tailwind-merge@^3.7.0
- vercel.json
- CalendarClient.tsx
- useLeads
- FocusMode
- @supabase/ssr
- CLAUDE.md
- clsx@^2.1.1
- @radix-ui/react-separator@^1.2.0
- @radix-ui/react-tooltip@^1.4.1
- sonner@^2.0.8

## God Nodes (most connected - your core abstractions)
1. `createClient()` - 43 edges
2. `next` - 37 edges
3. `LeadDetailClient()` - 35 edges
4. `react` - 34 edges
5. `adminDb()` - 30 edges
6. `useTeam()` - 28 edges
7. `TodayClient()` - 26 edges
8. `LeadsClient()` - 21 edges
9. `fullName()` - 20 edges
10. `useLeads()` - 20 edges

## Surprising Connections (you probably didn't know these)
- `triggerSync()` --calls--> `runApolloSync()`  [EXTRACTED]
  app/(dashboard)/settings/SettingsClient.tsx → lib/leads.ts
- `logTouch()` --calls--> `maybeHandoff()`  [EXTRACTED]
  app/(dashboard)/leads/[id]/LeadDetailClient.tsx → components/LeadBits.tsx
- `handleLogin()` --calls--> `createClient()`  [EXTRACTED]
  app/(auth)/login/LoginClient.tsx → lib/supabase/client.ts
- `signOut()` --calls--> `createClient()`  [EXTRACTED]
  app/(auth)/pending/PendingClient.tsx → lib/supabase/client.ts
- `handleRegister()` --calls--> `createClient()`  [EXTRACTED]
  app/(auth)/register/RegisterClient.tsx → lib/supabase/client.ts

## Import Cycles
- None detected.

## Communities (37 total, 13 thin omitted)

### Community 0 - "createClient"
Cohesion: 0.05
Nodes (45): LoginClient(), handleLogin(), instant, LoginPage(), Page(), PendingClient(), signOut(), instant (+37 more)

### Community 1 - "TodayClient.tsx"
Cohesion: 0.18
Nodes (17): Page(), boost(), btn(), doneToday(), FocusKey(), ICON, inquiryText(), isToday() (+9 more)

### Community 2 - "intake.ts"
Cohesion: 0.06
Nodes (68): GET(), maxDuration, maxDuration, POST(), maxDuration, POST(), GET(), maxDuration (+60 more)

### Community 3 - "LeadsClient.tsx"
Cohesion: 0.10
Nodes (22): EMPTY_FORM, LeadsClient(), go(), saveLead(), setStage(), OPEN_STAGES, OPTION_LABEL, Pill() (+14 more)

### Community 4 - "cadence.ts"
Cohesion: 0.07
Nodes (41): Any, context(), maxDuration, nextAsk(), POST(), template(), GET(), maxDuration (+33 more)

### Community 5 - "leads.ts"
Cohesion: 0.11
Nodes (21): isApolloLinked(), Page(), ReportsClient(), build(), idx(), weekStart(), isWarm(), alsoPixel() (+13 more)

### Community 6 - "gmail.ts"
Cohesion: 0.14
Nodes (18): anthropic(), GET(), gmail(), mask(), maxDuration, ringcentral(), GET(), GET() (+10 more)

### Community 7 - "FlowClient.tsx"
Cohesion: 0.13
Nodes (16): FlowClient(), money(), num(), OKey, outcomeOf(), OUTCOMES, Period, Sankey() (+8 more)

### Community 8 - "SettingsClient.tsx"
Cohesion: 0.05
Nodes (53): POST(), GET(), GET(), getGmailToken(), makeRaw(), POST(), POST(), GET() (+45 more)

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

### Community 13 - "useTeam"
Cohesion: 0.12
Nodes (17): PlaybookPage(), COLOR, ICON, PlaybookClient(), RULES, DAILY_GOAL, Item, KEYS (+9 more)

### Community 14 - "scripts"
Cohesion: 0.40
Nodes (5): scripts, build, dev, lint, start

### Community 16 - "tailwindcss"
Cohesion: 0.50
Nodes (3): tailwindcss@^4, tailwindcss, config

### Community 17 - "README.md"
Cohesion: 0.50
Nodes (3): Deploy on Vercel, Getting Started, Learn More

### Community 19 - "LeadBits.tsx"
Cohesion: 0.14
Nodes (19): DM_COLOR, h1, OwnerChip(), pending, STAGE_COLOR, STAGES, sub, displayName() (+11 more)

### Community 20 - "DashboardClient.tsx"
Cohesion: 0.17
Nodes (18): DashboardClient(), runSync(), daysAgo(), fmt(), fullName(), PipelineFunnel(), SourceBadge(), SourcePanel() (+10 more)

### Community 24 - "LeadDetailClient.tsx"
Cohesion: 0.15
Nodes (12): ACTIVITY_ICONS, fullName(), LeadDetailClient(), logTouch(), timeSince(), instant, LeadDetailPage(), ChannelPill() (+4 more)

### Community 28 - "CalendarClient.tsx"
Cohesion: 0.25
Nodes (8): CalendarClient(), CH_COLOR, key(), CalendarPage(), editValue(), DUE_COLOR, FollowUp, fullName()

### Community 29 - "useLeads"
Cohesion: 0.25
Nodes (8): saveLead(), Page(), money(), PipelineClient(), useLeads(), patch(), setStage(), isClosed()

### Community 30 - "FocusMode"
Cohesion: 0.42
Nodes (7): FocusMode(), back(), call(), later(), log(), onKey(), show()

### Community 31 - "@supabase/ssr"
Cohesion: 0.40
Nodes (3): config, @supabase/ssr@^0.12.7, @supabase/ssr

## Knowledge Gaps
- **1 isolated node(s):** `RFC-2047`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 188 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **13 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `SettingsClient.tsx` to `createClient`, `TodayClient.tsx`, `intake.ts`, `LeadsClient.tsx`, `cadence.ts`, `gmail.ts`, `dependencies`, `package.json`, `useTeam`, `LeadBits.tsx`, `DashboardClient.tsx`, `LeadDetailClient.tsx`, `CalendarClient.tsx`, `@supabase/ssr`?**
  _High betweenness centrality (0.202) - this node is a cross-community bridge._
- **What connects `RFC-2047` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `createClient` be split into smaller, more focused modules?**
  _Cohesion score 0.0505175983436853 - nodes in this community are weakly interconnected._
- **Why does `react` connect `createClient` to `TodayClient.tsx`, `LeadsClient.tsx`, `leads.ts`, `FlowClient.tsx`, `SettingsClient.tsx`, `dependencies`, `package.json`, `useTeam`, `LeadBits.tsx`, `DashboardClient.tsx`, `LeadDetailClient.tsx`, `CalendarClient.tsx`, `useLeads`?**
  _High betweenness centrality (0.100) - this node is a cross-community bridge._
- **Should `intake.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06139240506329114 - nodes in this community are weakly interconnected._
- **Why does `createClient()` connect `createClient` to `TodayClient.tsx`, `LeadsClient.tsx`, `FlowClient.tsx`, `SettingsClient.tsx`, `useTeam`, `LeadBits.tsx`, `DashboardClient.tsx`, `LeadDetailClient.tsx`, `useLeads`, `FocusMode`?**
  _High betweenness centrality (0.074) - this node is a cross-community bridge._
- **Should `LeadsClient.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.10461538461538461 - nodes in this community are weakly interconnected._