# Implementation roadmap — ghazal yaar

Phases assume **documentation approval** before code changes. Tasks reference this repository’s actual layout.

---

## Phase 1: Repository analysis and documentation

**Status:** Complete (this documentation pack).

| Tasks | Outputs |
|-------|---------|
| Inspect structure, stack, APIs, i18n, RTL, branding | `docs/*.md` (this set) |
| Record unknowns for Ghazal POS | Open questions in each doc |

**Dependencies:** None  
**Risks:** Low  
**Acceptance:** All required markdown files present; based on code inspection  
**Testing:** N/A  

---

## Phase 2: Branding and application identity

**Status:** Complete (application code, 2026-12-26). Application name **ghazal yaar**; native `appId` unchanged pending approval.

| Tasks | Affected areas |
|-------|----------------|
| Ghazal logo/SVG; replace `captain-mark.svg` references | `assets/common/`, all `*.html` favicons |
| Update sign-in brand block | `index.html` |
| `capacitor.config.json` `appName`; evaluate `appId` | Native projects, store listings |
| Run `install-native-branding.js` with new assets | Android/iOS icons, splash |
| Update `translation-source-exclusions.json` | `scripts/` |
| Connection setup host branding | `setup-flow.js`, `packages/connection-setup` consumer |
| Replace user-visible Captain/Posnic strings in catalog | `en.json` / future `fa.json` |

**Dependencies:** Brand assets from design team  
**Risks:** App ID change forces reinstall; missed string in JS templates  
**Acceptance:** Grep audit clean for user-visible Captain/Posnic; launcher shows Ghazal  
**Testing:** Visual smoke on sign-in; `captain-onboarding.spec.js` adapted for Ghazal  

---

## Phase 3: Persian localization infrastructure

**Status:** Complete (application code, 2026-12-26). Full linguistic review deferred to Phase 4.

| Tasks | Affected areas |
|-------|----------------|
| `fa` in `manifest.json` (`dir: rtl`) | `assets/common/locales/` |
| `fa.json` (1311 keys) + `scripts/fa-terminology.json` | locales, scripts |
| `GHAZAL_APP` default `fa` / `fa-IR`, no English fallback | `app-identity.js`, `i18n.js` |
| Hide language picker | `i18n.js`, `i18n.css`, `index.html` script order |
| Validation: `check:fa`, `fa:gaps`, `tests/ghazal-i18n.test.js` | `package.json`, tests |
| API error code mapping (reference) | `api-errors.js`, `fa-api-errors.json` |

**Dependencies:** Phase 2 for brand strings in catalog  
**Risks:** Bulk-generated `fa.json` needs human review; hardcoded JS templates still English until Phase 4  
**Acceptance:** `check:translations` + `check:fa` + `i18n:audit` pass; default locale `fa`  
**Testing:** `all-languages.test.js`, `ghazal-i18n.test.js`; Playwright me-language hidden  

**Not in this phase:** Persian web font bundling (Phase 6/7), full RTL layout (Phase 5).

---

## Phase 4: Complete translation of screens and messages

**Status:** Substantially complete (2026-12-26). Lingistic review and full Playwright visual pass remain.

| Tasks | Status |
|-------|--------|
| `fa.json` coverage + weak/mixed-English repair | Done — overrides + `fa:sweep`; 1311 keys |
| `check:fa` / `fa:gaps` / `i18n:audit` | Pass |
| JS dynamic templates (KOT, products, cart, connect, paper-order) | Partial — high-traffic paths use `I18N.t`/`format`; more templates may remain |
| HTML / `<title>` / help Persian review | Open — markup gaps report clean; titles not all re-audited in browser |
| Playwright every-screen fa run | Not run in this pass |

**Dependencies:** Phase 3  
**Risks:** Residual English in low-traffic JS `textContent`; MyMemory refresh rate limits for bulk retranslate  
**Acceptance:** `check:translations` + `check:fa` + `fa:gaps` (markup) + `i18n:audit` pass; default locale `fa`  
**Testing:** `tests/ghazal-i18n.test.js`, `connection-setup-package.test.js`; full `npm run check` recommended before release  

---

## Phase 5: RTL implementation

**Status:** Complete (application code, 2026-12-26). Residual legacy CSS audit optional.

| Tasks | Status |
|-------|--------|
| `rtl.css` + `bootstrapDocumentLocale()`; all Vite HTML `fa-IR` / `rtl` | Done |
| KOT sliding panel, floor FAB, requests dock, setup/shop-connections | Done (logical CSS) |
| Shared mixed LTR rules (money, server fields, receipts) | Done in `rtl.css` |
| products/cart/order-history deep physical-property sweep | Partial |
| Playwright RTL snapshots for `fa` | Not run in this pass |

