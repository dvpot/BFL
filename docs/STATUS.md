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

## First historical research record — 2026-12-08
- Owner installed the Binance ChatGPT plugin. Verified public spot klines access with explicit start/end times; no account, keys or trading operations. Direct container DNS and real browser integration remain unverified, but historical data acquisition is no longer blocked.
- CI/CD run [48066178903](https://github.com/dvpot/BFL/actions/runs/48066178903) succeeded for 16db3b7c78e70e0b60593051ff433a795709d283. Repeated 34 isolated JS assertions passed after the first record was prepared.
- First retrospective record: [20261108T0000Z-retro](../site/data/windows/20261108T0000Z-retro.json), 2026-11-08 00:00–04:00 UTC. Validated 500 pre-cutoff inputs and 16 target candles. Input archive, frozen estimate and target response are stored under research/. Estimate fixed in Git object 817d4227e7fd92b612b6a1be90ec33b459c1425b at 2026-12-08T13:16:02.983Z, then target acquired at 2026-12-08T13:16:29.267Z. This sequencing is not a prospective timestamp commitment.
- AI close MAE 100.72 USDT; naive 81.07 USDT; AI error 24.24% higher. AI RMSE 117.77 vs naive 94.41. Preserve all results, including underperformance. Single-window result is descriptive only. The AI estimate was a documented judgmental point-path heuristic, not a calibrated predictive model.
- Sample progress: 1/180 windows, 16/2880 matched candles. 179 windows remain unrepresented. No prospective study or research scheduler enabled.

## Second historical research record — 2026-12-08
- Previous deployment [48068516720](https://github.com/dvpot/BFL/actions/runs/48068516720) succeeded for f7f8ca5ace3c27f325ee6c487bec4cc26d62030e.
- Completed [20261108T0400Z-retro](../site/data/windows/20261108T0400Z-retro.json), 2026-11-08 04:00–08:00 UTC. Validated 500 input and 16 target spot klines, with exact agreement between the final 16 input rows and the first window's archived target. Estimate frozen in Git object 9da4b67e914a7ddbe799eb716e79965a84cb862a at 2026-12-08T13:28:01.265Z; target retrieved at 2026-12-08T13:28:22.825Z. Prior retrospective error metrics were not used as historical features. OHLCV-only judgmental heuristic; not calibrated.
- Window close MAE: AI 39.87 vs naive 60.85 USDT. RMSE: AI 50.35 vs naive 73.71 USDT.
- Pooled 32 matched candles: MAE AI 70.29 vs naive 70.96; RMSE AI 90.57 vs naive 84.69 USDT. One MAE win per method; descriptive only, no skill claim.
- Record/index/provenance verified from Git; previous record blob unchanged; 34/34 mock assertions passed again. Progress: 2/180 windows, 32/2880 candles. Real browser integration remains unverified.

## Unified dashboard — 2026-12-08
- Previous deployment [48070695395](https://github.com/dvpot/BFL/actions/runs/48070695395) succeeded for 7d02081de18c1e8233f9790a22526a8b8212f0ca.
- Owner requested one permanent chart rather than separate per-window views. Removed the View selector. All eligible completed records and recent market observations remain loaded on one price/time scale. Latest market and Fit all history change only the visible range. Default viewport is the most recent 96 market candles when available. Newly published completed records are appended by a 60-second browser index refresh without switching views or resetting the visible range. Refresh errors retain cached records; missing or conflicting records are flagged.
- 39/39 deterministic mock assertions passed after fetching the revised code from Git. Both actual repository records validate and combine into 32 archived actual and 32 estimated candles without duplicate timestamps. Real-browser rendering, upstream REST/WebSocket recovery, and post-deployment interaction remain unverified. The market history between the 500-candle recent REST snapshot and archived research windows may be incomplete; no fabricated candles fill that interval.
- No new research window created during this UI-focused continuation. Sample progress remains 2/180; next historical window unchanged.
- Owner asked about real-time +4h estimates. Under methodology v0.2 the 30-day checkpoint is not a prerequisite for considering a separate prospective study. The public dashboard must not display estimates for active or future windows. Any prospective educational evaluation would require verified sealed storage, independent pre-window timing, delayed disclosure and cutoff provenance; these prerequisites are not verified. No prospective run, active estimate or research scheduler created.

## Next
See the current scope revision below.

## Scope revision — 2026-12-08
- Owner requested an end to automatic historical backfill and one continuous chart. Historical sample paused at 2/180; no new historical estimates created. The two records and six provenance files are retained unchanged.
- Current work: comprehensive observed market research, cumulative chart maintenance, archive integrity and evaluation infrastructure. Prospective study remains inactive; only completed estimates are public. No real-money or trading signals.
- GitHub metadata showed public main and protected=false at anchor 87699a252e2c80fb0b43a300d5f2ff4e91c49d89. Archive verification code and CI checks prepared; branch rules must be configured by owner. CI and real browser behavior require confirmation. Do not call the archive immutable in the absolute sense.
- Next: verify archive CI; configure main protection/rulesets; verify observed chart and data continuity. Any separate blind educational study requires verified storage and delayed disclosure. No mandatory historical backfill or new schedule.
