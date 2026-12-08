# Methodology v0.2

## Study design
BTC/USDT spot, source: public Binance market data only (no account or trading endpoints); 15-minute candles, UTC, six non-overlapping four-hour windows per day anchored at 00, 04, 08, 12, 16 and 20 UTC. The first evaluation checkpoint is 30 days (180 windows and 2,880 candles if complete), not a hard stop. Further checkpoints may extend the study, preserving all previous records. Each candle consists of open/high/low/close (OHLC); observed data also includes volume. Store timestamps as integer Unix seconds. Market quotes are in USDT, not USD.

Retrospective phase: select historical windows and fixed data cutoffs; make estimates from the supplied historical inputs only, and mark retrospective records explicitly. Model pretraining knowledge and unverified source timestamps can introduce hindsight bias; this is not proof of prospective predictive skill.

A prospective blind study is a future research option only. Before activation, verify a durable sealed store outside the accessible repository, server-observed pre-window commitment timestamps, delayed disclosure after window end, and data-cutoff provenance. Hash commitments alone do not hide low-entropy price estimates; any future commitment design needs random salt and an audited disclosure process. Do not publish future or active estimates. If the infrastructure is unavailable, remain retrospective. Do not backfill a missed prospective window.

## Data
The browser dashboard loads observed 15m candles through public REST and receives ongoing observed kline and trade events through public WebSocket streams. On reconnect, reconcile from REST; distinguish provisional live candles from finalized historical observations. Dashboard observations are not the evaluation archive. Use finalized REST candles for scoring. The public repository/site must never contain secrets or unreleased estimates.

Record source, acquisition timestamp, observation timestamp, cutoff, model version (or unknown), methodology version, missing data and limitations. Use consistent observed OHLC from the selected venue and finalized candles only for scoring. For research features, historical OHLCV, macroeconomic releases, public institutional and network data, and dated news may be used when proven available at cutoff. Avoid sources with unknown release times. Never fill missing numbers by guessing.

## Evaluation
Use matched timestamps. Baseline: constant price equal to last finalized close before cutoff; optionally separately preregister moving-average and drift baselines. Compare close MAE, RMSE, MAPE, direction agreement (sign of close minus open, including zero), high/low MAE, range coverage (actual high <= estimated high and actual low >= estimated low), and error by horizon 1–16. Report sample size and missing windows. Evaluate all methods on identical windows; no cherry-picking. A retrospective experiment is subject to look-ahead bias; overlapping market regimes imply non-independent samples.

## Record integrity
Use one new immutable-by-policy JSON record per completed window under site/data/windows/ with a unique UTC-based ID. Never edit/delete old records, force-push or silently change model outputs. A correction is a new record referring to the superseded ID, and does not replace the original. Git history is auditable but not tamper-proof; repository owners can rewrite it. No claims of cryptographic immutability until independently verified. Only approved completed records enter the dashboard index; no active predictions, keys, account data or private notes in the site directory.
