# Ghazal Serve — Project Overview

## Document status

This document describes the **Captain** codebase as it exists in this repository (package name `captain`, version **1.3.30**, AGPL-3.0) and frames the **Ghazal Serve** product vision. Proposed Ghazal-specific behavior is labeled explicitly.

## Product purpose (current: Captain)

Captain is a **mobile order-taking companion** for the Posnic POS ecosystem. Restaurant floor staff use it to:

- Take orders at the table (dine-in, takeaway, room service patterns).
- Send orders to the kitchen (KOT workflow).
- View and manage active tables and open tickets.
- Review order history, bills, and payment collection (where enabled).
- Respond to customer requests (online order approvals, waiter calls, change/cancel requests).
- Work when the shop network is slow or offline, then sync when connected.

Source description (`package.json`): *"Order-taking app for restaurant floor staff. Talks to a Posnic POS server on the shop Wi-Fi or in the cloud."*

## Ghazal Serve vision (proposed)

**Ghazal Serve** (working name) is a fork of Captain repositioned for the **Iran market**:

| Goal | Description |
|------|-------------|
| Language | **Persian (fa-IR) only** for all user-facing UI |
| Layout | Full **RTL** experience, not a global `dir=rtl` shortcut |
| Branding | **Ghazal** identity; remove user-visible Captain/Posnic branding where appropriate |
| Terminology | Consistent Iranian restaurant and POS vocabulary |
| Backend | Integrate with **Ghazal POS** (future); preserve API contracts until Ghazal backend compatibility is verified |
| Maintainability | Keep Captain’s architecture; document for human and AI-assisted development |

## Relationship with Ghazal POS (planned)

**Today (observed in code):**

- All server communication goes through `POSNIC` (`config.js`): LAN till (`:5555`), or cloud `https://<shop-code>.posnic.io/api` (`CLOUD_SUFFIX`, `API_PATH`).
- Authentication: `POST /api/users/kioskMobileLogin` (bearer grant).
- Captain-specific routes under `/api/captain/v1/*` plus legacy `/api/sales/*`, `/api/items/*`, etc.

**Approved Ghazal direction** (see `PRODUCT_DECISIONS.md`):

- **Cloud:** configurable **Ghazal API base URL** (not a fixed hostname baked into the app).
- **Paths:** keep **`/captain/v1/*` and existing sales/items routes** on the client initially.
- **Money:** show **Toman** to users; **preserve backend numeric units** until Ghazal POS documents them—no guessed Rial conversion.

Until Ghazal staging is available, Posnic-compatible behavior in this repo remains the **implementation reference**. Pairing QR format and discovery JSON still need Ghazal server specs in Phase 8.

## Approved product decisions

Full table: **`docs/PRODUCT_DECISIONS.md`** (2026-12-26), including Persian-only UI, new native app identifiers, voice feature preservation, configurable receipts, and AGPL compliance.

## Target users

| Role | Primary screens | Typical tasks |
|------|------------------|---------------|
| Waiter / floor staff | `kot-management.html`, `discount.html`, `products.html`, `cart.html` | Select table, build cart, send to kitchen, view kitchen-ready state |
| Senior floor / captain role | Same + `order-history.html`, table actions on floor | Edit orders, move/merge tables, transfer items, handover |
| Staff (any) | `me.html`, `my-sales.html`, `help.html` | Profile, shift, preferences, sales summary |
| Manager-capable staff | `tables.html`, `payment-settings.html`, `branch-details.html`, attendance settings | Table layout, payment collection toggle, branch copy, mobile attendance |
| New handset setup | `index.html` | QR scan, Wi-Fi discovery, shop code, staff login |

There is no separate “admin” app; permissions come from the **POS server** (API 403/denied flows, `access-denied.html`).

## Supported platforms

| Platform | Technology | Notes |
|----------|------------|--------|
| Web (dev/preview) | Vite dev server (`npm run dev`, port 5173) | Classic scripts, not ES modules for app code |
| Android | Capacitor 8 (`com.posnic.captain`) | APK via `build-apk.js`; native plugins in `android-templates/` |
| iOS | Capacitor 8 | IPA via `build-ipa.js`; templates in `ios-templates/` |

Node **≥ 22** required. Dependencies are bundled for **offline-first** operation (no CDN scripts in production pages).

