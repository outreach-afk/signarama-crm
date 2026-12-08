# Signarama Corona CRM: notes for AI sessions

Save tokens: read the code map before opening files.
- `graphify-out/GRAPH_REPORT.md` = map of the code (communities, central files). Built with Graphify (pip package `graphifyy`, AST only, no API cost).
- Ask the map instead of grepping: `graphify explain "useLeads"`, `graphify path "TodayClient" "cadence"`.
- After code changes: `graphify update . && graphify cluster-only . --no-label --no-viz` (free), commit `graphify-out/GRAPH_REPORT.md` and `graph.json`.
- Install in a fresh container: `pip install graphifyy --break-system-packages`.

Project notes live in the claude.ai Project "Reports - Agent" (signarama-crm/*.md) and Obsidian. Read Lessons Learned before changing sync, auth or messaging.
