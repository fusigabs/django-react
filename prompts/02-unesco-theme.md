# 02 · UNESCO theme for the frontend

Status: done

## Goal
The frontend uses the UNESCO style guide (https://www.unesco.org/themes/custom/bunesco8/style-guide/index.html): UNESCO colours and the Inter font on every shadcn component, Button/Alert/Badge variants matching the guide's primary, status and gray styles, and Material Symbols icons available through an `<Icon>` component. The Home page shows the result.

## Decisions
- Source of truth: colour hex values and font from the style guide page. unesco.org blocks automated requests to its stylesheet, so sizes, radii and shadows aren't available. **Tokens only** (user choice): change colours and font. shadcn's sizes, radius (`--radius: 0.625rem`), spacing and shadows stay as they are.
- Light theme only (user choice): delete the `.dark { … }` block. Keep the `@custom-variant dark` line so shadcn-generated `dark:` classes still compile; they just never activate.
- Font: Inter via `@fontsource-variable/inter` (self-hosted, same pattern as Geist). `--font-sans: 'Inter Variable', sans-serif`, and headings use it too. Remove `@fontsource-variable/geist`.
- shadcn token mapping (hex written as-is in `:root`; oklch not required):
  - `--background` #FFFFFF, `--foreground` #212121 (UNESCO black)
  - `--card` / `--popover` #FFFFFF, with `-foreground` #212121
  - `--primary` #0077D4 (UNESCO blue), `--primary-foreground` #FFFFFF
  - `--secondary` #F1F4F6 (gray1), `--secondary-foreground` #212121. This keeps shadcn's subtle meaning of "secondary", so it looks like UNESCO's "light" button, not its solid #7F888F "secondary" button. Reason: white text on #7F888F is 3.6:1, which fails WCAG AA.
  - `--muted` #F1F4F6, `--muted-foreground` #4C5054 (gray5). The guide labels #7F888F as "Text", but it fails AA for small text on white.
  - `--accent` #F1F4F6, `--accent-foreground` #212121
  - `--destructive` #D8552C (UNESCO danger)
  - `--border` / `--input` #B1BABE (gray3, "Border on white background")
  - `--ring` #0077D4. The guide gives no focus colour, so this is a default.
  - `--chart-1..5`: dataviz palette #4FB293, #2D9BB1, #4B6AD9, #D6664F, #E4A429
  - `--sidebar*`: same values as the matching base tokens (sidebar #F1F4F6, sidebar-primary #0077D4, sidebar-border #B1BABE, sidebar-ring #0077D4)
- New status tokens (user choice), each registered in `@theme inline` as `--color-*` so `bg-success`, `text-info` and similar work:
  - `--success` #4FB293, `--warning` #E4A429, `--info` #2D9BB1, each with `-foreground` #212121. Dark text because white on these fails AA (2.6:1, 2.0:1, 3.3:1), which is the same choice Bootstrap makes.
  - Tinted alert backgrounds from the guide: `--primary-subtle` #CCE4F6, `--success-subtle` #DCF0E9, `--warning-subtle` #FAEDD4, `--info-subtle` #D5EBEF, `--destructive-subtle` #F7DDD5
- Brand palette as named Tailwind colours in `@theme` (for direct use, e.g. `bg-unesco-blue-3`): `unesco-blue-light` #B2D6F2, `unesco-blue` #0077D4, `unesco-blue-2` #115A9E, `unesco-blue-3` #0E4280, `unesco-gray-1` #F1F4F6, `unesco-gray-2` #D5DADD, `unesco-gray-3` #B1BABE, `unesco-gray-4` #7F888F, `unesco-gray-5` #4C5054, `unesco-black` #212121. Components still use the semantic tokens above; the brand palette is for one-off brand use.
- Button (user choice: core + status): keep `default` (blue), `secondary` (gray1), `outline`, `ghost`, `link` and `destructive` as generated (they recolour through the tokens), and add `success`, `warning` and `info` variants as `bg-<status> text-<status>-foreground hover:bg-<status>/80`. Same pattern as `default`.
- Alert: `pnpm dlx shadcn@latest add alert`, then set variants to `default` (neutral), `primary`, `success`, `warning`, `info` and `destructive`. Each status variant uses `bg-<status>-subtle`, `border-<status>/40` and `[&>svg]:text-<status>` / icon colour `text-<status>`, with text colour `text-foreground`, following the guide's tinted alert style. Note: `text-destructive` on #F7DDD5 would be ~3.2:1, so body text stays foreground.
- Badge as UNESCO tags: `pnpm dlx shadcn@latest add badge`. `default` (blue), `secondary` (gray1, matching the guide's "gray-light" tag), `outline` (the guide's "gray outline" tag) and `destructive` recolour through the tokens. Add `success`, `warning` and `info` (`bg-<status> text-<status>-foreground`).
- Icons: Material Symbols **Outlined** (the style the guide shows) from `@material-symbols/font-400`, via `@import "@material-symbols/font-400/outlined.css"`. That package is 1.6 MB unpacked for all three styles; the full `material-symbols` variable package is 13 MB. New `src/components/icon.tsx`: `<Icon name="search" className? filled? />` renders `<span aria-hidden="true" data-slot="icon" className="material-symbols-outlined …">name</span>`, with a size of `1.25em` by default (overridable with `text-*`) and `filled` setting `FILL` 1 through `font-variation-settings`.
- lucide stays installed and stays `iconLibrary` in `components.json`, because shadcn-generated components (dialog close, select chevron, checkbox tick…) import it and the CLI doesn't support Material Symbols. **App code uses `<Icon>`; lucide only appears inside `components/ui/`.**
- Home page: becomes a small showcase. It keeps the existing greeting form (button now has an icon) and adds a row with each Button variant, a row of Badge variants, and the flash message shown as an `Alert variant="success"` instead of the hand-styled `<p>`. It stays one page with no new routes.

## Out of scope
- Exact UNESCO sizes, radii, shadows and spacing (the stylesheet isn't readable; see Decisions).
- Dark mode.
- Other guide components: cards with coloured titles, tabs, breadcrumb, tables, sliders, banners, footer, cookie bar. Add each one later with the tokens from this plan.
- UNESCO logo or header and footer chrome. The logo is trademarked; the user would provide it.
- Replacing lucide inside shadcn components.

## Steps

### 1. Theme tokens and font
In `frontend/`: `pnpm add @fontsource-variable/inter` and `pnpm remove @fontsource-variable/geist`. Rewrite `src/index.css`:
- swap the Geist import for `@import "@fontsource-variable/inter";` and set `--font-sans: 'Inter Variable', sans-serif`
- replace the `:root` values with the token mapping in Decisions, and add the status and subtle tokens
- add `--color-success`, `--color-success-foreground`, `--color-success-subtle` (and the same for warning, info and primary-subtle/destructive-subtle) to `@theme inline`
- add the `--color-unesco-*` brand palette in a plain `@theme { … }` block
- delete the `.dark` block
Done when: `pnpm build` passes and the Home page at :8000 shows Inter, a blue button and grey borders.

### 2. Button status variants
Edit `src/components/ui/button.tsx` and add `success`, `warning` and `info` to `variant`, in the same pattern as `default`. Don't change other variants or sizes.
Done when: `pnpm build` passes (the variant types compile).

### 3. Alert and Badge
From `frontend/`: `pnpm dlx shadcn@latest add alert badge`. Edit the generated `variant` maps as described in Decisions. Keep the generated structure and slots.
Done when: `pnpm build` passes and both files only use theme tokens (no hex, no custom CSS).

### 4. Material Symbols and `<Icon>`
`pnpm add @material-symbols/font-400`, add `@import "@material-symbols/font-400/outlined.css";` to `src/index.css` (check the package's README/exports for the exact path first), then create `src/components/icon.tsx` as described. Inside Button, the icon should line up like lucide SVGs do. If `gap` and centering don't do it, add `leading-none` to the span.
Done when: `<Icon name="arrow_forward" />` renders the glyph rather than the ligature text, and the woff2 shows up in `dist/assets` after `pnpm build`.

### 5. Home showcase
Update `src/pages/Home.tsx` as described in Decisions. Flash messages use `<Alert variant="success">` with a `check_circle` icon. The submit button gets `<Icon name="send" />`. Add a "Theme" section below the form in the card, or in a second card, with the Button and Badge variants. Use only components and tokens.
Done when: the page renders with no console errors and the greeting round-trip still works.

## Verification
- `make build` (tsc + vite build) passes, and `make lint` passes.
- `make test` still passes (backend untouched).
- Run `make dev-backend` + `make dev-frontend`, open http://localhost:8000, and take a screenshot. Check: the computed font-family on `body` is `Inter Variable`; the default button background is `rgb(0, 119, 212)`; borders are `rgb(177, 186, 190)`; the icons render as glyphs.
- Submit an empty name and check the error text is UNESCO red (#D8552C). Submit "Ada" and check the success Alert appears with a tinted green background (#DCF0E9) and the "Last greeted: Ada" text updates.
- `grep -rn "#[0-9A-Fa-f]\{6\}" frontend/src --include=*.tsx` returns nothing (hex only lives in `index.css`).
- `grep -rn "lucide-react" frontend/src --exclude-dir=ui` returns nothing.

## AGENTS.md updates
In **Stack**, replace "Use theme tokens, not custom CSS." with a theme line: "Theme: UNESCO style guide colours + Inter, light only, defined as tokens in `src/index.css` (semantic shadcn tokens plus `success`/`warning`/`info` with `-foreground`/`-subtle`, and the brand palette `unesco-*`). Use tokens, not hex or custom CSS. Icons: `<Icon name=… />` (Material Symbols Outlined) in app code; lucide only inside `components/ui/`."

## Result
Built as planned. `index.css` holds the UNESCO tokens (light only, Inter, status + subtle tokens, `unesco-*` brand palette). Button gained success/warning/info; Alert (primary/success/warning/info/destructive, tinted) and Badge (adds success/warning/info) were added via the shadcn CLI. `<Icon>` renders Material Symbols Outlined from `@material-symbols/font-400` (494 kB woff2, FILL axis present). Two additions beyond the plan text: the icon CSS is imported into `layer(base)` (it's unlayered otherwise and would override Tailwind `text-*`), and Alert/Badge gained `[data-slot=icon]` selectors next to their `svg` ones so the span icons lay out like SVGs. Home shows a theme showcase card. Verified in Chrome: Inter, #0077D4 button, #B1BABE borders, glyph icons, #D8552C error, #DCF0E9 success alert, no console errors.
