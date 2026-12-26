# RTL design guidelines — ghazal yaar

## Ghazal Serve RTL architecture (implemented 2026-12-26)

| Layer | Role |
|-------|------|
| **Document** | All app `*.html` entry points declare `lang="fa-IR"` and `dir="rtl"`. `GHAZAL_APP.bootstrapDocumentLocale()` in `assets/common/app-identity.js` sets the same attributes as soon as `app-identity.js` loads (before paint). |
| **Runtime** | `I18N.use('fa')` sets `document.documentElement.lang` to `fa-IR` and `dir` from `manifest.json` (`assets/common/i18n.js`). |
| **Global CSS** | `assets/common/i18n.css` — base RTL body alignment, Bootstrap text utility flip, technical inputs LTR. |
| **Layout CSS** | `assets/common/rtl.css` — shared overrides loaded on every screen after `i18n.css`: mixed LTR fields, toast `#popup`, receipt numeric columns, Bootstrap margins, directional FA icons. |
| **Component CSS** | Existing `[dir=rtl]` rules in `app-design.css`, `connection-page.css`, `me/style.css`, `editor.css`, `mobile-gestures.css`; plus logical-property fixes in page CSS (`kot/style.css` sliding panel, `floor.css` FAB, `requests-ui.css` dock, `order-history`, setup, thankyou, shop-connections). |

**Mixed RTL/LTR:** Use `translate="no"` for shop content; `direction: ltr` + `unicode-bidi: isolate` for money columns, `.me-row-value`, server fields (see `rtl.css`). Optional hook: `class="captain-ltr"` or `data-direction="ltr"` on generated nodes.

**Testing:** `tests/ghazal-rtl.test.js` (HTML + bootstrap + `I18N.use`); manual/visual pass on sign-in (`index.html`), account (`me.html`), floor (`kot-management.html`); run `npm run build` after CSS changes.

**Known follow-ups:** Residual physical `left`/`right` in legacy page CSS (`products/style.css`, `cart/style.css`, parts of `order-history/style.css`); full Playwright RTL snapshots for `fa`; slight horizontal overflow on some account rows until remaining margins are converted to logical properties.

---

## Current RTL support in Captain

Captain supports RTL **only for languages marked in** `assets/common/locales/manifest.json` with `"dir": "rtl"` — today **Arabic (`ar`)** and **Urdu (`ur`)**.

Mechanism:

1. `I18N.use(code)` sets `document.documentElement.dir` from manifest (`assets/common/i18n.js`).
2. Global rules in `assets/common/i18n.css`:
   - `html[dir="rtl"] body { text-align: start; }` (+ `assets/common/rtl.css` for screen overrides)
   - Bootstrap logical overrides: `.text-start` / `.text-end`, `.ms-auto`
   - LTR inputs: URLs, email, password, `#captain-server`, `#captain-code`
   - Mirror chevrons: `.me-chevron`, `.fa-chevron-right`, `.fa-arrow-left`
3. Component-specific rules:
   - `assets/common/app-design.css` — me-row chevrons, cart summary sheet inset
   - `assets/common/connection-page.css` — setup action icon
   - `assets/me/style.css` — back button
   - `assets/order-history/editor.css` — editor icons
   - `assets/common/mobile-gestures.css` — detail step buttons
4. Tests: `tests/all-languages.spec.js`, `table-capacity.spec.js`, `order-editor-flow.spec.js` (RTL screenshots).

**Ghazal:** Persian (`fa`) is in `manifest.json` with `"dir": "rtl"`; production builds default to `fa` / `fa-IR`.

## ghazal yaar RTL principles

| Principle | Requirement |
|-----------|-------------|
| Reading order | Right-to-left for Persian prose and layout flow |
| Text alignment | Persian labels and paragraphs right-aligned |
| Mirroring | Navigation, lists, toolbars, row actions mirror horizontally |
| Icons | Directional icons flip or swap; semantic icons (check, close) may not |
| Numbers | Western numerals or Persian digits in consistent LTR runs inside RTL context |
| Technical fields | Server URLs, codes, emails LTR (`direction: ltr`) |
| Bootstrap | Audit margin/padding utilities — prefer logical properties (`inline-start`) in new CSS |

**Anti-pattern:** Setting only `dir=rtl` on `<html>` without per-screen CSS review (Captain already shows partial component fixes).

## Screen-by-screen audit checklist

Use when implementing Phase 5. Files are primary style/script references.

### Global chrome

| Area | File(s) | RTL notes |
|------|---------|-----------|
| Design tokens | `assets/common/design.css` | No `dir` rules; safe |
| Navigation bar | `navigation.js`, `app-design.css` | Bottom nav order may need `flex-direction: row-reverse` |
| Appearance toggle | `appearance.css` | Verify icon position |
| Offline banner | `config.js` / net overlay | Text alignment |
| Confirm / discard | `confirm.css`, `#captain-discard` | Button order |
| Lock overlay | `lock.js` styles | PIN keypad centered; digit order often LTR |

