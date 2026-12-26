# Changelog — Ghazal Serve documentation

All notable changes to the **Ghazal Serve project documentation** are recorded here. Application release versioning remains tied to the upstream Captain lineage (`package.json`, currently **1.3.30**) until the Ghazal fork establishes its own version scheme.

## [Unreleased]

### Added — 2026-12-26 (Phase 1: analysis only)

Initial technical documentation pack for transforming the Captain codebase into **Ghazal Serve**. **No application source code** was modified in this phase.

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