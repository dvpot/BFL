# Initial retrospective sample plan

Registered during the 2026-12-08 continuation, before any target-period market data were retrieved in this session. This is a fixed historical sample selection rule, **not** a prospective commitment or a claim of model blindness.

## Selection
Use the 30 complete UTC calendar days immediately preceding the UTC date of this continuation (2026-12-08), from 2026-11-08T00:00:00Z inclusive to 2026-12-08T00:00:00Z exclusive. This yields 180 scheduled non-overlapping windows and 2,880 expected 15-minute candles. Process windows in ascending UTC order without selecting by outcome. First window: 2026-11-08T00:00:00Z–2026-11-08T04:00:00Z, cutoff 2026-11-08T00:00:00Z. Sample selection does not change methodology v0.2.

## Execution and leakage controls
- Obtain finalized Binance BTCUSDT spot OHLCV ending before cutoff, initially requesting the preceding 500 15m candles when available; verify continuity, symbol/source, interval, OHLC, volume and timestamps. A candle ending at cutoff is eligible only if its close timestamp precedes cutoff. Record acquisition time separately; archived availability at historical cutoff is not independently attested by later retrieval.
- Use only input data with appropriate cutoff provenance. Exclude unsupported auxiliary data. Record omitted inputs, features, actual creation time and limitations. Freeze the retrospective estimate and naive baseline before retrieving target candles in the session; this reduces explicit session leakage, not pretraining hindsight bias.
- Retrieve finalized target OHLCV for exactly the 16 timestamps only after the estimate is fixed, validate and compute matched metrics, then publish the completed record and index atomically where possible.
- Keep blocked/unavailable windows explicitly accounted for; do not fabricate prices or mark a temporary access failure as an evaluated window. Do not silently replace the sample. Count unrepresented windows against the 180 planned windows in checkpoint reporting.
- No future or active estimates, automated research schedule or trading. Actual outputs are retrospective research only. Synthetic fixtures must never enter the public research index.

## Current state
First window completed after the owner enabled the Binance ChatGPT plugin. The sample selection was registered before observing market outcomes. Historical input and target responses were retrieved separately through public Binance Spot klines with explicit time bounds; the retrospective estimate was frozen before the target query. Raw input/target responses and frozen estimate are preserved under research/. The second window was completed using the same acquisition/freeze/scoring sequence. Its input overlap agrees exactly with the first target archive. Current progress: 2/180 windows, 32/2880 matched candles. Next cutoff: 2026-11-08T08:00:00Z. The remaining 178 windows are pending; no prospective study.

The 30-day checkpoint is an evaluation milestone, not a mandatory prerequisite for considering a separately verified prospective educational study. Methodology v0.2 still prohibits public active/future estimates and prospective activation before verification of its prerequisites. The historical sample selection and next cutoff remain unchanged.

## Scope update — 2026-12-08
The owner has paused routine historical backfill. Preserve the registered sample definition and both existing records; the remaining 178 windows are not an active queue. Resume only by separate explicit research request. Do not manufacture retrospective predictions as a substitute for an unverified prospective study. The initial 30-day evaluation milestone is not a mandatory historical backfill requirement.
