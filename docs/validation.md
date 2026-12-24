# Validation (Windows, 2026-12-24)
- Actual Magpie 0.1.7458 on Windows, independent HOME/XDG config, isolated gateway 127.0.0.1:19185 and web UI :19184, page service :19183; no accounts configured in sandbox, production gateway :3425 untouched.
- Installed from local folder using Magpie CLI, page sidebar appeared; clicked plugin, Codex and Claude live feeds loaded with original-source links and source attribution; Kimi official-only state explicitly showed insufficient history; switched dark/light. Validated HTML escaped untrusted text and HTTP methods/host checks through tests.
- IDE service test was sandbox Magpie Web, not Windows native desktop executable installation. macOS/Linux runtime only via CI; native desktop not yet tested.
- Actual public data source checked on 2026-12-24; predictions are low confidence, no guarantee. No direct X API credential or hidden access.
