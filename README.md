# Quota Pulse · 额度脉搏

Independent open-source Magpie page plugin, Windows-first. Public Codex/Claude quota-reset announcements, original-source links, historical gaps and **low-confidence** next-date estimates. Kimi, Grok and DeepSeek official policy references are included, not live history. It does not access accounts, credentials, messages, Magpie's gateway, or spend model credits.

## Install
Magpie → Plugins → Discover → search **magpie-quota-pulse**, or open plugin install and enter `github:hawchou1995/magpie-quota-pulse`. This is an independent, unreviewed community plugin. GitHub indexing can take time. The local service binds only to 127.0.0.1:19183; select another valid free port in the plugin's own settings if it conflicts. No separate console or runtime downloads beyond Magpie's own Bun host.

## Data & attribution
- Public Codex/Claude data via [Retro AI Tracker API](https://retroaitracker.com/api), [Codex](https://retroaitracker.com/codex-resets), [Claude](https://retroaitracker.com/claude-resets), CC BY 4.0. We filter, normalize, deduplicate and calculate our own estimates. Original posts belong to their respective authors; no text copied from X posts. Third-party indexed completion is not a personal account confirmation.
- Rule summaries independently authored from linked official help pages, marked by verification date. No affiliation with any vendor. Direct X access may require credentials; no circumvention or scraping. No live history feed for Kimi/Grok/DeepSeek yet.
- Refresh every 10 min while host runs (API cache 5 min); stale data retained in memory, bundle fallback on restart. Rate limits & network failures back off. Estimates use the latest six distinct completed days in the past 90 days, at least five and a recent completed record; observed gap range is displayed — not a guaranteed schedule. Banked, pending and policy events do not count.
- Data never gets sent to a model. Public source GET requests contain no user-specific data. Only read-only public HTML is exposed on loopback.

## Development
`node --test test/*.test.mjs` (Node 22+); `bun test`; `node serve.mjs` for local development. Use an isolated Magpie HOME to install; production plugin installation can restart the host, so do not interrupt active requests.

MIT source code; third-party data CC BY 4.0. Not a fork or derivative of ResetBell.
