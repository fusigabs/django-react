# 05 · Django flash messages as toasts

Status: done

## Goal
Any Django message (`messages.success/info/warning/error(request, "…")`) in a view appears as a toast on the next page the user sees, with no per-page code. Each level shows Sonner's rich-colour style for that level, using the UNESCO theme tokens.

Builds on `prompts/01-django-inertia-react-setup.md` (inertia-django already sends Django messages as `page.flash.messages = [{level, message}]`, typed in `frontend/src/types/inertia.d.ts`) and `prompts/02-unesco-theme.md` (tokens in `frontend/src/index.css`).

## Decisions
- **Backend needs no plumbing.** inertia-django 2 `InertiaResponse.build_flash()` already puts `get_messages(request)` into `page.flash.messages` as `{"level": message.level_tag, "message": str(message)}` on every Inertia response, including the GET after a redirect. Views keep using `django.contrib.messages`.
- **Toast library:** shadcn `sonner`, added with `printf 'n\n' | pnpm dlx shadcn@latest add sonner` from `frontend/`. The CLI writes `src/components/ui/sonner.tsx` and installs `sonner` and `next-themes`.
- **Light only:** in `ui/sonner.tsx`, remove the `next-themes` `useTheme` call and pass `theme="light"`. Then `pnpm remove next-themes`. This is a small edit to generated code, like plans 03 and 04.
- **Rich colours from tokens (user choice):** `<Toaster richColors>`. Sonner reads `--{success,info,warning,error}-{bg,border,text}` from the toaster element (`[data-sonner-toaster][data-sonner-theme='light']` in sonner 2.0.8 `styles.css`). shadcn's `ui/sonner.tsx` already sets `--normal-bg` etc. through the Toaster's inline `style`, which beats the stylesheet. Add these to that same `style` object:
  - success: bg `var(--success-subtle)`, border `var(--success)`, text `var(--success-foreground)`
  - info: bg `var(--info-subtle)`, border `var(--info)`, text `var(--info-foreground)`
  - warning: bg `var(--warning-subtle)`, border `var(--warning)`, text `var(--warning-foreground)`
  - error: bg `var(--destructive-subtle)`, border `var(--destructive)`, text `var(--foreground)` (there is no `--destructive-foreground` token)
  - All text is #212121 on a subtle background, which passes WCAG AA. No hex values and no custom CSS.
- **Icons:** keep the lucide icons the CLI generates in `ui/sonner.tsx` (lucide is allowed inside `ui/`), and give each one its brand colour: `text-success`, `text-info`, `text-warning`, `text-destructive` (size stays `size-4`). The brand colour shows in the icon and border; text stays dark.
- **Toaster placement:** mounted once for the whole app with `createInertiaApp({ withApp: (app) => <>{app}<Toaster position="top-right" richColors closeButton /></> })` in `main.tsx`. It sits outside the page component, so it survives page changes. `withApp` is valid together with `pages` and `strictMode` (checked in `@inertiajs/react` types).
- **Position (user choice):** `top-right`.
- **Dismissal (user choice):** every toast has a close button (`closeButton`). success/info/warning close after Sonner's default 4000 ms. Errors get `duration: Infinity` and stay until the user closes them.
- **Flash → toast wiring:** new `frontend/src/lib/flash.ts` exports `showFlashToasts(flash: FlashData)`. For each `flash.messages` entry it calls `toast.success | toast.info | toast.warning | toast.error` by `level`, and `toast.message` for `debug` or any unknown level. Errors are passed `{ duration: Infinity }`. `main.tsx` registers `router.on('flash', (event) => showFlashToasts(event.detail.flash))` at module level, before `createInertiaApp`.
  - Why the module level and not a `useEffect`: Inertia fires the first-load `flash` event in a microtask right after the first render (`fireInitialEvents` in `@inertiajs/core`), which can come before React effects run. Sonner keeps toasts created before `<Toaster>` mounts and replays them on subscribe (sonner 2.0.8 `subscribe` → `getActiveToasts()`), so nothing is lost.
  - Inertia fires `flash` on the first load, after every visit that carries flash data, and for client-side `router.flash()`. It leaves flash out of history (`getWithoutFlashData`), so going back doesn't show a toast again.
