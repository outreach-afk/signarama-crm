# Graph Report - signarama-crm  (2026-12-15)

## Corpus Check
- 90 files · ~59,004 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 3 file(s) not represented in the graph (top: (none) 2, .ico 1)

## Summary
- 668 nodes · 1702 edges · 36 communities (23 shown, 13 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 4 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `a6a5801c`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- createClient
- TodayClient.tsx
- intake.ts
- LeadsClient.tsx
- cadence.ts
- leads.ts
- sync.ts
- FlowClient.tsx
- SettingsClient.tsx
- compilerOptions
- dependencies
- devDependencies
- package.json
- LeadDialogs.tsx
- scripts
- Props
- tailwindcss
- README.md
- AGENTS.md
- flags.ts
- DashboardClient.tsx
- @radix-ui/react-avatar@^1.3.1
- @radix-ui/react-dialog@^1.3.1
- @radix-ui/react-select@^2.4.1
- leads.ts
- @supabase/supabase-js
- tailwind-merge@^3.7.0
- vercel.json
- templates.ts
- useLeads
- @radix-ui/react-popover@^1.3.1
- @supabase/ssr
- CLAUDE.md
- zod@^4.6.7
- @radix-ui/react-tooltip@^1.4.1
- sonner@^2.0.8

## God Nodes (most connected - your core abstractions)
1. `createClient()` - 45 edges
2. `next` - 38 edges
3. `LeadDetailClient()` - 35 edges
4. `react` - 35 edges
5. `useTeam()` - 30 edges
6. `adminDb()` - 30 edges
7. `TodayClient()` - 28 edges
8. `fullName()` - 22 edges
9. `LeadsClient()` - 21 edges
10. `useLeads()` - 20 edges

## Surprising Connections (you probably didn't know these)
- `handleLogout()` --calls--> `createClient()`  [EXTRACTED]
  components/DashboardNav.tsx → lib/supabase/client.ts
- `triggerSync()` --calls--> `runApolloSync()`  [EXTRACTED]
  app/(dashboard)/settings/SettingsClient.tsx → lib/leads.ts
- `logTouch()` --calls--> `maybeHandoff()`  [EXTRACTED]
  app/(dashboard)/leads/[id]/LeadDetailClient.tsx → components/LeadBits.tsx
- `useCount()` --calls--> `createClient()`  [EXTRACTED]
  app/(dashboard)/flow/FlowClient.tsx → lib/supabase/client.ts
- `FlowClient()` --calls--> `useFollowUps()`  [EXTRACTED]
  app/(dashboard)/flow/FlowClient.tsx → components/LeadBits.tsx

## Import Cycles
- None detected.

## Communities (36 total, 13 thin omitted)

### Community 0 - "createClient"
Cohesion: 0.05
Nodes (41): LoginClient(), handleLogin(), instant, LoginPage(), Page(), PendingClient(), signOut(), instant (+33 more)

### Community 1 - "TodayClient.tsx"
Cohesion: 0.05
Nodes (72): ACTIVITY_ICONS, fullName(), LeadDetailClient(), logTouch(), timeSince(), instant, LeadDetailPage(), Page() (+64 more)

### Community 2 - "intake.ts"
Cohesion: 0.09
Nodes (35): maxDuration, POST(), Any, describe(), enrichLead(), EnrichResult, FREE_MAIL, brief() (+27 more)

### Community 3 - "LeadsClient.tsx"
Cohesion: 0.11
Nodes (19): EMPTY_FORM, LeadsClient(), go(), saveLead(), setStage(), OPEN_STAGES, OPTION_LABEL, Pill() (+11 more)

### Community 4 - "cadence.ts"
Cohesion: 0.07
Nodes (49): Any, context(), maxDuration, nextAsk(), POST(), template(), GET(), maxDuration (+41 more)

### Community 5 - "leads.ts"
Cohesion: 0.18
Nodes (11): isApolloLinked(), Page(), ReportsClient(), build(), idx(), weekStart(), DUE_COLOR, alsoPixel() (+3 more)

### Community 6 - "sync.ts"
Cohesion: 0.11
Nodes (34): GET(), GET(), maxDuration, maxDuration, POST(), GET(), maxDuration, POST() (+26 more)

### Community 7 - "FlowClient.tsx"
Cohesion: 0.12
Nodes (17): apolloIndex(), FlowClient(), money(), norm(), num(), OKey, outcomeOf(), OUTCOMES (+9 more)

### Community 8 - "SettingsClient.tsx"
Cohesion: 0.06
Nodes (55): POST(), GET(), GET(), anthropic(), GET(), gmail(), mask(), maxDuration (+47 more)

### Community 9 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 10 - "dependencies"
Cohesion: 0.12
Nodes (17): dependencies, class-variance-authority@^0.7.1, date-fns@^4.4.0, next@16.4.4, @radix-ui/react-separator@^1.2.0, @radix-ui/react-tabs@^1.2.1, react@19.3.0, react-hook-form@^7.91.0 (+9 more)

### Community 11 - "devDependencies"
Cohesion: 0.12
Nodes (16): eslintConfig, devDependencies, eslint@^9, eslint-config-next@16.4.4, @tailwindcss/turbopack@^4, @types/node@^20, @types/react@^19, @types/react-dom@^19 (+8 more)

### Community 12 - "package.json"
Cohesion: 0.17
Nodes (11): clsx@^2.1.1, @hookform/resolvers@^7.0.1, @radix-ui/react-dropdown-menu@^2.2.1, react-dom@19.3.0, name, private, version, clsx (+3 more)

### Community 13 - "LeadDialogs.tsx"
Cohesion: 0.09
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

### Community 19 - "flags.ts"
Cohesion: 0.12
Nodes (19): ago(), CLOSED, firstContactLead(), Flag, FLAG_INFO, FLAG_ORDER, FlagKey, FlagLevel (+11 more)

### Community 20 - "DashboardClient.tsx"
Cohesion: 0.19
Nodes (15): DashboardClient(), runSync(), daysAgo(), fmt(), fullName(), PipelineFunnel(), SourceBadge(), SourcePanel() (+7 more)

### Community 24 - "leads.ts"
Cohesion: 0.20
Nodes (9): Channel, CLOSED_STAGES, HIDDEN_PREFIXES, LeadLike, MACHINE_PREFIXES, MACHINE_TAGS, TAG_APOLLO, TAG_APOLLO_POSSIBLE (+1 more)

### Community 28 - "templates.ts"
Cohesion: 0.22
Nodes (8): DEFAULT, Fill, INQUIRY, Msg, NURTURE, QUOTED, TEMPLATES, WEB_PIXEL

### Community 29 - "useLeads"
Cohesion: 0.32
Nodes (8): saveLead(), refreshSoon(), useLeads(), patch(), setStage(), fetchAllLeads(), isClosed(), isOpenStage()

### Community 31 - "@supabase/ssr"
Cohesion: 0.40
Nodes (3): config, @supabase/ssr@^0.12.7, @supabase/ssr

## Knowledge Gaps
- **1 isolated node(s):** `RFC-2047`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 201 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **13 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `SettingsClient.tsx` to `createClient`, `TodayClient.tsx`, `intake.ts`, `LeadsClient.tsx`, `cadence.ts`, `sync.ts`, `dependencies`, `package.json`, `LeadDialogs.tsx`, `DashboardClient.tsx`, `@supabase/ssr`?**
  _High betweenness centrality (0.197) - this node is a cross-community bridge._
- **What connects `RFC-2047` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `createClient` be split into smaller, more focused modules?**
  _Cohesion score 0.05034965034965035 - nodes in this community are weakly interconnected._
- **Why does `react` connect `createClient` to `TodayClient.tsx`, `LeadsClient.tsx`, `cadence.ts`, `leads.ts`, `FlowClient.tsx`, `dependencies`, `package.json`, `LeadDialogs.tsx`, `DashboardClient.tsx`?**
  _High betweenness centrality (0.095) - this node is a cross-community bridge._
- **Should `TodayClient.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.05154639175257732 - nodes in this community are weakly interconnected._
- **Why does `createClient()` connect `createClient` to `TodayClient.tsx`, `LeadsClient.tsx`, `cadence.ts`, `FlowClient.tsx`, `LeadDialogs.tsx`, `DashboardClient.tsx`, `useLeads`?**
  _High betweenness centrality (0.072) - this node is a cross-community bridge._
- **Should `intake.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.09487179487179487 - nodes in this community are weakly interconnected._