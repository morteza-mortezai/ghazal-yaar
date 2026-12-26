# Persian (fa-IR) localization specification — ghazal yaar

## Document status

- **English source:** `assets/common/locales/en.json` (**1311** string keys — lookup keys are English sentences).
- **Persian catalog:** `assets/common/locales/fa.json` (**1311** keys), professional overrides in `scripts/fa-overrides.json`; registered in `manifest.json` as `"code": "fa"`, `"dir": "rtl"`, BCP‑47 tag **`fa-IR`** at runtime.
- **Ghazal product mode:** `assets/common/app-identity.js` sets `GHAZAL_APP.PERSIAN_ONLY`, `DEFAULT_LOCALE: 'fa'`, `LOCALE_BCP47: 'fa-IR'`. `assets/common/i18n.js` applies defaults, hides language pickers, and never falls back to English for missing `fa` keys (shows `…` and records `I18N.missingKeys()`).
- Phase **4** (2026-12-26): `fa.json` linguistically repaired via `scripts/fa-overrides.json`, `scripts/fa-word-map.json`, and `npm run fa:sweep`; markup `fa:gaps` clean. Residual English allowed only for brands/tech (`Ghazal POS`, `POSNIC`, `Wi-Fi`, `Ghazal Cloud`, etc.).

## Product language policy (ghazal yaar)

**Approved:** Persian-only user interface (`PRODUCT_DECISIONS.md`).

| Rule | Detail |
|------|--------|
| Primary language | `fa-IR` (Persian, Iran) |
| User-facing text | **Persian only** — no English UI in production Ghazal builds |
| Multilingual UI | **Not offered** to end users; remove/hide language picker (`me.html`, setup). Keep locale JSON/build pipeline for engineering if useful |
| Shop content | Item names, table numbers, server messages marked `translate="no"` stay as returned by backend |
| Tone | Professional Iranian restaurant Persian; avoid literal calques from English |

## Existing localization architecture (Captain)

### Static UI strings

1. **Source of truth:** `assets/common/locales/en.json` — English sentence is the **lookup key**.
2. **Translations:** `assets/common/locales/<code>.json` — same keys, translated values.
3. **Manifest:** `assets/common/locales/manifest.json` — `code`, `name`, `dir` (`ltr` or `rtl`), `reviewed`.
4. **Build:** `scripts/build-languages.js` → `assets/common/locales/languages-data.json` embedded in `assets/common/languages.js`.
5. **Runtime:** `assets/common/i18n.js`:
   - `I18N.register(code, words)`
   - `I18N.t(sentence)` — pattern matching for `{0}` placeholders
   - `I18N.use(code)` sets `document.documentElement.lang` and `dir` from manifest
   - `MutationObserver` translates new DOM text nodes and attributes: `placeholder`, `title`, `aria-label`, `alt`
   - Wraps `alert`, `confirm`, `prompt`
6. **Exclusions:** `translate="no"`, `[data-i18n-ignore]`, `SKIP` selectors in `i18n.js`
7. **Checks:** `npm run check:translations`, `npm run check:fa`, `npm run i18n:audit`, `npm run fa:gaps`, Playwright language specs
8. **Terminology (approved):** `scripts/fa-terminology.json` — used by bootstrap/polish scripts; extend before editing large parts of `fa.json`
9. **API errors (known codes):** `assets/common/api-errors.js` + reference JSON `assets/common/fa-api-errors.json` — map `error.code`; do not translate raw server message bodies

### Dynamic / server-driven wording

- `GET /settings/wording/bundle?locale=<code>` with `X-Branch-Id` — optional per-branch overrides (`i18n.js` `refreshWording()`).
- Keys like `lang_takeaway`, `lang_products` map English source terms to shop preferences.

### Menu item language (not UI chrome)

- `assets/common/item-localization.js`, `item-language.js`, `PosnicItemText` — item `translations[]` from server by `locale`.
- Search spans locales (`item-search.js`, tests in `item-translations.test.js`).

### Special case: Tamil bootstrap

- `assets/common/lang-ta.js` may inject `POSNIC_LANG_TA` before `I18N.start()` — Ghazal should use standard `fa.json` registration instead.

### Hardcoded English sources (must be catalogued)

| Source type | Examples | Ghazal action |
|-------------|----------|---------------|
| HTML body text | Many `me.html`, `discount.html` strings | Ensure keys exist in `en.json` + `fa.json`; observer translates on load |
| JavaScript `textContent` / templates | `order-history/script.js` ("Subtotal:"), floor cards | Use `I18N.t('...')` or English key strings matching catalog |
| `title` elements | `<title>Captain · Sign in</title>` | Persian titles; may need manual or scripted update |
| Tests | English assertions | Ghazal test strategy TBD (fa fixtures) |
| Excluded brands | `scripts/translation-source-exclusions.json`: "Captain", "Posnic Cloud" | Replace with Ghazal exclusions |