- **Pages don't render flash.** Remove the inline flash `Alert` block (and the unused `flash` from `usePage()`) in `Home.tsx`, or every message would show twice.
- **Demo (user choice):** a "Flash messages" card on Home with four buttons: Success (`variant="success"`), Info (`info`), Warning (`warning`), Error (`destructive`). Each calls `router.post('/flash/<level>/', {}, { preserveScroll: true })`. These are plain action buttons, not form submits, so they use `Button`, not `FormSubmit`.
- **Demo endpoint:** `apps/core` view `flash_demo(request, level)`, POST only (`require_POST`). `level` must be one of `success|info|warning|error`, otherwise `Http404`. It calls `getattr(messages, level)(request, <sample text>)` and redirects to `home`. Route `path("flash/<str:level>/", views.flash_demo, name="flash_demo")` in `apps/core/urls.py`. Sample texts: "Saved successfully.", "Heads up: this is an info message.", "Careful: this is a warning.", "Something went wrong.".

## Out of scope
- Toast titles plus descriptions, action buttons, or custom data from Django `extra_tags`.
- `messages.debug` visibility (Django drops it below `MESSAGE_LEVEL = INFO`; the client maps it to a plain toast anyway).
- Dark theme, promise or loading toasts, frontend unit tests (no JS test runner in the repo).

## Steps
### 1. Add and theme the Toaster
From `frontend/`, run `printf 'n\n' | pnpm dlx shadcn@latest add sonner` and check that `src/components/ui/sonner.tsx` exists and `sonner` is in `package.json`. Edit `ui/sonner.tsx` as described in Decisions: remove next-themes and use `theme="light"`, add the rich-colour vars to `style`, and colour the icons. Run `pnpm remove next-themes`. Done when `make build` passes and `grep -r next-themes frontend/src frontend/package.json` finds nothing.

### 2. Wire flash to toasts
Create `frontend/src/lib/flash.ts` (`showFlashToasts`, typed with `FlashData` from `@inertiajs/core`, so `level` comes from `inertia.d.ts`). In `frontend/src/main.tsx`, import `router` from `@inertiajs/react`, `Toaster` from `@/components/ui/sonner` and `showFlashToasts`; register the `flash` listener at module level; add `withApp` to mount the Toaster. Remove the inline flash Alert from `frontend/src/pages/Home.tsx`. Done when `make build` and `make lint` pass, and submitting the greeting form shows a green success toast at the top right instead of the inline alert.

### 3. Demo endpoint and buttons
Add `flash_demo` and its route in `backend/apps/core/` as in Decisions. Add tests in `backend/apps/core/tests.py`. For each level, posting to `/flash/<level>/` redirects to `/`, and the next Inertia GET has `page.flash == {"messages": [{"level": level, "message": …}]}`. A GET to `/flash/success/` returns 405, and `/flash/bogus/` returns 404. Add the "Flash messages" card to `Home.tsx`. Done when `make test` passes and each button shows its toast.

## Verification
- `make test`, `make lint`, `make build` all pass.
- Browser (Playwright Chromium against `make dev-backend` + `make dev-frontend`, open :8000):
  - Click each demo button. A toast appears at the top right with that level's subtle background, brand-colour border and icon, and dark text. Screenshot all four together.
  - Success/info/warning disappear after about 4 s. Error stays until its close button is clicked.
  - Submit the greeting form. One success toast appears and no inline alert.
  - After a toast, reload the page: no toast. Use back/forward: no toast again.
  - First-load path: a full page load with a pending message (POST the greeting form without the `X-Inertia` header, as in `test_form_encoded_post_is_accepted`, then load `/`) shows the toast. This proves the module-level listener catches the initial event.
- No errors in the browser console.

## AGENTS.md updates
- **Stack → Forms:** replace "Django `messages` arrive as `usePage().flash.messages`" with: "Django `messages` show automatically as Sonner toasts: `main.tsx` listens to Inertia's `flash` event and calls `lib/flash.ts` (level → `toast.success/info/warning/error`, debug → `toast.message`; errors stay until closed). Pages never render flash themselves."
- **Stack → Theme:** add "Toasts: one `<Toaster>` mounted via `withApp` in `main.tsx` (top right, richColors, close button). Its rich colours map to the success/info/warning/destructive tokens in `ui/sonner.tsx`, light only (no next-themes)."

## Result
Built as planned. Django messages at every level show as Sonner toasts at the top right, with rich colours mapped to the theme tokens. The browser check confirmed the computed colours match the tokens and that errors persist while the others close after 4 s. It also confirmed no repeat toast on reload or back/forward, and that the first-load path (a non-Inertia POST followed by a full page load) shows the toast. `make test` (12 tests), `make lint` and `make build` pass. Sonner shows at most 3 toasts at once (its default `visibleToasts`), so a 4th stays in the stack until one closes.
