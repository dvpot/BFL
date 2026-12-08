# Read-only research dashboard

Local preview from repository root: `python -m http.server 8000 --bind 127.0.0.1 --directory site`. Open http://127.0.0.1:8000/. No account or credentials required.

Browser loads pinned Lightweight Charts 5.0.9 from CDN. Observed BTCUSDT spot 15m history: public REST, latest 500 candles at startup and after reconnect; earlier history can be added later. Observed kline and aggregate-trade streams: public market-data WebSocket; candles update at upstream cadence (typically 2 seconds), last observed trade price updates from trade events (display throttled to animation frames). Do not call order/account endpoints. A connection is resynchronized on gaps, reconnect or stale kline feed; during downtime, REST snapshot and explicit stale/disconnected status are shown. A finite 500-candle snapshot does not guarantee recovery of downtime exceeding that window. Network/CORS/region restrictions may prevent access; do not bypass restrictions. Browser and upstream testing pending.

Completed estimates: blue/orange outlined candles on the same price/time axes in selected completed-window view. No active/future estimates are loaded or displayed. Index initially empty. The recent market view and completed window view remain separate; cumulative overlay across all windows is a future improvement.

Publication: the repository is public, and the owner reports https://dvpot.github.io/BFL/ opens and receives observed chart updates. The workflow publishes site/ via GitHub Actions. Independent browser, reconnection and end-to-end tests remain pending. No secrets or unreleased estimates may enter the public repository or site.

Sources: https://developers.binance.com/en/docs/products/spot/rest-api ; https://developers.binance.com/docs/binance-spot-api-docs/web-socket-streams ; https://tradingview.github.io/lightweight-charts/docs/5.0 ; https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site .
