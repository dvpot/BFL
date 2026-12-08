# Continuation point

Repository: https://github.com/dvpot/BFL

Read README.md, AGENTS.md, docs/PROJECT_INSTRUCTIONS.md, docs/METHODOLOGY.md, docs/STATUS.md, docs/RETROSPECTIVE_PLAN.md, site/README.md and site/data/FORMAT.md. Check current main and existing records rather than relying on past chat.

## CONTINUATION POINT
1. Dashboard cumulative overlay, complete AI/naive metrics and synthetic validation are implemented. Run `node tests/dashboard.test.js` and verify real chart rendering, REST history, WebSocket observations, reconnect/gap recovery, stale behavior, source timestamps and error handling in a network-enabled browser. The prior 34 mock assertions passed; do not treat them as end-to-end tests.
2. Start the fixed historical sample in docs/RETROSPECTIVE_PLAN.md when input access is available, using only cutoff-eligible data. First window remains pending. Do not substitute synthetic values or publish an unvalidated record.
3. Verify current Pages deployment independently when possible. Owner reports site opens and observed chart updates. Verify cumulative overlay with actual completed records once available.
4. Evaluate sealed storage and independently timestamped commitments for a possible future blind study; do not start prospective runs or schedules until prerequisites are verified. No ongoing future price signals or trading.
5. ChatGPT handles research and implementation. Ask for Codex only if a technical blocker warrants it and the owner approves.