### Connection and sign-in

| Screen | File(s) | RTL notes |
|--------|---------|-----------|
| `index.html` | `index/style.css`, `setup.css`, `connection-page.css` | Brand block centered; method list rows; **server fields stay LTR** per `i18n.css` |
| Connection setup package | `packages/connection-setup/styles.css` | Host sets `root.dir='rtl'` in tests — verify icons |

### Floor and orders

| Screen | File(s) | RTL notes |
|--------|---------|-----------|
| `kot-management.html` | `kot/*.css`, `floor-view.js` | Table cards grid; slide-over panels; **cart summary sheet** (`app-design.css` `[dir=rtl] #cart-summary-sheet`) |
| `discount.html` | `table/seat.css`, inline styles | Table picker grid; dining area filters |
| `products.html` | `products/script.js` templates | Category chips; basket bar position |
| `cart.html` | cart styles | Line item columns (qty × price): numeric columns often LTR |
| `thankyou.html` | `thankyou/script.js` | Receipt table uses `.right` class — remap for RTL |

### Order management

| Screen | File(s) | RTL notes |
|--------|---------|-----------|
| `order-history.html` | `order-history/*.css` | List rows; detail totals `<dl>` |
| Inline editor | `editor.css`, `editor.js` | Back arrow rotate 180° exists |
| Transfer UI | `transfer-screen.css` | Two-column preview |
| Payments sheet | `captain-payments.js` UI | Currency amounts LTR |

### Account and settings

| Screen | File(s) | RTL notes |
|--------|---------|-----------|
| `me.html` | `me/style.css` | `.me-row-go::after` chevron — special RTL content in `app-design.css` |
| Subpages | `payment-settings`, `branch-details`, `tables.html` | Form labels |
| `help.html` | `me/help.js` | Long prose |

### Modals and overlays

| Component | RTL notes |
|-----------|-----------|
| Bootstrap modals | Header close button side |
| `<dialog>` elements | Action button order (primary on leading side in RTL = right) |
| Bill review | `bill-review` — line items |
| Item picker | `#item-picker` | Search field |
| Requests dock | `requests-ui.css` | Swipe actions (see `mobile-gestures`) |

## Elements that should NOT be mirrored

| Element | Reason |
|---------|--------|
| Phone numbers, OTP | LTR digit order |
| Server addresses, shop codes | Technical LTR |
| QR codes | Symmetric |
| Map-like floor plans | Only mirror if design is purely chromatic; table labels stay readable |
| Video/media controls | Platform convention |
| Progress timers | Usually LTR |
| Checkmarks, close (×) | Semantic, not directional |
| Kitchen ticket print preview | May follow printer layout, not UI RTL |

## Icons and Font Awesome

- Mirror: arrows, chevrons, «back», external-link pointing right
- Do not mirror: utensils, bell, user silhouette
- Prefer **inline SVG** with `transform: scaleX(-1)` under `[dir=rtl]` (existing pattern)

## Flexbox and layout direction

Recommendations for **new** Ghazal CSS:

```css
/* Prefer logical properties */
margin-inline-start: var(--s4);
padding-inline-end: var(--s2);

/* Container */
.me-row {
  display: flex;
  flex-direction: row; /* dir on html handles start/end */
}
```

Audit absolute positioning (`left`/`right`) in:

- `kot-management.html` inline styles
- `vite.config.mjs` preview reload button (`left:50%` — center OK)

## Scroll and gestures

- `mobile-gestures.js` — swipe directions may feel inverted in RTL; test on device.
- Horizontal carousels: reverse scroll origin if used.

## Mixed Persian and English

- Shop names, dish names in Latin: wrap with `translate="no"` and `dir="ltr"` inline if embedded in Persian sentence.
- Bidi isolate: Unicode bidi controls only when necessary to avoid «jumping» punctuation.

## Testing requirements (RTL)

1. Playwright: set `localStorage posnic.language` to `fa` (once added) and assert `html[dir=rtl]`.
2. Visual snapshots per critical screen (floor, cart, editor, payments, sign-in).
3. `tests/all-languages.spec.js` — extend for `fa` with same assertions as `ar`.
4. Real device: Android WebView + Persian keyboard.

## Implementation priority

1. Add `fa` + `dir: rtl` to manifest and default language.
2. Extend `i18n.css` / `app-design.css` gaps found in screen audit.
3. Fix hardcoded `left`/`right` in page-specific CSS (order-history, kot, cart).
4. Bootstrap 5 RTL: optional `bootstrap.rtl.min.css` evaluation — **large change**; only if logical CSS insufficient.

## Known unknowns

- Full inventory of inline `style=` direction in HTML (e.g. `discount.html`) — requires scripted audit in implementation phase.
- html2pdf / print layouts for RTL receipts.