Run `scripts/tamil-gaps.js` pattern for fa: any English visible when `posnic.language=fa` is a defect.

## Numbers (Persian digits)

**Implemented (2026-12-26):** `assets/common/ghazal-format.js` — `GhazalFormat.formatNumber`, `toPersianDigits`, `fromPersianDigits`. `I18N.format` replaces numeric placeholders with Persian digits when `GHAZAL_APP.PERSIAN_ONLY` is active.

| Context | Rule |
|---------|------|
| UI quantities, counts, table labels shown to staff | **۰۱۲۳۴۵۶۷۸۹** via `GhazalFormat.formatNumber(n)` |
| Phone PIN / barcodes / URLs / order IDs | **Western digits** — do not run digit conversion on identifiers |
| Mixed strings | Use `toPersianDigits` only on the numeric segments you control |
| API payloads | **ASCII digits** in JSON (e.g. `GregorianDayKey` for `/sales/myDay`) |

## Currency (Toman)

**Storage & math (`assets/common/money.js`):** unchanged — branch policy in `posnic.money.<branchId>`, `toMinor` / `fromMinor`, bill `*Minor` fields.

**Display (ghazal yaar):** `ghazal-format.js` patches `CaptainMoney.display`, `.html`, and `.format` when Persian UI is active:

| Rule | Detail |
|------|--------|
| Label | **تومان** (narrow no-break space before unit) |
| Decimals | **None** on screen — `Math.round` on major-unit amounts |
| Separators | Persian thousands **٬** |
| Digits | Persian via `formatNumber` |
| Conversion | **`CURRENCY_ADAPTER.conversionEnabled: false`** until Ghazal POS documents units |

### Backend monetary unit audit (Posnic reference — **not** Ghazal POS)

| Evidence | Finding |
|----------|---------|
| Default `CaptainMoney.remember` fallback | `INR`, symbol `₹`, typically `currencyDigits: 2` |
| `/items/accessQr` → `data.money` | Stored per branch; drives `CaptainMoney.current()` |
| Product/cart/order fields (`price`, `total_amount`) | **Major** shop-currency amounts (same unit as server menus) |
| Captain bill/payment APIs (`totalMinor`, `amountMinor`, …) | **Minor** units: value / `10^currencyDigits` → major for display |
| Iranian Rial/Toman | **Not verified** for Ghazal; no Rial↔Toman scale applied in client |

To enable conversion after backend sign-off: set `GhazalFormat.CURRENCY_ADAPTER.conversionEnabled` and `displayScale` in one place only (document in `docs/DECISIONS.md`).

## Dates and time (Jalali / Shamsi)

**Implemented (2026-12-26):**

| Piece | Location |
|-------|----------|
| Calendar conversion | `assets/common/jalaali.js` (vendored **jalaali-js** 1.2.8) + npm `jalaali-js` for Node tests |
| Display API | `GhazalDate.formatDateTime`, `formatDate`, `formatTime`, `parseApiDate`, `gregorianDayKey` |
| Picker | `GhazalDate.attachDatePicker` / `[data-jalali-date]` (no native `type="date"` in app today) |

| Context | Rule |
|---------|------|
| User-facing dates | Jalali **YYYY/MM/DD** with Persian digits; long form uses Persian month names |
| Time | 24-hour via `fa-IR` `toLocaleTimeString` + Persian digits |
| API / DB | Keep ISO/Gregorian/`$date` — convert at UI boundary only (`gregorianDayKey` for `day=` query params) |

## Typography and punctuation

| Topic | fa-IR guidance |
|-------|----------------|
| Decimal separator | `٫` or `/` — pick one style for Ghazal design system |
| Thousands separator | `٬` (Persian thousands) |
| Quotation | «گیومه» for UI emphasis where needed |
| Half-space (ZWNJ) | Use in compounds: «می‌رود», «سفارش‌ها» |
| Units | Translate «qty», «min», «hr» in status strings via glossary |

## RTL interaction with localization

Setting `dir=rtl` is driven by manifest (`i18n.js`). For Persian, `manifest.json` entry must include `"dir": "rtl"`. See `RTL_DESIGN_GUIDELINES.md` — translation alone is insufficient.

## Terminology glossary (English source → approved Persian)

Restaurant and POS terms for ghazal yaar (draft for linguistic review):

