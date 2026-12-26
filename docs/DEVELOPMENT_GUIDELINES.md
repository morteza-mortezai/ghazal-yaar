# Development guidelines — ghazal yaar (for engineers and AI agents)

## Before changing code

1. Read `docs/PROJECT_OVERVIEW.md`, `docs/PRODUCT_DECISIONS.md`, and `docs/ARCHITECTURE.md`.
2. Read `AGENTS.md` (optional features default off; preserve payment/auth/recovery).
3. For UI work: read `LOCALIZATION_FA_IR.md`, `RTL_DESIGN_GUIDELINES.md`, `BRANDING_GUIDELINES.md`.
4. Identify **screen entry HTML** and which `assets/**` scripts it loads (load order matters).
5. Run `npm test` or targeted tests for touched behavior.

**Documentation-only phase:** The user may forbid source changes until docs are approved — honor explicit instructions.

## Repository conventions

| Topic | Convention |
|-------|------------|
| JavaScript | IIFEs, `'use strict'`, browser globals (`window.Captain*`, `POSNIC`) |
| Modules | App code is **not** ES modules in browser; Vite copies `.js` verbatim |
| CSS | Shared tokens in `design.css`; page CSS in `assets/<page>/` |
| HTML | English source strings in markup; i18n observer translates when catalogued |
| jQuery | Legacy on some pages — match local style when editing |
| Tests | Node `node --test tests/*.test.js`; E2E `playwright test` |

## Adding or changing user-visible text

1. Add English key to `assets/common/locales/en.json` (sentence as key).
2. Add Persian to `assets/common/locales/fa.json` (when created) — **same keys**.
3. Run `npm run i18n:build` to regenerate `assets/common/languages.js`.
4. Run `npm run check:translations` and `npm run check:fa`.
5. In JS, prefer `I18N.t('English source')` or HTML text that matches catalog key exactly.
6. For API errors in Ghazal builds, map `error.code` via `GhazalApiErrors.messageFor()` — do not rely on English `error.message` text.
6. Mark shop-specific content `translate="no"`.

### Strict rules (Ghazal)

1. **Never** introduce new **English** user-facing text in production code paths.
2. **Never** hardcode Persian in HTML/JS when the project's i18n pipeline requires centralized keys — unless building a Ghazal-only fork that replaces `en.json` source language entirely (document the decision).
3. **Never** break `translate="no"` on tables, prices, item names.

## RTL requirements

1. Persian is registered with `"dir": "rtl"` in `manifest.json`; static HTML uses `lang="fa-IR" dir="rtl"`.
2. Add screen-wide RTL rules to `assets/common/rtl.css` (after `i18n.css`); prefer logical properties in page CSS (`inset-inline-end`, `text-align: start`, `border-inline-start`).
3. After layout CSS changes, run `node --test tests/ghazal-rtl.test.js` and spot-check in the browser with `html[dir=rtl]`.
4. Keep URLs, emails, passwords, and money amounts LTR (`i18n.css` + `rtl.css` — `.captain-ltr`, `.me-row-value`).
5. Do not mirror checkmarks, close buttons, QR codes, or logos without UX review.
6. Load order: `app-identity.js` before `i18n.js` so `bootstrapDocumentLocale()` runs early.

## API integration

- **Only** use `POSNIC.api.get/post/raw` from `config.js` — do not hand-build fetch.
- **Never** break existing path shapes (`/captain/v1/...`, `/sales/...`) without server migration.
- Handle `ApiError` by `code`, not English message text.
- Respect timeouts; LAN uses shorter limits.
- Idempotency: follow existing patterns (`request_id`, order queue in `indexedDB.js`).

## Error handling

- User message: `I18N.t(...)` or server message with fallback.
- Log/debug: avoid exposing tokens.
- Offline: queue operations; surface on `pending.html`.

## Optional features (`AGENTS.md`)

- Default **off** until user enables in **module settings page** (not Features cards).
- Preserve saved settings on upgrade.
- No automatic table cleaning without opt-in.

## Testing requirements

| Change type | Minimum verification |
|-------------|---------------------|
| i18n | `check:translations`, `check:fa`, `i18n:audit`, `fa:gaps`, `tests/ghazal-i18n.test.js` |
| RTL | `all-languages.spec.js` pattern for `fa` |
| Payments | `captain-payments.spec.js`, `takeaway-billing.spec.js` |
| Auth | `secure-access.test.js`, `login-csrf-recovery` |
| Floor/KOT | `floor-*.spec.js`, `kot` tests |
| Offline | `offline-first.spec.js` |

Full gate: `npm run check` (~minutes). Pre-commit hook may run tests (`README.md`).

## Build verification

```bash
npm run build    # translations + vite + package check
npm run build:apk  # when native assets change
```

## Documentation maintenance

Update docs when:

- Adding screens or Vite inputs
- New API routes used client-side
- Changing i18n or money/date behavior
- Ghazal backend contract differs from Posnic

Files to update: `ARCHITECTURE.md`, `LOCALIZATION_FA_IR.md`, `IMPLEMENTATION_ROADMAP.md`, `CHANGELOG.md`.

## AI agent workflow (recommended)

1. **Scope** — One screen or module per task.
2. **Search** — `rg` for strings, APIs, CSS class names.
3. **Patch** — Minimal diff; no drive-by refactors.
4. **Verify** — Tests listed above.
5. **Report** — List files, tests run, unknowns.

## Strict rules summary

1. Never introduce new English user-facing text (Ghazal production).
2. Never introduce LTR layout bugs on RTL screens.
3. Never hardcode Persian when centralized i18n is required.
4. Never break backend API contracts.
5. Never remove functionality without explicit approval.
6. Always test affected screens.
7. Always update documentation after architectural changes.

## Iranian numbers, currency, and dates (fa-IR)

Load order on HTML pages: `money.js` → `jalaali.js` → `ghazal-format.js` (after `app-identity.js` when present).

| Need | Use |
|------|-----|
| Money on screen | `CaptainMoney.display(amount)` or `.html` — patched to Toman + Persian digits in Persian UI |
| Non-money counts | `GhazalFormat.formatNumber(n)` or `I18N.format('… {0} …', [n])` |
| API / cart math | `CaptainMoney.toMinor` / `fromMinor` — **never** Persian digits in JSON |
| Show a timestamp | `GhazalDate.formatDateTime(apiValue)` — accepts `$date` / `$numberLong` |
| API day filter | `GhazalDate.gregorianDayKey(localDate)` → `YYYY-MM-DD` Gregorian |
| Jalali picker | `data-jalali-date` on `<input>` or `GhazalDate.attachDatePicker(el)` |

Do **not** add per-screen `toFixed`, `Intl` currency, or `toLocaleDateString` for staff UI — route through the helpers above.

**Tests:** `node --test tests/ghazal-format.test.js`  
**Build gate:** `npm run i18n:audit` (excludes `ghazal-format.js` / `jalaali.js` technical strings).

## Key file quick reference

| Concern | File |
|---------|------|
| API client | `config.js` |
| Auth/session | `assets/common/access.js` |
| i18n | `assets/common/i18n.js`, `locales/en.json` |
| Money (math + storage) | `assets/common/money.js` |
| fa-IR display | `assets/common/ghazal-format.js`, `assets/common/jalaali.js` |
| Cart/offline | `indexedDB.js` |
| Navigation | `assets/common/navigation.js` |
| Build | `vite.config.mjs` |
| Capacitor | `capacitor.config.json` |