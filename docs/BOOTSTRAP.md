# Continuation point

Repository: https://github.com/dvpot/BFL

Read README.md, AGENTS.md, docs/PROJECT_INSTRUCTIONS.md, docs/METHODOLOGY.md, docs/STATUS.md, docs/RETROSPECTIVE_PLAN.md, site/README.md and site/data/FORMAT.md. Check current main and existing records rather than relying on past chat.

## CONTINUATION POINT
1. Dashboard unified cumulative chart (no per-window selector), complete AI/naive metrics and synthetic validation are implemented. Latest market / Fit all history are zoom-only controls; the completed index refreshes every 60 seconds. The Pages CI test-and-deploy run 48066178903 succeeded. Verify real chart rendering, REST history, WebSocket observations, reconnect/gap recovery, stale behavior, source timestamps and error handling in a network-enabled browser. The revised 39 mock assertions passed; do not treat them as end-to-end tests.
2. Continue the fixed historical sample in docs/RETROSPECTIVE_PLAN.md using the now-verified public Binance Spot klines plugin. First two windows 20261108T0000Z-retro and 20261108T0400Z-retro are complete. Next: 2026-11-08 08:00–12:00 UTC. Use only cutoff-eligible inputs, freeze estimates before retrieving targets, validate and append; do not modify prior records or substitute synthetic values.
3. Verify current Pages deployment independently when possible. Owner reports site opens and observed chart updates. Verify cumulative overlay with the published historical records, zoom controls, and refresh without losing existing records.
4. The owner asked about a future four-hour study. The 30-day retrospective checkpoint is not a prerequisite for considering a separate prospective educational study. Under methodology v0.2, public display is limited to completed windows. Evaluate prerequisites for a possible blind study; do not start prospective runs or schedules until prerequisites are verified. No ongoing future price signals or trading.
5. ChatGPT handles research and implementation. Ask for Codex only if a technical blocker warrants it and the owner approves.
