# BTC Forecast Lab (BFL)

A research-only experiment comparing AI-generated BTC/USDT OHLC estimates against observed spot market candles and simple baselines. No orders, account access, investment recommendations, trading signals or real-money activity.

- Market: BTC/USDT spot; one consistent public market-data source.
- Resolution: 15 minutes; 16 candles per four-hour research window; UTC.
- Initial evaluation checkpoint: 30 days (180 windows, 2,880 possible candles, excluding missed windows). The study may continue beyond the checkpoint after review.
- ChatGPT is the primary research and engineering agent. Codex is optional for technical review or implementation only if explicitly authorized.
- Only completed research windows are published. No backdating or overwriting. The historical sample is paused, not a prerequisite or a recurring task. Current observed market research includes contemporaneous macroeconomic, institutional, technical and news evidence.

See [methodology](docs/METHODOLOGY.md), [agent rules](AGENTS.md), [project prompt](docs/PROJECT_INSTRUCTIONS.md), [handoff](docs/BOOTSTRAP.md), and [dashboard](site/README.md).

Status: single cumulative chart without per-window views, automatic completed-record refresh and full AI/naive metrics implemented; 39 synthetic assertions passed. Two completed retrospective windows (32 matched candles) are recorded; public Binance Spot klines plugin access verified. No prospective study or research scheduler has been started. See [paused retrospective sample](docs/RETROSPECTIVE_PLAN.md), [archive integrity](docs/ARCHIVE_INTEGRITY.md) and [status](docs/STATUS.md). Repository visibility is public. The owner reports the [GitHub Pages dashboard](https://dvpot.github.io/BFL/) opens and its chart updates. Historical candles use REST; observed candles and last-trade price use public WebSocket streams. Independent browser integration and recovery tests remain pending.