| English (source key / concept) | Persian (proposed) | Notes |
|----------------------------------|-------------------|--------|
| Tables | میزها | Floor view |
| Table | میز | Prefix «میز» + number |
| Order | سفارش | |
| Orders | سفارش‌ها | |
| Order history | تاریخچه سفارش | |
| Cart | سبد | Or «سبد خرید» if clearer |
| Send to kitchen | ارسال به آشپزخانه | |
| Kitchen | آشپزخانه | |
| KOT | برگه آشپزخانه | Keep acronym explanation once in help |
| Bill | صورتحساب | |
| Receipt | رسید | |
| Payment | پرداخت | |
| Collect payment | دریافت پرداخت | |
| Takeaway | بیرون‌بر | Wording bundle may override |
| Dine-in | حضوری | |
| Guests | مهمان | Guest count |
| Waiter / floor staff | سالندار | |
| Shift | شیفت | |
| Sign in | ورود | |
| Sign out | خروج | |
| PIN | پین | Often kept |
| Password | رمز عبور | |
| Branch | شعبه | |
| Menu | منو | |
| Item / dish | آیتم / غذا | Context-dependent |
| Quantity | تعداد | |
| Subtotal | جمع جزء | |
| Discount | تخفیف | |
| Tax | مالیات | |
| Total | جمع کل | |
| Occupied | پر | Table state |
| Cleaning | در حال نظافت | |
| Held | رزرو شده | |
| Ready | آماده | Kitchen-ready |
| Offline | آفلاین | |
| Needs attention | نیاز به توجه | `pending.html` |
| Shop connections | اتصال به فروشگاه | |
| Scan | اسکن | QR |
| Help | راهنما | |

Expand during Phase 4 by diffing `en.json` thematically (errors, payments, permissions).

## Persian-only migration (Phase 3 — implemented)

| Step | Status |
|------|--------|
| `fa` in `manifest.json` (`rtl`, `reviewed: false`) | Done |
| `fa.json` covers all `en.json` keys | Done (bootstrap + glossary polish; review in Phase 4) |
| Default `fa` / `fa-IR` via `GHAZAL_APP` + `i18n.js` | Done |
| Hide `#me-language`, `#setup-language`, `#language` nav | Done (`i18n.js` + `i18n.css`) |
| Validation gates in `npm run build` | `check:translations`, `check:fa`, `i18n:audit` |

### Adding or updating Persian copy

1. Add the **English sentence** to `en.json` (if new UI).
2. Add the Persian value to `fa.json` (same key).
3. Prefer glossary terms from `scripts/fa-terminology.json`.
4. Run `npm run i18n:build`, then `npm run check:translations && npm run check:fa && npm run i18n:audit`.
5. In JS/HTML, use `I18N.t('English source')` or markup text that matches the catalog key.

### Regenerating or backfilling `fa.json`

| Command | Purpose |
|---------|---------|
| `npm run i18n:bootstrap-fa` | Machine-assist fill from MyMemory (`en\|fa`, `ar\|fa` fallback) |
| `npm run fa:sweep` | Apply `scripts/fa-overrides.json` + glossary to weak `fa.json` values |
| `node scripts/fa-polish-identical.js` | Replace values still equal to English |
| `node scripts/fa-fix-placeholders.js` | Restore `{0}` placeholders after edits |
| `node scripts/fa-refresh-leaks.js` | Re-translate English-leak keys via MyMemory (rate-limited) |
| `npm run fa:gaps` | Markup-only gap report (like `npm run tamil`) |

## Dynamic API and server messages

| Source | Handling |
|--------|----------|
| `ApiError.code` | Prefer `GhazalApiErrors.messageFor(error)` for Persian-only builds |
| English `error.message` from server | Do not auto-translate; map codes in `fa-api-errors.json` |
| `/settings/wording/bundle?locale=fa` | Supported via existing `refreshWording()` when branch is signed in |
| Menu item names, table labels, prices | `translate="no"` — unchanged |

## Verification checklist

- [x] Catalog: 1311/1311 keys; `check:translations`, `check:fa`, `i18n:audit`, markup `fa:gaps` pass (2026-12-26)
- [ ] No visible English on any screen with `fa` selected (full Playwright headed pass pending)
- [ ] No raw i18n keys shown (tests: `the-handset-speaks-tamil.spec.js` pattern)
- [ ] `translate="no"` preserved on table numbers, prices from server, shop names
- [ ] Server wording bundle still works if Ghazal enables it for fa locale
- [ ] Screen readers: Persian `aria-label` coverage

## Voice and speech

**Approved:** Investigate Persian support for `speech.js`, voice order, kitchen audio, and `/sales/transcribe`; **do not remove** existing capability during fork work. Optional disable only via explicit shop settings if ever needed (`AGENTS.md`).

## Remaining verification

1. Does Ghazal POS return item translations for `fa` in `translations[].locale`?
2. Iranian receipt mandatory fields — **configurable** server/shop templates; legal review before hardcoding client copy.
3. Persian ASR accuracy on target Android/iOS devices and Ghazal transcribe endpoint behavior.