# Quota Pulse implementation plan
1. Red-Green: core normalization, allowlisted sources, sort/dedup, predictions and escaping.
2. Red-Green: public fetch, timeout, size cap, concurrency, stale cache.
3. Red-Green: loopback read-only page service, secure routes, appearance and categories.
4. Package manifest, Magpie bootstrap, official sources, licensed data snapshot, documentation and CI.
5. Run Node/Bun tests, Windows Magpie in sandbox HOME, publish own repo with topic and verify discovery/install. No production restart while PI runs. Review suspicious source URLs, future timestamps, duplicate dates, missing records, offline and port conflicts.