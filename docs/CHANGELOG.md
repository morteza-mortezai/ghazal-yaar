# Changelog — ghazal yaar documentation

All notable changes to the **ghazal yaar project documentation** are recorded here. Application release versioning remains tied to the upstream Captain lineage (`package.json`, currently **1.3.30**) until the Ghazal fork establishes its own version scheme.

## [Unreleased]

### Added — 2026-12-26 (Phase 6: Persian numbers, currency display, Jalali dates)

- `assets/common/ghazal-format.js`, `assets/common/jalaali.js` (jalaali-js 1.2.8), `assets/common/ghazal-format.css`.
- Persian digits, grouped Toman display (no decimal places), `CURRENCY_ADAPTER` with conversion off until backend verified.
- `GhazalDate` APIs and optional Jalali picker; wired on order history, shifts, sales, payments, thank-you, KOT helpers.
- Tests: `tests/ghazal-format.test.js`; `i18n:audit` excludes technical localization modules.
- Documentation: `LOCALIZATION_FA_IR.md`, `DEVELOPMENT_GUIDELINES.md`, `DECISIONS.md`, `IMPLEMENTATION_ROADMAP.md`.

### Added — 2026-12-26 (Phase 5: RTL implementation)

- `assets/common/rtl.css` linked from all 17 application HTML entry points; document defaults `lang="fa-IR" dir="rtl"`.
- `GHAZAL_APP.bootstrapDocumentLocale()` for early RTL before `I18N` paints.
- Logical layout fixes: KOT sliding panel, floor new-order FAB, requests dock, order-history actions, setup/connection flows, thank-you receipt facts.
- Tests: `tests/ghazal-rtl.test.js`.

### Changed — 2026-12-26 (Phase 4: Persian translation pass)

- Polished `fa.json`: glossary sweep (`npm run fa:sweep`), professional overrides in `scripts/fa-overrides.json`, partial-English leak repair (~340 keys).
- Strengthened validation: `check:fa` English-leak detection; `fa:gaps` allowlist for brands/tech tokens.
- Dynamic UI copy: `I18N.t` / `I18N.format` in KOT, products, cart, connect, paper-order for strings that do not auto-translate.
- Tooling: `scripts/fa-sweep-glossary.js`, `scripts/fa-word-map.json`, `scripts/fa-refresh-leaks.js` (MyMemory refresh when rate limits allow).

### Added — 2026-12-26 (Phase 3: Persian localization infrastructure)

- Persian locale `fa` (RTL) in `manifest.json`; full catalog `assets/common/locales/fa.json` (1311 keys).
- Ghazal defaults: `GHAZAL_APP.DEFAULT_LOCALE` / `LOCALE_BCP47` (`fa-IR`), Persian-only UI (`PERSIAN_ONLY`), language picker hidden, missing-key fallback `…` (not English).
- Tooling: `check:fa`, `fa:gaps`, `i18n:bootstrap-fa`, `scripts/fa-terminology.json`, placeholder repair scripts.
- Tests: `tests/ghazal-i18n.test.js`; `all-languages.test.js` updated for 31 locales.
- API error code reference: `assets/common/api-errors.js`, `assets/common/fa-api-errors.json`.

### Changed — 2026-12-26 (Phase 2: branding — ghazal yaar)

Application identity rebranded from Captain/Posnic to **ghazal yaar** / **Ghazal POS** (English UI and i18n source keys).

- Added `assets/common/ghazal-mark.svg` (placeholder) and `assets/common/app-identity.js`.
- Sign-in, favicons, about/help/KOT version lines, connection setup cloud labels, and catalog strings updated across 30 locales.
- `capacitor.config.json` `appName` → `ghazal yaar`; `appId` remains `com.posnic.captain`.
- Build verification (Node 22): `check:translations`, `i18n:audit`, `vite build`, `check-web-package.js` pass.

### Added — 2026-12-26 (Phase 1: analysis only)

Initial technical documentation pack for transforming the Captain codebase into **ghazal yaar**. **No application source code** was modified in this phase.

| Document | Description |
|----------|-------------|
| `PROJECT_OVERVIEW.md` | Product purpose, Ghazal vision, users, features, scope |
| `ARCHITECTURE.md` | Stack, structure, APIs, auth, build, diagrams |
| `LOCALIZATION_FA_IR.md` | Persian-only spec, glossary, existing i18n system |
| `RTL_DESIGN_GUIDELINES.md` | RTL requirements and screen audit checklist |
| `BRANDING_GUIDELINES.md` | Captain → Ghazal rebrand inventory |
| `UI_UX_GUIDELINES.md` | Design system direction for Iran market |
| `DEVELOPMENT_GUIDELINES.md` | Rules for engineers and AI agents |
| `IMPLEMENTATION_ROADMAP.md` | Phased plan through release |
| `CHANGELOG.md` | This file |
| `PRODUCT_DECISIONS.md` | Stakeholder-approved product direction |

### Added — 2026-12-26 (stakeholder decisions)

- `PRODUCT_DECISIONS.md` — approved answers for cloud URL, API paths, currency, bundle ID, Persian-only UI, voice, receipts, AGPL.

### Notes

- Analysis based on repository inspection: 16 Vite HTML entry points, ~95 application JS files under `assets/`, 1311 i18n keys, 30 interface locales (no Persian yet).
- Ghazal staging specs (exact base URL, minor units, legal receipt fields) remain **verification** items in `PRODUCT_DECISIONS.md`, not open product direction.

---

## Upstream application reference

For Captain application release history, see upstream [Posnic/captain releases](https://github.com/Posnic/captain/releases) and `docs/RELEASE_CANDIDATE_*.md` in this repository.