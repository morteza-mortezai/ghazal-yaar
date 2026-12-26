# Architecture — Captain / Ghazal Serve codebase

## High-level diagram

```mermaid
flowchart TB
  subgraph clients["Client surfaces"]
    WEB["Vite-built static HTML pages"]
    AND["Capacitor Android WebView"]
    IOS["Capacitor iOS WebView"]
  end

  subgraph shell["Application shell"]
    HTML["17 HTML entry points"]
    COMMON["assets/common/*.js — shared modules"]
    PAGE["assets/{kot,cart,me,...}/*.js — page logic"]
    IDB["indexedDB.js — menu, cart, offline queue"]
    CFG["config.js — POSNIC global"]
  end

  subgraph local["On-device persistence"]
    LS["localStorage — session, server, language, money"]
    IDBDB["IndexedDB KioskDB"]
  end

  subgraph server["Posnic / Ghazal API (HTTPS or LAN)"]
    AUTH["/users/kioskMobileLogin"]
    CAP["/captain/v1/*"]
    SALES["/sales/*"]
    ITEMS["/items/*"]
  end

  clients --> HTML
  HTML --> COMMON
  HTML --> PAGE
  HTML --> CFG
  PAGE --> CFG
  COMMON --> CFG
  CFG --> AUTH
  CFG --> CAP
  CFG --> SALES
  CFG --> ITEMS
  PAGE --> IDB
  IDB --> IDBDB
  CFG --> LS
  COMMON --> LS
```

## Technology stack (from repository)

| Layer | Choice | Evidence |
|-------|--------|----------|
| Languages | JavaScript (ES5-style IIFEs), HTML, CSS | `assets/**/*.js`, no TypeScript app source |
| UI | Bootstrap 5.3 (CSS + bundle), custom design system | `assets/vendor/bootstrap`, `assets/common/design.css` |
| Icons | Font Awesome 7 (some pages), inline SVG | `package.json`, `index.html` comments |
| Font | Inter variable (bundled) | `assets/common/design.css` |
| Build | Vite 8 | `vite.config.mjs` |
| Mobile | Capacitor 8.5 | `capacitor.config.json`, `package.json` |
| Tests | Node built-in test runner + Playwright | `package.json` scripts |
| PDF | html2pdf.js | `package.json` |
| QR | jsQR | `package.json`, `index.html` |
| Speech | `@capacitor-community/speech-recognition` | `package.json` |

**Not used:** React/Vue/Angular for main UI, Redux, WebSockets, npm workspace monorepo for app code (only `packages/connection-setup`).

## Directory structure

```
ghazal-yaar/
├── *.html                 # Vite entry HTML (screens)
├── config.js              # POSNIC client — server selection, API, networking
├── indexedDB.js           # Cart, products cache, offline order queue
├── vite.config.mjs        # Multi-page build + classic asset copy
├── capacitor.config.json  # Native app id: com.posnic.captain
├── assets/
│   ├── common/            # Shared JS/CSS, i18n, design tokens
│   ├── {index,kot,cart,me,products,table,...}/  # Page-specific assets
│   └── vendor/            # Vendored third-party assets
├── packages/connection-setup/  # Shared connection UI package
├── scripts/               # i18n build, branding, hooks, release
├── tests/                 # *.test.js (unit) + *.spec.js (Playwright)
├── android-templates/     # Java plugins copied into Capacitor Android
├── ios-templates/         # Swift bridge/plugins
└── docs/                  # Project documentation
```

## Application entry points

Vite `rollupOptions.input` (`vite.config.mjs`) defines **16 production pages**:

| File | Primary purpose |
|------|-----------------|
| `index.html` | Sign-in, server setup, QR/LAN/code |
| `kot-management.html` | Main floor / tables / KOT hub |
| `order-history.html` | Past and open order management |
| `me.html` | Account, settings, navigation hub |
| `discount.html` | Start order: type, table, guests |
| `products.html` | Menu and item selection |
| `cart.html` | Cart review before send |
| `thankyou.html` | Post-submit confirmation |
| `pending.html` | Offline / unsynced orders attention |
| `access-denied.html` | Permission failure |
| `kitchen-message.html` | Voice message to kitchen |
| `help.html` | In-app help |
| `tables.html` | Table management (manager) |
| `payment-settings.html` | Payment collection settings |
| `branch-details.html` | Branch-facing details |
| `my-sales.html` | Staff daily sales |
| `number-card.html` | Printable takeaway number card |

