# Continuation point

Repository: https://github.com/dvpot/BFL
Dashboard: https://dvpot.github.io/BFL/

Read README.md, AGENTS.md, docs/PROJECT_INSTRUCTIONS.md, docs/METHODOLOGY.md, docs/STATUS.md, docs/ARCHIVE_INTEGRITY.md and site/README.md. Check current main and archive rather than relying on past chat.

## CONTINUATION POINT
1. Historical sample is paused after two windows. Do not automatically continue the November sample or fabricate retrospective predictions. Retain both existing records and their provenance unchanged.
2. Review current observed BTC market, broad market conditions, macroeconomic and institutional releases, on-chain data, public market statistics, relevant news and security developments when available. Verify sources and timestamps; report facts, uncertainty and changes since previous observation, without forward price signals or trading instructions.
3. Maintain the single cumulative chart (no per-window selector), observed REST/WebSocket feed, completed-record overlay and metrics. Verify network recovery, cumulative history, refresh, source timestamps, actual browser rendering and CI/deployment when possible. Existing mock tests are not real-browser tests.
4. Enforce append-only archive policy: check historical JSON blobs, keep published index prefix, never modify/delete/rename original records. New corrections are separate records. See docs/ARCHIVE_INTEGRITY.md. Report actual ruleset/branch protection status.
5. Any future prospective educational study requires verified sealed storage outside the public repository, independent pre-window timing and delayed release after the window closes. No live or active forward price estimates or scheduler enabled. The 30-day evaluation checkpoint is not a prerequisite or a hard stop.
6. ChatGPT is the sole default agent; Codex only with explicit authorization for technical review/implementation.
