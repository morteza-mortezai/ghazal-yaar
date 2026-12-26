# UI/UX guidelines — Ghazal Serve

## Design philosophy

Ghazal Serve should read as a **modern Iranian restaurant operations app**, not a localized skin of Captain. Reuse Captain’s **proven interaction patterns** (floor-first, offline queue, 48px targets) but adjust typography, color, copy, and RTL layout for Iran.

Captain’s shared design intent is documented in comments at the top of `assets/common/design.css`:

- Single accent on actions, not decorative headers
- 4px spacing scale (`--s1`…`--s6`)
- Five-step type scale (`--t-xs`…`--t-xl`)
- 48px minimum touch targets
- System light/dark via `appearance.js`

## Typography

### Current (Captain)

- **UI font:** Inter variable (`assets/vendor/inter/InterVariable.woff2`) via `design.css`
- Weights 100–900

### Ghazal Serve (recommended)

| Role | Font recommendation | Notes |
|------|---------------------|--------|
| Primary UI | **Vazirmatn** or **IRANSansX** (webfont, bundled like Inter) | Excellent Persian readability; OFL/license check before ship |
| Latin fallback | Inter or system-ui | SKU codes, mixed menu names |
| Monospace (codes) | `ui-monospace` | Server addresses |

**Hierarchy** (map to existing tokens):

| Token | Size (current) | Ghazal use |
|-------|----------------|------------|
| `--t-xs` | 12px | Captions, timestamps |
| `--t-sm` | 13px | Secondary labels |
| `--t-base` | 15px | Body |
| `--t-md` | 17px | Section titles |
| `--t-lg` | 20px | Screen titles |

Increase line-height for Persian (+5–10% vs Latin).

## Color

### Current tokens (`design.css`)

| Token | Light value | Role |
|-------|-------------|------|
| `--ink` | `#0f172a` | Primary text |
| `--ground` | `#f1f5f9` | Page background |
| `--surface` | `#ffffff` | Cards |
| `--accent` | `#4f46e5` | Primary buttons |
| `--good` / `--warn` / `--bad` | Green / amber / red | Status |

Brand teal `#087F8C` (`docs/captain-branding.md`) is **logo** color, not always `--accent`.

### Ghazal direction (to finalize with brand)

- Define `--accent` as Ghazal primary (suggest deep jewel tone distinct from Posnic blue/teal).
- Preserve semantic colors for kitchen-ready (good), warnings (held table), errors (sync failed).
- Dark mode: adjust `ui-theme.css` / `appearance.css` pairs for Persian contrast (WCAG AA).

## Spacing and layout

- Keep **4px grid** — already consistent across screens.
- RTL: see `RTL_DESIGN_GUIDELINES.md`; row chevrons on `me.html` already have RTL exception.
- Bottom navigation: three tabs; ensure safe-area `viewport-fit=cover` padding on notched phones.

## Buttons

Patterns in `design.css` / `app-design.css`:

- Primary: filled `--accent`, white text
- Secondary: surface border
- Danger: `--bad` for destructive (sign out, discard)

Ghazal:

- Persian labels; verb-first («ارسال به آشپزخانه»)
- Minimum height 48px (already enforced in many components)

## Inputs

- Use `ui-field` class (`me.html`)
- Server/URL fields: LTR alignment even in RTL UI
- PIN entry: large numeric keypad (`#posnic-lock-keys`)

## Navigation

- **Primary:** bottom bar — Tables, Order history, Account
- **Secondary:** back chevron in `me-head` pattern
- **Deep links:** hash routes in `me.html` (`#language`, `#security`, …) via `assets/me/navigation.js`

Ghazal: Persian labels via i18n; mirror tab order if needed for RTL scanning.

## Cards and lists

- Floor cards: `floor-view.js` / kot dashboard
- Order history rows: status + amount
- Requests cards: `requests-ui.js`

Use consistent corner radius `--radius` (12px) and `--lift` shadow.

## Dialogs

- Native `<dialog>` for blocking flows (disabled Captain, discard)
- Bootstrap modals on menu/KOT (`modal.show`)

Ghazal: action button order RTL-aware; titles in Persian.

## Icons

- Prefer **SVG** (navigation, sign-in) over icon font where possible (Captain moving away from FA on login).
- Status icons on tables (occupied, cleaning) — keep non-textual + `aria-label` translated.

## Mobile usability

- Offline banner must not hide primary actions (tests: `nothing-hides-under-the-clock`)
- Kitchen send feedback: sound + vibration (`CaptainPhone`, preferences)
- Gesture navigation on order detail (`mobile-gestures.js`)

## Accessibility

- `aria-live` on shift status, preference messages
- Translated `aria-label` via i18n attribute observer
- Color contrast in dark mode for table states (`table-detail-contrast` tests)

Ghazal: Persian screen reader testing on Android TalkBack.

## Loading and error states

| Pattern | Example |
|---------|---------|
| Chef loading overlay | `chef-loading.js` |
| Skeleton / spinner on floor refresh | `kot/script.js` |
| Retry language | «دوباره تلاش کنید» — match `en.json` retry strings |
| Offline queue | `pending.html`, order queue UI |

Errors should use **clear Persian**; preserve `ApiError.code` for logic, not display.

## Motion

- `thankyou.html` animation for success moment — keep subtle; respect `prefers-reduced-motion` if added.

## Differentiation from Captain (UX)

| Area | Ghazal Serve emphasis |
|------|------------------------|
| Language | No language picker clutter — Persian default |
| Currency | Toman-first display |
| Dates | Jalali everywhere users see dates |
| Connection | Ghazal cloud + local server copy |
| Help | Iran-specific support channels (TBD) |

## Reference files for designers

- `assets/common/design.css` — tokens
- `assets/common/ui-theme.css` — component polish
- `assets/common/app-design.css` — me rows, cart sheet
- `assets/index/setup.css` — onboarding
- `docs/captain-branding.md` — legacy brand colors