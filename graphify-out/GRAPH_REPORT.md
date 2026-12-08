# Graph Report - signarama-crm  (2026-12-08)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 588 nodes · 1478 edges · 28 communities (16 shown, 12 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 4 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `a25c91df`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Community 0
- Community 1
- Community 2
- Community 3
- Community 4
- Community 5
- Community 6
- Community 7
- Community 8
- Community 9
- Community 10
- Community 11
- Community 12
- Community 13
- Community 14
- Community 15
- Community 16
- Community 17
- Community 18
- Community 19
- Community 20
- Community 21
- Community 22
- Community 23
- Community 24
- Community 25
- Community 26
- Community 27

## God Nodes (most connected - your core abstractions)
1. `createClient()` - 39 edges
2. `next` - 36 edges
3. `LeadDetailClient()` - 35 edges
4. `react` - 32 edges
5. `adminDb()` - 29 edges
6. `useTeam()` - 28 edges
7. `TodayClient()` - 26 edges
8. `LeadsClient()` - 21 edges
9. `fullName()` - 20 edges
10. `DashboardClient()` - 18 edges

## Surprising Connections (you probably didn't know these)
- `editValue()` --calls--> `fullName()`  [EXTRACTED]
  app/(dashboard)/pipeline/PipelineClient.tsx → lib/leads.ts
- `save()` --calls--> `createClient()`  [EXTRACTED]
  app/(dashboard)/settings/SettingsClient.tsx → lib/supabase/client.ts
- `handleLogin()` --calls--> `createClient()`  [EXTRACTED]
  app/(auth)/login/LoginClient.tsx → lib/supabase/client.ts
- `signOut()` --calls--> `createClient()`  [EXTRACTED]
  app/(auth)/pending/PendingClient.tsx → lib/supabase/client.ts
- `handleRegister()` --calls--> `createClient()`  [EXTRACTED]
  app/(auth)/register/RegisterClient.tsx → lib/supabase/client.ts

## Import Cycles
- None detected.

## Communities (28 total, 12 thin omitted)

### Community 0 - "Community 0"
Cohesion: 0.05
Nodes (47): LoginClient(), handleLogin(), instant, LoginPage(), Page(), PendingClient(), signOut(), instant (+39 more)

### Community 1 - "Community 1"
Cohesion: 0.07
Nodes (47): ACTIVITY_ICONS, fullName(), LeadDetailClient(), logTouch(), saveLead(), timeSince(), instant, LeadDetailPage() (+39 more)

### Community 2 - "Community 2"
Cohesion: 0.07
Nodes (53): maxDuration, POST(), maxDuration, POST(), DM_COLOR, pending, SizePills(), Any (+45 more)

### Community 3 - "Community 3"
Cohesion: 0.06
Nodes (47): DashboardClient(), runSync(), daysAgo(), fmt(), fullName(), PipelineFunnel(), SourceBadge(), SourcePanel() (+39 more)

### Community 4 - "Community 4"
Cohesion: 0.07
Nodes (42): Any, context(), maxDuration, nextAsk(), POST(), template(), GET(), maxDuration (+34 more)

### Community 5 - "Community 5"
Cohesion: 0.07
Nodes (39): CalendarClient(), CH_COLOR, key(), CalendarPage(), Page(), money(), PipelineClient(), editValue() (+31 more)

### Community 6 - "Community 6"
Cohesion: 0.08
Nodes (33): POST(), GET(), anthropic(), GET(), gmail(), mask(), maxDuration, ringcentral() (+25 more)

### Community 7 - "Community 7"
Cohesion: 0.12
Nodes (29): GET(), GET(), maxDuration, GET(), maxDuration, POST(), channelFor(), mergeRevscaleTags() (+21 more)

### Community 8 - "Community 8"
Cohesion: 0.10
Nodes (24): getGmailToken(), makeRaw(), POST(), instant, SettingsPage(), CalendarFeed(), Connections(), Diag (+16 more)

### Community 9 - "Community 9"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 10 - "Community 10"
Cohesion: 0.11
Nodes (18): dependencies, lucide-react@^1.66.0, next@16.4.4, @radix-ui/react-dropdown-menu@^2.2.1, @radix-ui/react-popover@^1.3.1, @radix-ui/react-separator@^1.2.0, @radix-ui/react-tooltip@^1.4.1, react@19.3.0 (+10 more)

### Community 11 - "Community 11"
Cohesion: 0.12
Nodes (16): eslintConfig, devDependencies, eslint@^9, eslint-config-next@16.4.4, @tailwindcss/turbopack@^4, @types/node@^20, @types/react@^19, @types/react-dom@^19 (+8 more)

### Community 12 - "Community 12"
Cohesion: 0.17
Nodes (11): clsx@^2.1.1, @hookform/resolvers@^7.0.1, sonner@^2.0.8, zod@^4.6.7, name, private, version, clsx (+3 more)

### Community 14 - "Community 14"
Cohesion: 0.40
Nodes (5): scripts, build, dev, lint, start

### Community 16 - "Community 16"
Cohesion: 0.50
Nodes (3): tailwindcss@^4, tailwindcss, config

### Community 17 - "Community 17"
Cohesion: 0.50
Nodes (3): Deploy on Vercel, Getting Started, Learn More

## Knowledge Gaps
- **1 isolated node(s):** `RFC-2047`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 172 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **12 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `Community 6` to `Community 0`, `Community 1`, `Community 2`, `Community 3`, `Community 4`, `Community 5`, `Community 7`, `Community 8`, `Community 10`, `Community 12`?**
  _High betweenness centrality (0.214) - this node is a cross-community bridge._
- **What connects `RFC-2047` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Community 0` be split into smaller, more focused modules?**
  _Cohesion score 0.0525879917184265 - nodes in this community are weakly interconnected._
- **Why does `react` connect `Community 0` to `Community 1`, `Community 2`, `Community 3`, `Community 4`, `Community 5`, `Community 8`, `Community 10`, `Community 12`, `Community 13`?**
  _High betweenness centrality (0.098) - this node is a cross-community bridge._
- **Should `Community 1` be split into smaller, more focused modules?**
  _Cohesion score 0.06746031746031746 - nodes in this community are weakly interconnected._
- **Why does `createClient()` connect `Community 0` to `Community 1`, `Community 2`, `Community 3`, `Community 5`, `Community 8`?**
  _High betweenness centrality (0.065) - this node is a cross-community bridge._
- **Should `Community 2` be split into smaller, more focused modules?**
  _Cohesion score 0.0726775956284153 - nodes in this community are weakly interconnected._