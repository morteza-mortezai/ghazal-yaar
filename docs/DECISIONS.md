# Implementation decisions — ghazal yaar

Product direction lives in **`PRODUCT_DECISIONS.md`**. This file records **technical decisions** made during implementation.

## Localization: currency display (2026-12-26)

| Decision | Rationale |
|----------|-----------|
| **Display تومان** to staff in Persian UI | Product requirement; applied only in display layer via `ghazal-format.js` patching `CaptainMoney.display` / `.format` / `.html`. |
| **No Rial↔Toman conversion** in client | Ghazal POS minor/major unit not verified; Posnic reference uses shop `currencyCode` / `currencyDigits` (typically INR, 2 dp). Wrong scale would corrupt totals. |
| **Central adapter** `GhazalFormat.CURRENCY_ADAPTER` | Single switch for future `displayScale` when backend documents units. Default: `conversionEnabled: false`, `verified: false`. |
| **Integer display amounts** | Iranian POS UX: round major-unit values with `Math.round` (half away from zero for negatives). |
| **Preserve `money.js` math** | `toMinor` / `fromMinor`, API payloads, and IndexedDB prices unchanged. |

**Evidence missing for Ghazal:** official statement whether stored prices are Rial, Toman, or minor units; whether `currencyDigits` will be `0` for Toman-only shops.

## Localization: Jalali dates (2026-12-26)

| Decision | Rationale |
|----------|-----------|
| **jalaali-js 1.2.8** vendored as `assets/common/jalaali.js` | Small, widely used; no native `Intl` Jalali in WebViews targeted by Capacitor. |
| **Gregorian API boundary** | `GhazalDate.gregorianDayKey` for `/sales/myDay` `day` parameter; Mongo-style `$date` parsed only at display. |
| **Custom picker** | No `input type="date"` in codebase; optional `[data-jalali-date]` dialog picker for future filters. |

## References

- `docs/LOCALIZATION_FA_IR.md` — rules and audit table  
- `assets/common/ghazal-format.js` — `CURRENCY_ADAPTER` source  
- `tests/ghazal-format.test.js` — regression tests  