`docs/index.html` is an install landing page for Captain releases (separate from app bundle).

## Navigation structure

**Primary bottom navigation** (`assets/common/navigation.js`) appears on:

- `kot-management.html` → label "Tables"
- `order-history.html` → "Order history"
- `me.html` → "Account"

Other screens use back buttons (`me-back`, editor chrome) or flow links (cart → thankyou).

**Typical order flow:**

```mermaid
sequenceDiagram
  participant F as kot-management.html
  participant D as discount.html
  participant P as products.html
  participant C as cart.html
  participant T as thankyou.html

  F->>D: New order / table
  D->>P: Table & type chosen
  P->>C: Review cart
  C->>T: Sent to kitchen / queued
```

## Component architecture

The codebase is **not component-framework based**. Patterns:

| Pattern | Location | Role |
|---------|----------|------|
| Global namespaces | `CaptainMoney`, `CaptainBill`, `CaptainTables`, `CaptainOrderActions`, … | Feature APIs on `window` |
| `POSNIC` singleton | `config.js` | Server, session, `api.get/post/raw` |
| `I18N` | `assets/common/i18n.js` | Translation + DOM mutation observer |
| jQuery | Several legacy screens | DOM updates (`products`, `thankyou`, parts of KOT) |
| Dialogs | `<dialog>`, Bootstrap modals | Confirm, payments, editors |
| Shared CSS variables | `design.css`, `ui-theme.css`, `appearance.css` | Theming |

**Connection setup package** (`packages/connection-setup/`): host supplies branding, translations callback, and method handlers; package renders method list only.

## State management

| State | Storage | Keys / stores |
|-------|---------|----------------|
| Session & credentials | localStorage + native secure plugin | `posnic.session`, Android `SecureSessionPlugin` |
| Server selection | localStorage | `posnic.server` |
| Language | localStorage | `posnic.language` |
| Currency policy per branch | localStorage | `posnic.money.<branch_id>` |
| Shop wording profile | localStorage cache | `posnic.wording.v1:<scope>` |
| Cart & catalog | IndexedDB | `KioskDB`: `cart`, `products`, `branch`, … |
| Appearance | localStorage | `captain_appearance` |

No centralized Redux/store; pages read/write via `POSNIC`, `indexedDB.js` helpers, and module closures.

## API architecture

### Client rules (`config.js`)

- Base URL: `<origin>/api` (LAN or cloud).
- All authenticated calls go through `POSNIC.api`.
- Errors: `ApiError` with machine-readable `code`.
- LAN requests use shorter timeouts (`LAN_REQUEST_TIMEOUT_MS` = 2500ms).
- Failed LAN request may retry on cloud URL once.

### Endpoint groups (observed in `assets/` and `indexedDB.js`)

**Auth & device**

- `POST /users/kioskMobileLogin`
- `GET /captain/v1/session`
- `POST /captain/v1/refresh`, `POST /captain/v1/logout`
- `GET /captain/v1/discovery`
- `POST /captain/v1/pair`, `POST /captain/v1/enrolment-proof`, `POST /captain/v1/route-proof`
- `POST /captain/v1/connections`

**Captain REST**

- Tables: `GET/POST /captain/v1/tables` (+ close, state, temporary, guests, move, merge, transfer)
- Orders: `POST /captain/v1/orders/edit/preview`
- Bill: `GET /captain/v1/bill`, `POST /captain/v1/bill/reprint`
- Payments: `GET/POST /captain/v1/payments*`, `GET /captain/v1/payment-options`, `GET/POST /captain/v1/payment-settings`
- Kitchen: `GET /captain/v1/kitchen-ready`, `POST /captain/v1/kitchen-audio/*`
- Paper orders: `GET/POST /captain/v1/paper-orders/*`
- Profile: `GET/POST /captain/v1/profile`, `POST /captain/v1/password`, profile phone/email verify flows
- Attendance: `GET/POST /captain/v1/attendance`, settings
- Branch: `GET/POST /captain/v1/branch-details`
- Takeaway: `POST /captain/v1/takeaway-number`

