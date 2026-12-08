# Completed window record format

Index: {"schema_version":1,"windows":["YYYYMMDDTHHMMZ-retro"]}. Each ID references windows/<id>.json. The initial array is empty.

Each record requires schema_version=1, id, kind="retrospective", symbol="BTCUSDT", interval_seconds=900, window_start, window_end (Unix seconds), data_cutoff, created_utc, model, methodology_version, sources, limitations, baseline_close, actual and estimated. Each series is an array of 16 objects with time/open/high/low/close (positive finite numbers), actual may include volume. Times exactly match the 15-minute intervals in the window. window_start is divisible by 14400, end=start+14400. Both series are for completed windows only. No forecast data from an ongoing or future window may be stored under site/ or in accessible repository files. Store data lineage and any corrections as additional records. Do not add fabricated examples to the dashboard index.
