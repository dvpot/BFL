# Read-only research dashboard

Serve this directory with a local static HTTP server, e.g. from the repository root: python -m http.server 8000 --bind 127.0.0.1 --directory site . Then visit http://127.0.0.1:8000/ . No account or credentials needed. Browser loads pinned Lightweight Charts 5.0.9 from a CDN and observed BTCUSDT 15m OHLC from the public market-data-only REST endpoint. Polling every 10 seconds is near-real-time, not tick-by-tick. Network/CORS/geographical restrictions may prevent fetching; do not bypass restrictions. Last successful update is displayed; failed updates are flagged stale. Browser and upstream tests pending.

Actual candles are filled green/red; completed research estimates use blue/orange outlined candles on the same price/time axes. Historical windows are selected from the index and their actual candles are loaded from the record. No active/future estimates are loaded or displayed. The initial index is empty; no invented prices. The page has no order, wallet, account or signal features.

GitHub Pages supports publishing from a branch root or /docs, or via Actions. This project keeps the publishable directory separate (site/). A future reviewed Actions deployment can upload only site/; no workflow is enabled by bootstrap. GitHub Pages may be public even when the repository is private; see https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site. Local preview is the default until approval.

Chart library: TradingView Lightweight Charts, https://tradingview.github.io/lightweight-charts/docs/5.0 ; source: https://developers.binance.com/en/docs/products/spot/rest-api .
