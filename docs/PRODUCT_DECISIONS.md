# Approved product decisions — Ghazal Serve

**Recorded:** 2026-12-26 (stakeholder recommendations incorporated into documentation).

These decisions govern implementation phases after documentation approval. They supersede tentative “open questions” in earlier draft sections unless a row below explicitly notes remaining verification.

| Topic | Decision | Implementation notes |
|-------|----------|----------------------|
| **Ghazal cloud hostname** | Use a **configurable Ghazal API base URL** | Do not hardcode a single production hostname in source. Today `config.js` uses `CLOUD_SUFFIX = '.posnic.io'` and shop-code URL shaping; Ghazal builds should introduce explicit configuration (build-time and/or per-shop pinned URL) while keeping LAN discovery behavior until Ghazal specifies otherwise. |
| **`/captain/v1` API paths** | **Keep existing API paths initially** | Client continues calling `/api/captain/v1/*` and legacy `/api/sales/*`, `/api/items/*` as today. Renaming routes is out of scope until Ghazal server provides aliases or a migration window. |
| **Monetary unit** | **Display Toman** in the UI; **preserve backend units** until verified | No client-side Rial↔Toman conversion until Ghazal POS documents stored minor units, symbols, and any server-side display hints. Use `CaptainMoney` / branch settings as today; add display policy only after backend confirmation. |
| **Android / iOS bundle ID** | Use **new Ghazal identifiers** | Replace `com.posnic.captain` / `appName: Captain` for Ghazal retail releases. Exact IDs (e.g. `ir.ghazal.serve`) to be chosen before store submission; expect clean install, not in-place upgrade from Captain. |
| **Language** | **Persian-only user interface** | Production Ghazal Serve: `fa-IR`, RTL, no end-user language picker. Remove or hide multilingual UI; retain translation machinery internally if useful for development. |
| **Voice / transcription** | **Investigate Persian support**; **do not remove** existing functionality | Keep `speech.js`, voice order, kitchen audio, `/sales/transcribe`, Capacitor speech plugin until Ghazal server/device capability is known. Persian UX may be partial at first; feature flags only with explicit opt-in per `AGENTS.md`. |
| **Legal receipt requirements** | **Keep configurable**; **verify Iranian requirements** | Receipt layout and mandatory fields remain server- and shop-driven where possible (`/captain/v1/bill`, print flows). Product/legal review for Iran before mandating client copy; do not strip compliance hooks for other markets without approval. |
| **AGPL distribution** | **Preserve license obligations and attribution** | Retain AGPL-3.0, provide source per license, keep third-party notices. Ghazal branding does not remove legal or open-source attribution blocks. |

## Remaining verification (not blocking documentation)

| Item | Owner / action |
|------|----------------|
| Exact Ghazal API base URL scheme and discovery JSON | Ghazal backend team + Phase 8 staging |
| Backend minor unit (Rial vs Toman) and `currencyDigits` | Ghazal POS + Phase 6 |
| Final `appId` / signing identity | Ghazal release engineering |
| Iranian receipt mandatory fields | Legal / product + server templates |
| Persian ASR quality on target devices | Phase 6/8 investigation |

## References

- `PROJECT_OVERVIEW.md` — vision and scope  
- `ARCHITECTURE.md` — API and `config.js`  
- `LOCALIZATION_FA_IR.md` — Persian-only and currency  
- `BRANDING_GUIDELINES.md` — native app identity  
- `IMPLEMENTATION_ROADMAP.md` — phased work  
- `DEVELOPMENT_GUIDELINES.md` — agent rules  