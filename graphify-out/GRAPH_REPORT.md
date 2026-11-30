# Graph Report - tubix  (2026-11-30)

## Corpus Check
- 8 files · ~4,094 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 2 file(s) not represented in the graph (top: (none) 2)

## Summary
- 27 nodes · 26 edges · 7 communities (3 shown, 4 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `1d6d80f3`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- worker.js
- TUBIX
- TUBIX — правила проєкту
- update-graph.sh

## God Nodes (most connected - your core abstractions)
1. `fetch()` - 7 edges
2. `TUBIX — правила проєкту` - 3 edges
3. `TUBIX` - 3 edges
4. `chatIds()` - 2 edges
5. `clean()` - 2 edges
6. `hookSecret()` - 2 edges
7. `json()` - 2 edges
8. `text()` - 2 edges
9. `tg()` - 2 edges
10. `Робить graphify-out/graph.html сірим з темними крапками. Запускати після…` - 1 edges

## Surprising Connections (you probably didn't know these)
- None detected - all connections are within the same source files.

## Import Cycles
- None detected.

## Communities (7 total, 4 thin omitted)

### Community 0 - "worker.js"
Cohesion: 0.39
Nodes (8): ALLOWED_ORIGINS, chatIds(), clean(), fetch(), hookSecret(), json(), text(), tg()

### Community 1 - "TUBIX"
Cohesion: 0.50
Nodes (3): TUBIX, Граф проєкту, Заявки в Telegram

### Community 5 - "TUBIX — правила проєкту"
Cohesion: 0.50
Nodes (3): TUBIX — правила проєкту, Граф проєкту (graphify) — постійне правило, Стиль

## Knowledge Gaps
- **4 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Not enough signal to generate questions. This usually means the corpus has no AMBIGUOUS edges, no bridge nodes, no INFERRED relationships, and all communities are tightly cohesive. Add more files or run with --mode deep to extract richer edges._