## Main features (feature inventory)

### Connection and security

- Shop discovery (QR, LAN scan, manual address/code) — `index.html`, `packages/connection-setup/`, `assets/common/onboarding.js`, `setup-flow.js`
- Multi-path server resolution (pinned → LAN → cloud) — `config.js`
- Bearer session, refresh, logout — `assets/common/access.js`
- Device pairing (`/captain/v1/pair`, enrolment/route proof)
- Optional PIN lock vs password login — `assets/common/lock.js`
- Android LAN transport when cellular is default — `CaptainFetch` / `LocalNetworkPlugin`

### Floor and orders

- Table grid / floor view with occupancy and service states — `kot-management.html`, `assets/common/floor-view.js`, `assets/kot/dashboard.js`
- New order entry (dine-in / takeaway / room) — `discount.html`, `assets/table/entry.js`
- Menu browsing and cart — `products.html`, `cart.html`, `indexedDB.js`, `assets/products/script.js`
- Send to kitchen, offline queue — `indexedDB.js`, `assets/common/order-queue.js`
- KOT list and order detail — `assets/kot/script.js`, `assets/kot/order-view.js`
- Inline order editor — `assets/kot/inline-editor.js`, `assets/order-history/editor.js`
- Table move, merge, group move, item transfer — `group-move.js`, `item-transfer.js`, `transfer-screen.js`
- Guest count updates — `guest-update.js`
- Paper order capture (photo OCR pipeline) — `assets/common/paper-order.js`
- Voice order and kitchen audio messages — `voice-order.js`, `kitchen-message.js`, Capacitor speech recognition

### Bills and payments

- Bill review and reprint — `assets/common/bill-review.js` (`/captain/v1/bill`, `/sales/requestBillPrint`)
- Table payment collection on handset — `assets/common/captain-payments.js`
- Guest bills — `assets/common/guest-bills.js`
- Takeaway number — `/captain/v1/takeaway-number`

### Customer and online flows

- Pending online orders / approvals — `assets/common/online-approvals.js`, `pending.html`
- Waiter calls and change requests — `assets/common/requests.js`, `requests-ui.js`
- QR table ordering from customer — `order-queue-ui.js` (`/sales/qrOrder`)

### Staff and settings

- Profile, password, phone/email verification — `assets/me/profile.js`
- Shift attendance — `assets/me/shift.js`
- My sales today — `my-sales.html`, `/sales/myDay`
- Language picker (30 languages today) — `assets/common/i18n.js`, `me.html#language`
- Appearance (light/dark/system) — `assets/common/appearance.js`
- Printing preferences, number card — `number-card.html`, `phone-preferences.js`
- Help — `help.html`, `assets/me/help.js`

### Real-time behavior (polling, not WebSocket)

The app uses **HTTP polling** on visible screens, for example:

- Kitchen ready — `kitchen-notices.js` (~10s)
- Floor table state — `kot/script.js`
- Online requests — `requests-ui.js`
- Order history — `order-history/script.js`

No WebSocket usage was found in `assets/`.

## Scope of the Ghazal project

### In scope (future phases, after documentation approval)

- Persian UI, RTL, Ghazal branding, Iran conventions (Jalali dates, Persian digits, Toman display policy per backend).
- Ghazal POS endpoint/configuration once specified.

### Out of scope for initial fork documentation

- Changing AGPL license or removing required attribution.
- Rewriting the app as a SPA framework migration.
- Inventing Ghazal API endpoints not backed by a server spec.

## Features that should remain unchanged (unless explicitly approved)

Per `AGENTS.md` and observed architecture:

- **Duplicate prevention** and **durable order recovery** (`indexedDB.js`, order queue).
- **Payment integrity** and idempotent payment APIs.
- **Authentication and access checks** (`access.js`).
- **Automatic** security behaviors (CSRF recovery on login, shop-key verification before server switch).
- **Offline-first** asset bundling.
- Optional shop workflows **default off** until enabled in module settings (e.g. table cleaning, mobile attendance).

## Reference documentation in this repo

Existing docs (not replaced by this pack): `README.md`, `docs/LANGUAGES.md`, `docs/captain-branding.md`, `docs/CAPTAIN_ACCESS.md`, `docs/RESTAURANT_READINESS.md`, and others under `docs/`.