**Legacy sales/items (still heavily used)**

- `POST /sales/getListKot`, `getOrderHistory`, `getTablesWithActiveOrders`, `updateOrder`, `qrOrder`, `myDay`, `requestBillPrint`, …
- `POST /sales/fireKitchenItems`, `serveKitchenItems`, `handoverOrder`, `pendingOnlineOrders`, `voiceIntent`, `transcribe`
- `POST /items/accessQr`, `soldOut`, `instanceItemInsert`, `aiAvailability`
- `POST /authorizations/verify-pin`
- `GET /settings/wording/bundle?locale=`

Exact request/response schemas are **server-defined**; this repo implements clients and tests with fixtures under `tests/support/shop.js`.

## Authentication flow

```mermaid
sequenceDiagram
  participant U as User
  participant I as index.html
  participant O as onboarding.js / access.js
  participant S as POS server

  U->>I: Choose server / scan QR
  I->>S: GET /captain/v1/discovery
  U->>I: Staff login
  I->>S: POST /users/kioskMobileLogin
  S-->>I: Bearer grant + shopKey + branches
  I->>O: Store session (POSNIC.session)
  O->>S: Optional POST /captain/v1/pair
  Note over I,S: Subsequent calls: Authorization Bearer + cookies omit on login
```

PIN lock (`lock.js`) is **local**; password re-auth uses server endpoints.

## External dependencies

| Package | Role |
|---------|------|
| `@capacitor/*` | Native shell, HTTP optional disabled in config |
| `@capacitor-community/speech-recognition` | Voice features |
| `bootstrap` | Modals, grid utilities |
| `@fortawesome/fontawesome-free` | Icons on some screens |
| `html2pdf.js` | PDF generation |
| `jsqr` | QR scanning |
| `sharp` (dev) | Image optimization script |
| `vite`, `@playwright/test`, `acorn` (dev) | Build and test |

All runtime assets are copied into `dist/` for APK/IPA (`copyClassicAssets` in Vite config).

## Build and deployment process

1. `npm run i18n:build` — generates `assets/common/languages.js` from `assets/common/locales/*.json`
2. `check:translations` + `i18n:audit` — completeness gates
3. `vite build` — HTML bundling + asset copy
4. `scripts/check-web-package.js` — package sanity
5. `npx cap sync` + `scripts/install-native-branding.js` — native icons/splash
6. `node build-apk.js` / `build-ipa.js` — release binaries

Version stamping: `scripts/build-version.js` writes `app-build.js` and cache-busts script query strings in built HTML.

## Inter-module communication

- **Custom events**: e.g. `captain:back`, `posnic:language-changed`, Vite preview `captain:preview-updated`
- **Shared globals**: intentional for classic scripts across pages
- **No import graph** between page scripts; load order defined in each HTML file

## Ghazal-specific architectural notes (future)

Per `PRODUCT_DECISIONS.md`:

- **Configurable API base URL** for Ghazal cloud (evolve `config.js` beyond hardcoded `.posnic.io`; pinned server URL already exists).
- **Keep `/captain/v1/*` paths** on the client; server may still be Ghazal-branded at the same paths.
- **New Capacitor `appId` / app name** for Ghazal; `android-templates/` package declarations must move with it.
- **Persian-only UI** — hide language picker; keep `translate="no"` and optional `/settings/wording/bundle` if Ghazal enables it for `fa`.
- Discovery branding: `packages/connection-setup`, native deep links (`SecureSessionPlugin.java` still references `www.posnic.com`) — update in branding/backend phases, not path renames.

## Remaining technical verification

1. Ghazal discovery/pairing payload and whether LAN port **5555** / `/api/runtime-info` behavior matches Posnic.
2. Whether Ghazal POS keeps the same `sales` document shapes and IDs.
3. Exact Ghazal `appId` strings and signing certificates (decision: **new identifiers**, details TBD).