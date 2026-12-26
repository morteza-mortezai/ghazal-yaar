# Branding guidelines — ghazal yaar

## Product identity (implemented, Phase 2 — 2026-12-26)

| Attribute | Value |
|-----------|--------|
| Brand | **Ghazal** (غزال) |
| Application name | **ghazal yaar** |
| Category | Restaurant staff / waiter handheld app |
| Audience | Iranian restaurants using Ghazal POS |
| Primary mark (placeholder) | `assets/common/ghazal-mark.svg` — replace with final brand artwork |
| App identity helper | `assets/common/app-identity.js` (`window.GHAZAL_APP`) |
| Native display name | `capacitor.config.json` → `appName: ghazal yaar` |
| Sign-in subtitle | **Ghazal POS** (was «By Posnic») |

## Historical Captain / Posnic identity (pre-fork reference)

## Current Captain / Posnic identity (observed)

| Element | Current value | Location |
|---------|---------------|----------|
| Product name | Captain | UI, docs, `capacitor.config.json` `appName` |
| Package/npm name | `captain` | `package.json` |
| Android/iOS app ID | `com.posnic.captain` | `capacitor.config.json`, `android-templates/*.java` |
| Tagline on sign-in | "By Posnic" | `index.html` |
| Logo | Teal serving dish + tick | `assets/common/captain-mark.svg` |
| Accent (brand doc) | Teal `#087F8C` | `docs/captain-branding.md` |
| UI accent (design system) | Indigo `#4f46e5` | `assets/common/design.css` `--accent` |
| Favicon | `captain-mark.svg` | All major `*.html` `<link rel="icon">` |
| Repository URLs | `github.com/Posnic/captain` | `package.json` |
| Cloud suffix | `.posnic.io` | `config.js` `CLOUD_SUFFIX` |
| Global API name | `POSNIC` | `config.js` — **technical**, not user-facing |
| Connection cloud logo | `packages/connection-setup/assets/posnic-mark.svg` | Shipped in `dist/` via Vite |
| Install page | Captain, Posnic Innovations | `docs/index.html` |
| Native branding install | Captain icons/splash | `scripts/install-native-branding.js` |
| Signing cert DN | `CN=Posnic Captain, O=Posnic Innovations...` | `scripts/setup-release-signing.js` |
| Translation exclusions | "Captain", "Posnic Cloud" | `scripts/translation-source-exclusions.json` |
| User-visible strings mentioning Captain | e.g. me.html "when Captain opens" | Multiple HTML/JS files — grep `Captain` |
| About / version string | Built from `app-build.js` | `assets/me/script.js` — often includes "Captain" + version |
| KOT print footer | "Captain dev build" / version patterns | `assets/kot/script.js` (tests reference) |

## Rebranding strategy

### User-visible (must change for Ghazal retail)

| Item | Action |
|------|--------|
| Sign-in title and headings | Replace «Captain» with «ghazal yaar» / «غزال» |
| Subtitle «By Posnic» | Replace with Ghazal POS attribution line |
| `captain-mark.svg` usage in UI | New Ghazal mark SVG/PNG |
| Favicon and HTML `<title>` tags | Ghazal titles (Persian) |
| `me.html` and help copy referencing Captain | Persian + Ghazal name |
| `docs/index.html` (if published for Ghazal) | Separate install page or fork |
| Error strings mentioning Captain | e.g. `access.js` shop Wi-Fi transport: "Update Captain" |
| Navigation `aria-label` "Captain" | `navigation.js` |
| Native launcher name | `capacitor.config.json` `appName` |
| Splash screen | Via `install-native-branding.js` assets (when replaced) |

### Technical identifiers

**Approved:** Use **new Ghazal Android/iOS bundle identifiers** (`PRODUCT_DECISIONS.md`). Exact strings TBD before store submit.

