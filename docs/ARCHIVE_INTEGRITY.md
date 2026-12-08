# Archive integrity

The original records, raw observations, source inputs and estimated candles are stored as individual JSON files under `site/data/windows/` and `research/`. The public index is `site/data/index.json`. Existing IDs and file paths are never reused, modified, renamed or deleted. Add new records with unique IDs. Corrections retain the original and refer to it from a new record; the original index is an exact prefix of its successor.

## Enforcement
`node tools/check-archive.js <previous-commit-sha>` compares Git blob IDs for all existing JSON files under these archive paths and checks the index prefix, ID validity and indexed record existence. It always compares against anchor 87699a252e2c80fb0b43a300d5f2ff4e91c49d89 as well. The CI workflow checks against the previous push commit or the PR base. Pages deployment also runs the check; a violation fails deployment. A missing base fails closed. The synthetic tests are `node tests/archive.test.js`.

The anchor protects the two records and six provenance files existing on 2026-12-08. It does not by itself cover future records; comparing every later change against its previous accepted base is required. Git history and CI checks are tamper-evident within their assumptions, not WORM storage. A repository administrator can bypass or change rules and workflows. A failed push check does not undo a direct push.

## Owner configuration (not yet performed)
Settings > Rules > Rulesets: target main; require pull requests and the Archive integrity check, block force pushes and deletions, and limit bypass as appropriate. Ensure the workflow cannot be bypassed or modified without review. The GitHub connector cannot apply these settings. Verify exact settings after configuration. For stronger guarantees use an independent external immutable archive or independently timestamped commitments. Public files must contain only completed study records; no readable future estimates or secrets.
