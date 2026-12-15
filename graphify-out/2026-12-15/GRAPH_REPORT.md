# Graph Report - signarama-crm  (2026-12-15)

## Corpus Check
- 94 files · ~63,765 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 3 file(s) not represented in the graph (top: (none) 2, .ico 1)

## Summary
- 718 nodes · 1823 edges · 43 communities (29 shown, 14 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 4 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `0016d0b9`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- SettingsClient.tsx
- LeadDetailClient.tsx
- intake.ts
- leads.ts
- cadence.ts
- ResultsClient.tsx
- PipelineClient.tsx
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
- fullName
- TodayClient.tsx
- @radix-ui/react-dialog@^1.3.1
- createClient
- react
- @supabase/supabase-js
- database.ts
- vercel.json
- FocusMode
- RegisterClient.tsx
- @radix-ui/react-popover@^1.3.1
- @supabase/ssr
- CLAUDE.md
- DashboardNav.tsx
- LoginClient.tsx
- RedFlags.tsx
- dropProps
- date-fns@^4.4.0
- @hookform/resolvers@^7.0.1
- @radix-ui/react-dropdown-menu@^2.2.1
- react-hook-form@^7.91.0
- @tanstack/react-query-devtools@^5.105.2

## God Nodes (most connected - your core abstractions)
1. `createClient()` - 47 edges
2. `next` - 39 edges
3. `react` - 38 edges
4. `LeadDetailClient()` - 35 edges
5. `useTeam()` - 32 edges
6. `fullName()` - 30 edges
7. `adminDb()` - 30 edges
8. `TodayClient()` - 29 edges
9. `LeadsClient()` - 22 edges
10. `PipelineClient()` - 22 edges

## Surprising Connections (you probably didn't know these)
- `handleLogout()` --calls--> `createClient()`  [EXTRACTED]
  components/DashboardNav.tsx → lib/supabase/client.ts
- `handleLogin()` --calls--> `createClient()`  [EXTRACTED]
  app/(auth)/login/LoginClient.tsx → lib/supabase/client.ts
- `handleRegister()` --calls--> `createClient()`  [EXTRACTED]
  app/(auth)/register/RegisterClient.tsx → lib/supabase/client.ts
- `save()` --calls--> `createClient()`  [EXTRACTED]
  app/(dashboard)/settings/SettingsClient.tsx → lib/supabase/client.ts
- `triggerSync()` --calls--> `runApolloSync()`  [EXTRACTED]
  app/(dashboard)/settings/SettingsClient.tsx → lib/leads.ts

## Import Cycles
- None detected.

## Communities (43 total, 14 thin omitted)

### Community 0 - "SettingsClient.tsx"
Cohesion: 0.08
Nodes (29): getGmailToken(), makeRaw(), POST(), instant, SettingsPage(), ApolloOpts, CalendarFeed(), Connections() (+21 more)

### Community 1 - "LeadDetailClient.tsx"
Cohesion: 0.10
Nodes (25): ACTIVITY_ICONS, fullName(), LeadDetailClient(), logTouch(), saveLead(), timeSince(), instant, LeadDetailPage() (+17 more)

### Community 2 - "intake.ts"
Cohesion: 0.06
Nodes (59): maxDuration, POST(), maxDuration, POST(), POST(), RFC-2047, Any, describe() (+51 more)

### Community 3 - "leads.ts"
Cohesion: 0.06
Nodes (51): DashboardClient(), runSync(), daysAgo(), fmt(), fullName(), PipelineFunnel(), SourceBadge(), SourcePanel() (+43 more)

### Community 4 - "cadence.ts"
Cohesion: 0.07
Nodes (44): Any, context(), maxDuration, nextAsk(), POST(), template(), GET(), maxDuration (+36 more)

### Community 5 - "ResultsClient.tsx"
Cohesion: 0.12
Nodes (17): Page(), money(), Period, PERIODS, ResultsClient(), exportCsv(), useActs(), Act (+9 more)

### Community 6 - "PipelineClient.tsx"
Cohesion: 0.17
Nodes (15): Page(), CLOSE, LABEL, money(), OPEN, PipelineClient(), card(), editValue() (+7 more)

### Community 7 - "FlowClient.tsx"
Cohesion: 0.05
Nodes (41): CalendarClient(), CH_COLOR, key(), CalendarPage(), apolloIndex(), FlowClient(), money(), norm() (+33 more)

### Community 8 - "SettingsClient.tsx"
Cohesion: 0.06
Nodes (55): POST(), GET(), GET(), GET(), GET(), maxDuration, anthropic(), GET() (+47 more)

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

### Community 13 - "LeadDialogs.tsx"
Cohesion: 0.14
Nodes (12): CloseRequest, HandoffRequest, ValueRequest, btn(), CloseDialog(), HandoffDialog(), overlay, panel (+4 more)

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
Nodes (20): ago(), CLOSED, firstContactLead(), Flag, FLAG_INFO, FLAG_ORDER, FlagKey, FlagLevel (+12 more)

### Community 20 - "fullName"
Cohesion: 0.15
Nodes (17): DAILY_GOAL, Item, KEYS, CALL_OUTCOMES, useRouting(), first(), product(), Reengage() (+9 more)

### Community 21 - "TodayClient.tsx"
Cohesion: 0.23
Nodes (14): Page(), boost(), btn(), doneToday(), FocusKey(), ICON, inquiryText(), isToday() (+6 more)

### Community 23 - "createClient"
Cohesion: 0.19
Nodes (10): Page(), PendingClient(), signOut(), QuoteAutomationForm(), save(), TeamSettingsForm(), save(), saveName() (+2 more)

### Community 24 - "react"
Cohesion: 0.28
Nodes (10): DashboardLayout(), CommandPalette(), Opener(), PAGES, Palette(), go(), onKey(), LeadDialogs() (+2 more)

### Community 26 - "database.ts"
Cohesion: 0.22
Nodes (8): Activity, ActivityInsert, ActivityType, AiDraft, Database, LeadInsert, Source, User

### Community 28 - "FocusMode"
Cohesion: 0.42
Nodes (7): FocusMode(), back(), call(), later(), log(), onKey(), show()

### Community 29 - "RegisterClient.tsx"
Cohesion: 0.38
Nodes (4): instant, RegisterPage(), RegisterClient(), handleRegister()

### Community 31 - "@supabase/ssr"
Cohesion: 0.40
Nodes (3): config, @supabase/ssr@^0.12.7, @supabase/ssr

### Community 33 - "DashboardNav.tsx"
Cohesion: 0.29
Nodes (5): Counts, DashboardNav(), handleLogout(), Item, NAV

### Community 34 - "LoginClient.tsx"
Cohesion: 0.47
Nodes (4): LoginClient(), handleLogin(), instant, LoginPage()

### Community 35 - "RedFlags.tsx"
Cohesion: 0.47
Nodes (4): ChannelPill(), Flagged, mini(), RedFlags()

## Knowledge Gaps
- **1 isolated node(s):** `RFC-2047`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 221 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **14 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `SettingsClient.tsx` to `SettingsClient.tsx`, `LeadDetailClient.tsx`, `intake.ts`, `LoginClient.tsx`, `cadence.ts`, `leads.ts`, `PipelineClient.tsx`, `FlowClient.tsx`, `ResultsClient.tsx`, `DashboardNav.tsx`, `RedFlags.tsx`, `dependencies`, `package.json`, `TodayClient.tsx`, `createClient`, `react`, `RegisterClient.tsx`, `@supabase/ssr`?**
  _High betweenness centrality (0.192) - this node is a cross-community bridge._
- **What connects `RFC-2047` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `SettingsClient.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.08048780487804878 - nodes in this community are weakly interconnected._
- **Why does `react` connect `react` to `SettingsClient.tsx`, `LeadDetailClient.tsx`, `LoginClient.tsx`, `leads.ts`, `DashboardNav.tsx`, `ResultsClient.tsx`, `PipelineClient.tsx`, `FlowClient.tsx`, `app/layout.tsx`, `cadence.ts`, `RedFlags.tsx`, `dependencies`, `package.json`, `LeadDialogs.tsx`, `fullName`, `TodayClient.tsx`, `createClient`, `RegisterClient.tsx`?**
  _High betweenness centrality (0.094) - this node is a cross-community bridge._
- **Should `LeadDetailClient.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.10084033613445378 - nodes in this community are weakly interconnected._
- **Why does `createClient()` connect `createClient` to `SettingsClient.tsx`, `LeadDetailClient.tsx`, `LoginClient.tsx`, `leads.ts`, `DashboardNav.tsx`, `ResultsClient.tsx`, `cadence.ts`, `FlowClient.tsx`, `RedFlags.tsx`, `LeadDialogs.tsx`, `fullName`, `TodayClient.tsx`, `database.ts`, `FocusMode`, `RegisterClient.tsx`?**
  _High betweenness centrality (0.070) - this node is a cross-community bridge._
- **Should `intake.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06265984654731457 - nodes in this community are weakly interconnected._