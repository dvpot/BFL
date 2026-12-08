# BTC Forecast Lab (BFL)

A research-only experiment comparing AI-generated BTC/USDT OHLC estimates against observed spot market candles and simple baselines. No orders, account access, investment recommendations, trading signals or real-money activity.

- Market: BTC/USDT spot; one consistent public market-data source.
- Resolution: 15 minutes; 16 candles per four-hour research window; UTC.
- Initial evaluation checkpoint: 30 days (180 windows, 2,880 possible candles, excluding missed windows). The study may continue beyond the checkpoint after review.
- ChatGPT is the primary research and engineering agent. Codex is optional for technical review or implementation only if explicitly authorized.
- Only completed research windows are published. Unreleased forecasts must remain inaccessible until the entire window closes; no backdating or overwriting.

See [methodology](docs/METHODOLOGY.md), [agent rules](AGENTS.md), [project prompt](docs/PROJECT_INSTRUCTIONS.md), [handoff](docs/BOOTSTRAP.md), and [dashboard](site/README.md).

Status: bootstrap; the dataset is empty, no study runs or scheduler have been started, and no site has been published. The owner approved a public repository and public read-only GitHub Pages dashboard. Actual visibility and Pages settings still need to be changed in GitHub. Historical candles use REST; observed candles and last-trade price use public WebSocket streams. Browser integration and deployment require verification.