**Dependencies:** Phase 3 (`dir=rtl` on html)  
**Risks:** Regressions on LTR dev builds if dual-mode kept  
**Acceptance:** `html[dir=rtl]` on all screens; `tests/ghazal-rtl.test.js` pass  
**Testing:** `npm run build`; manual sign-in / account / floor; full Playwright RTL pass open  

---

## Phase 6: Persian typography, numbers, dates, currency

**Status:** Complete (application code, 2026-12-26). Backend Toman/Rial conversion still **disabled** pending Ghazal POS verification.

| Tasks | Status |
|-------|--------|
| `GhazalFormat` + Persian digits | Done — `assets/common/ghazal-format.js` |
| Toman display (no conversion) | Done — patches `CaptainMoney.display` / `.html` / `.format` |
| Jalali dates + vendored `jalaali-js` | Done — `assets/common/jalaali.js`, `GhazalDate.*` |
| Screen audit (money + dates) | Done — cart, products, KOT, payments, history, me, thankyou, … |
| Jalali date picker | Done — `[data-jalali-date]` / `attachDatePicker` (no native date inputs today) |
| Tests | Done — `tests/ghazal-format.test.js` |

**Dependencies:** Ghazal POS monetary API spec for enabling `CURRENCY_ADAPTER.conversionEnabled`  
**Risks:** Double conversion if adapter enabled without server alignment  
**Acceptance:** Persian digits + تومان on money screens; Jalali on history/shifts/receipts; `npm run i18n:audit` pass  
**Testing:** `node --test tests/ghazal-format.test.js`; `npm run build` on Node ≥ 22  

---

## Phase 7: UI/UX refinement

| Tasks | Affected areas |
|-------|----------------|
| Ghazal color tokens | `design.css`, `ui-theme.css` |
| Polish sign-in and floor for RTL Persian | index, kot |
| Empty/loading/error copy tone | common modules |
| Reduce Captain-specific UX debt | Incremental |

**Dependencies:** Phases 4–6  
**Risks:** Scope creep  
**Acceptance:** Design review checklist in `UI_UX_GUIDELINES.md`  
**Testing:** Design specs + Playwright design tests (`*-design.spec.js`)  

---

## Phase 8: Backend integration verification (Ghazal POS)

Aligned with `PRODUCT_DECISIONS.md`: **configurable Ghazal API base URL**, **unchanged `/captain/v1` paths** on client, backend money units verified before display conversion.

| Tasks | Affected areas |
|-------|----------------|
| Implement/configurable Ghazal cloud base URL | `config.js` (replace hardcoded `.posnic.io` for Ghazal flavor) |
| Confirm discovery JSON and pairing | `onboarding.js` |
| Auth grant compatibility | `access.js`, login |
| Route parity (same paths, Ghazal server) | All API callers — no client renames in initial release |
| Pairing / QR format | `onboarding.js` |
| Currency fields from branch settings | `money.js` remember |
| Item `translations` for fa | item-localization |
| Disable Posnic-only flows if unsupported | Feature flags |

**Dependencies:** Ghazal POS server available in staging  
**Risks:** Silent API mismatch; production outage  
**Acceptance:** E2E order flow against Ghazal staging  
**Testing:** `check:device` against Ghazal URL; contract tests

---

## Phase 9: Testing and release preparation

| Tasks | Affected areas |
|-------|----------------|
| Update Playwright defaults for Ghazal | `tests/` |
| `npm run check` green | CI/hooks |
| Release signing with Ghazal DN | `setup-release-signing.js` |
| Store metadata Persian | External |
| CHANGELOG and version scheme | `package.json` policy |
| AGPL compliance artifact | LICENSE, source offer |

**Dependencies:** All prior phases  
**Risks:** Hook failures block release  
**Acceptance:** APK/IPA smoke; documentation updated  
**Testing:** Full `npm run check`; `build:apk:release`  

---

## Recommended implementation order

```mermaid
flowchart LR
  P1[Phase 1 Docs] --> P2[Phase 2 Branding]
  P2 --> P3[Phase 3 i18n infra]
  P3 --> P4[Phase 4 Translate]
  P3 --> P5[Phase 5 RTL]
  P4 --> P6[Phase 6 Numbers/dates/money]
  P5 --> P6
  P6 --> P7[Phase 7 UX polish]
  P7 --> P8[Phase 8 Ghazal backend]
  P8 --> P9[Phase 9 Release]
```

**Parallelism:** Phases 4 and 5 can overlap after Phase 3. Phase 8 should start early with **read-only** API discovery even if UI phases continue on Posnic staging.

## Risk register (summary)

| Risk | Mitigation |
|------|------------|
| API contract drift | Phase 8 staging; no invented endpoints |
| Toman/Rial confusion | Server-led policy; unit tests |
| RTL layout regressions | Screenshot tests per screen |
| App ID change | Communicate reinstall; MDM rollout plan |
| AGPL obligations | Legal review for distribution |