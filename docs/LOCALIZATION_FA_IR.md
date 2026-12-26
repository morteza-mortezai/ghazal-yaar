# Persian (fa-IR) localization specification — Ghazal Serve

## Document status

- **English source today:** `assets/common/locales/en.json` (**1311** string keys).
- **No Persian locale** exists in `assets/common/locales/manifest.json` (30 languages; none `fa` / `fa-IR`).
- This document defines **target behavior** for Ghazal Serve and maps **existing mechanisms**.

## Product language policy (Ghazal Serve)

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
7. **Checks:** `npm run check:translations`, `scripts/audit-translations.js`, Playwright `translation-completeness.spec.js`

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

**Current behavior:** `Intl.NumberFormat` and ASCII digits in `I18N` substitution; no Persian digit shaping in `money.js` or `i18n.js`.

**Ghazal Serve requirements:**

| Context | Rule |
|---------|------|
| UI quantities, counts, table labels shown to staff | Prefer **۰۱۲۳۴۵۶۷۸۹** |
| Phone PIN keypad | Often Western digits on keyboards — UI may show Persian labels but accept ASCII input (verify with UX) |
| Mixed strings | `I18N.format` preserves substituted segments — implement `formatNumber` helper for fa-IR |
| API payloads | **Do not** send Persian digits to API unless server documents support; keep normalized ASCII in JSON |

**Implementation note (future):** Central helper e.g. `GhazalDigits.forDisplay(n)` used by `CaptainMoney.display` overlay and status strings.

## Currency (Toman)

**Current behavior (`assets/common/money.js`):**

- Currency from server/branch stored in `posnic.money.<branchId>` with `currencyCode`, `currencySymbol`, `currencyDigits`.
- Default fallback when missing: `{"currency":"₹","currencyCode":"INR"}`.
- Amounts: minor units (`toMinor` / `fromMinor`); display via `Intl.NumberFormat` or `symbol + number`.
- Bills from `/captain/v1/bill` expose `currency`, `currencyDigits`, `totalMinor`, etc. (see tests).

**Ghazal requirements (approved):**

| Rule | Detail |
|------|--------|
| User-facing unit | **تومان** (Toman) |
| Rial | Do **not** show Rial to end users unless legally required in a specific receipt context (see legal verification in `PRODUCT_DECISIONS.md`) |
| Backend units | **Preserve as returned/stored until verified** — no client conversion until Ghazal POS documents minor units |
| Conversion | After verification only: **one shared policy** with server; display-layer preferred |
| Symbol | Use «تومان» and Persian grouping — avoid ₹/$ remnants |

**Risk:** Incorrect double conversion if both server labels and client convert prematurely.

## Dates and time (Jalali / Shamsi)

**Current behavior:** No Jalali library in dependencies; dates formatted with JavaScript `Date` / locale strings in various screens (order history, shifts). **Investigation required** per screen.

**Ghazal requirements:**

| Context | Rule |
|---------|------|
| Display dates | Jalali calendar with Persian month names |
| Time | 24-hour common in Iran; clarify AM/PM strings removal |
| Date pickers | If any native `<input type="date">` exists, verify WebView behavior — may need custom picker |
| Server timestamps | ISO/`$date` from API — convert at display only |

**Libraries:** Not present today; adding one is a **future implementation decision** (e.g. lightweight `jalaali-js`) — document-only phase does not mandate a package.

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

Restaurant and POS terms for Ghazal Serve (draft for linguistic review):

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

## Persian-only migration strategy (recommended)

1. Add `fa` or `fa-IR` to `manifest.json` with `"dir": "rtl"`, `"reviewed": false`.
2. Create `fa.json` — duplicate structure of `en.json`; translate all keys.
3. Change default language: `i18n.js` / Ghazal build flag — `localStorage` default `fa` for new installs.
4. Remove or hide `#me-language` picker in Ghazal builds (keep code path if needed for dev).
5. Update `scripts/translation-source-exclusions.json` for Ghazal brand strings.
6. Run `npm run check:translations` — must pass with fa in catalog.

## Verification checklist

- [ ] No visible English on any screen with `fa` selected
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