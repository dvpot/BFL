# Status

15m resolution; 4h study windows; BTC/USDT spot; UTC. ChatGPT primary; Codex not connected. Methodology v0.2. First evaluation checkpoint: 30 days; extensions permitted after review.

## Verified state — 2026-12-08
- Public repository confirmed through GitHub metadata. Deployment run [48062837787](https://github.com/dvpot/BFL/actions/runs/48062837787) succeeded for initial audited main fdc6b3f399f495658dfa894cae2858752cb16698.
- Owner reports Pages opens and the observed 15m chart updates. Independent access to Pages and Binance market REST was attempted; DNS/network access was unavailable in the execution environment and web retrieval did not return the pages. Real browser integration, CDN loading, upstream REST/WebSocket connectivity and actual recovery remain unverified.
- Cumulative observed/estimated overlay and pooled metrics implemented. Individual completed records remain selectable. Conflicting records for the same window are explicitly excluded from pooled results until a correction-selection policy is approved; no records are deleted.
- Separate exchange-event, receipt and REST candle timestamps; REST close is explicitly identified as a provisional-capable fallback, not a trade.
- 34 deterministic synthetic assertions passed on fetched repository JavaScript using an isolated JS runtime with mock DOM, chart, REST and WebSocket. This is not a real-browser rendering or upstream integration test. Reproduction: `node tests/dashboard.test.js` (Node execution of this test was not independently performed here).
- Research dataset remains empty. Synthetic fixtures exist only in tests and are not indexed. No research forecasts, completed windows, scheduler, sealed store, or trading functionality.

## Follow-up — 2026-12-08
- Deployment [48064751850](https://github.com/dvpot/BFL/actions/runs/48064751850) succeeded for f4848d022a9712fe090cb1f5e70bc3c643d1d216. Repeat isolated JavaScript test: 34/34 passed.
- Repeated direct HTTP attempts from the execution container to Pages and Binance market-data ping failed during DNS resolution; web retrieval also failed. No usable Binance connector was returned by the ChatGPT plugin catalog search. A Python SDK would not fix DNS failure. No market data acquired.
- Existing Pages workflow now runs the synthetic tests under Node 22 before publishing, including test-only changes. A successful new workflow run must be verified separately. No schedules or external data access added.

## Next
1. Reproduce test suite in Node and verify actual chart library rendering, network reconnect and recovery in a network-enabled browser.
2. Acquire only pre-cutoff Binance historical input for the first fixed retrospective window in [RETROSPECTIVE_PLAN.md](RETROSPECTIVE_PLAN.md); create estimates before retrieving target candles, then validate, score and publish the completed record. If source access is unavailable, keep the window pending and report the blocker; do not fabricate a record.
3. Check the deployed dashboard with real completed historical records and assess cumulative metrics.
4. Prospective study remains disabled until sealed storage, independent pre-window commitments and delayed disclosure are independently verified.