| Item | Risk | Recommendation |
|------|------|----------------|
| `com.posnic.captain` | Play Store / MDM / side-by-side install | Replace with Ghazal `appId` (e.g. `ir.ghazal.serve`) — **clean install**, not upgrade in place |
| npm `name: captain` | Internal tooling | May stay during transition; Ghazal CI can rename later |
| `POSNIC` global | Hundreds of references | Keep until backend renamed; optional alias `GHAZAL` is high cost |
| `/captain/v1` API paths | Server contract | **Do not rename client paths** until Ghazal server provides equivalents |
| localStorage keys `posnic.*` | Migration | Preserve or write migration layer on upgrade |
| `captain_*` CSS classes / IDs | Tests, styling | Low user impact; rename gradually |
| `Captain*` JS globals (`CaptainMoney`, …) | Large refactor | Internal; defer unless needed |

### Legal / compliance (do not remove)

**Approved:** Preserve **AGPL obligations and attribution** (`PRODUCT_DECISIONS.md`).

| Item | Action |
|------|--------|
| AGPL-3.0 license | Retain `package.json` license; source offer and license text accessible as required |
| Third-party notices | Bootstrap, Font Awesome, Capacitor, jsQR, html2pdf — keep attribution |
| Open-source upstream | Fork distribution must comply with AGPL |
| Receipt legal copy | **Configurable** (server/shop); verify Iranian requirements before Ghazal-specific defaults |

### Connection setup package

`packages/connection-setup` accepts host branding:

- Host supplies app logo, colors, `translate` callback (`README.md`).
- **Posnic cloud** method uses Posnic symbol — replace with Ghazal cloud branding for Ghazal builds only.

## Asset inventory (files to replace or duplicate)

| Path | Purpose |
|------|---------|
| `assets/common/captain-mark.svg` | Primary logo |
| `images/*` | Marketing/banners (`home.png`, `banner.jpg` fallbacks in Vite) |
| Native mipmap/drawable | Produced by `install-native-branding.js` from source artwork |
| `packages/connection-setup/assets/posnic-mark.svg` | Cloud sign-in row |

## Search commands for implementation phase

```bash
rg -i 'captain|posnic' --glob '*.{html,js,css,json,md,svg}' 
rg 'com\.posnic\.captain'
```

Exclude: `tests/` fixture text, historical `docs/archive`, `node_modules`.

## Ghazal visual direction (summary)

Align with `UI_UX_GUIDELINES.md`:

- Move primary accent from Captain teal/indigo blend to **Ghazal palette** (to be defined by brand team).
- Persian wordmark optional on sign-in; logotype must render well RTL.

## Acceptance criteria (branding phase)

- [x] No user-visible «Captain» or «Posnic» on sign-in, nav, about, or primary English UI strings (server error passthrough such as `Captain is disabled.` unchanged)
- [x] Favicon updated to `ghazal-mark.svg` on all Vite HTML entry points
- [x] `translation-source-exclusions.json` updated for ghazal yaar / Ghazal Cloud
- [x] AGPL and third-party notices still accessible (`LICENSE`, upstream links on `docs/index.html`)
- [ ] Final Ghazal logo (placeholder mark in use)
- [ ] Native launcher icon/splash regenerated on device (`node scripts/install-native-branding.js android|ios` after `cap sync`)
- [ ] `appId` change to Ghazal bundle ID — **pending explicit approval** (still `com.posnic.captain`)

## Phase 2 implementation notes

- User-facing copy in **all 30 locale catalogs** renamed for keys that contained Captain/Posnic (values in non-English locales received automated brand substitution; full translation quality is Phase 3+).
- Upstream logo file `assets/common/captain-mark.svg` retained in repo for reference; UI references use `ghazal-mark.svg`.
- Technical identifiers intentionally unchanged: `com.posnic.captain`, `POSNIC`, `/captain/v1`, `posnic.*` storage, `Captain*` JS globals, `.posnic.io` cloud suffix.