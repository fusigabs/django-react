## How we build features

For a new feature or a change across several files. Small fixes and questions skip this.

1. **Understand.** Read the code involved. Open an earlier plan only if this feature builds directly on it (pick by file name). Read the current docs pages for the APIs you'll use, and load a matching skill if one exists (e.g. the Expo, Clerk, Sanity, Sanity Context, or TypeSafe skills). Don't write version-specific APIs from memory.
2. **Ask.** If a real decision is unclear (scope, visible behavior, data shape), ask in the question panel, batching questions into one round and following up only if the answers raise new ones. Pick defaults for the rest and list them. If a decision in this file looks wrong, raise it instead of changing it.
3. **Plan.** Copy `prompts/TEMPLATE.md` to `prompts/NN-feature-name.md` (next number) and fill it in. The plan must be self-contained, so a fresh session can build it from this file plus the plan alone.
4. **IMPORTANT: stop and wait.** Write no app code until the user approves the plan. Ask for approval in the question panel (approve, or request changes). If they request changes, update the plan and ask again. On approval, set `Status: approved`.
5. **Build** step by step, checking each one. If a step turns out wrong, stop and explain instead of redesigning.
6. **Close out.**
   - Run the plan's Verification and give the report described under Reporting.
   - Add a short `## Result` to the plan and set `Status: done`.
   - Update this file: put each lasting decision in the section it belongs to. Replace or remove rules that are no longer true instead of appending. Keep this file under 150 lines.

## Reporting

End every piece of work that changes code (features and fixes, not answers to questions) with this report. Use these headings in this order, and leave out any section that would be empty.

- **Done:** one line on the outcome, then the files changed and what changed in each.
- **Verified:** each check with ✅ or ❌ and its evidence (command output, screenshot). List what wasn't checked as ❌ with the reason. Never mark something ✅ without running it.
- **You need to:** numbered actions only the user can take, such as keys, dashboard settings, manual steps in Sanity, or assets to provide.
- **Test it yourself:** numbered steps to reproduce the result from a fresh start, ending with `Expected:` and what the user should see.
- **Notes:** defaults picked, trade-offs, and anything left for later.

## Stack
- `backend/`: Django 6.1 + inertia-django 2 (Inertia v3 protocol), managed with uv (`pyproject.toml`, `uv.lock`). Project package `config`. Apps live under `backend/apps/<name>/` (dotted path `apps.<name>` in `INSTALLED_APPS`, set `name = "apps.<name>"` and keep `label = "<name>"` in each app's `AppConfig`), each with its own `migrations/` only if it defines models. First app: `apps.core`. Each app owns its routes in `apps/<name>/urls.py` (`urlpatterns`); `config/urls.py` only holds one `path("<prefix>/", include("apps.<name>.urls"))` line per app, so removing an app means deleting that one line. Settings read env vars (`backend/.env.example`); single `config/settings.py`.
- App boundaries: apps are self-contained and never import from each other. Code needed by more than one app goes in `backend/common/`, a plain package (not a Django app: no `AppConfig`, no models, not in `INSTALLED_APPS`) that never imports from `apps/`. When apps must interact, use signals or an explicitly agreed service function, never another app's models or views.
- `frontend/`: React 19 + Inertia v3 (`@inertiajs/react`, `@inertiajs/vite`) + Vite 8 + Tailwind v4 + shadcn/ui (Radix, `radix-nova` style), TypeScript 7, managed with pnpm.
- django-vite connects them: Django serves all HTML (`backend/templates/base.html`); assets come from the Vite dev server when `DEBUG`, else from `frontend/dist/manifest.json`. Vite `base` must stay `/static/` (= `STATIC_URL`).
- Pages are `frontend/src/pages/**/*.tsx` (default export), rendered from views with `inertia.render(request, "Name", props=...)`.
- Forms: Inertia posts JSON, so read input with `common.inertia_utils.request_data()`, validate with a Django form, return errors as `props["errors"] = form_errors(form)`, redirect on success. Django `messages` (`messages.success/info/warning/error`) show automatically as toasts: `main.tsx` listens to Inertia's `flash` event and calls `lib/flash.ts` (level → `toast.success/info/warning/error`, debug → `toast.message`; errors stay until closed). Pages never render flash themselves.
- Shared props: `common/middleware.py` (`inertia.share`), typed in `frontend/src/types/inertia.d.ts`. Keep both in sync.
- Form UI: build fields with `@/components/form` (`InputField`, `SelectField` (Radix), `ComboboxField` (searchable Popover + Command for long lists; options need string labels, search matches labels only), `RadioGroupField`, `CheckboxField`, `CheckboxGroupField`). Each takes `label`, `value` (`checked` for CheckboxField), `onChange(value)` (a value, never an event), `error` (pass `form.errors.x`), `description`, `required`, `disabled`, `id`, `name`. Don't hand-assemble `Label` + control + error markup in pages. New field types go in `components/form/` and follow the same pattern on shadcn `field`. Select lists open below the trigger (`popper`, the default in `ui/select.tsx`); select and combobox lists cap at 18rem and scroll. Every form submit button is `<FormSubmit loading={form.processing} loadingText?="Saving…">` from `@/components/form`. It's always `type="submit"`, disabled while loading (which blocks double submits), shows a spinner, and passes other props (`variant`, `size`, `form`, `className`, `disabled`) to `Button`.
- CSRF: `createInertiaApp` sets `xsrfCookieName: 'csrftoken'`, `xsrfHeaderName: 'X-CSRFToken'`. Don't remove.
- Add shadcn components with `pnpm dlx shadcn@latest add <name>` from `frontend/`; don't hand-write them. If it asks to overwrite an existing file, it stops there and later components aren't written. Answer no (`printf 'n\n' | pnpm dlx shadcn@latest add …`) and check every file was created.
- Theme: UNESCO style guide colours + Inter, light only, all tokens in `frontend/src/index.css` (shadcn semantic tokens, plus `success`/`warning`/`info` with `-foreground`/`-subtle`, `primary-subtle`, `destructive-subtle`, and the brand palette `unesco-*`). Use tokens, never hex or custom CSS. Guide colours that fail WCAG AA for text (#7F888F) aren't used for text.
- Toasts: Sonner (`@/components/ui/sonner`), one `<Toaster position="top-right" richColors closeButton />` mounted via `withApp` in `main.tsx`. Its rich colours map to the success/info/warning/destructive tokens in the Toaster's `style` (`--{type}-bg/-border/-text`), with icons in the brand colour. Fixed `theme="light"`, no next-themes. Call `toast` from `sonner` for client-only toasts.
- Icons: `<Icon name="…" />` from `@/components/icon` (Material Symbols Outlined, a `span[data-slot=icon]`) in app code; lucide only inside `components/ui/`. When a shadcn component styles `svg` children, add matching `[data-slot=icon]` selectors.
- Git: repo on `main`; root `.gitignore` covers venvs, `**/__pycache__/`, caches, `*.sqlite3`, `.env*` (except `.env.example`), `node_modules`, `frontend/dist`, `.claude/settings.local.json`.
- Database: SQLite locally; `DATABASE_URL` overrides. SSR is off.
- TypeScript 7: no `baseUrl` in tsconfig; the `@/*` alias is defined in both `tsconfig.json` and `tsconfig.app.json` plus `vite.config.ts`.

## Commands
Run from the repo root: `make install`, `make dev-backend` (Django :8000) + `make dev-frontend` (Vite :5173) — open :8000, `make test` (pytest), `make lint` (ruff + oxlint), `make format`, `make build` (tsc + vite build), `make app name=<name>` (new app in `backend/apps/`, registered in `INSTALLED_APPS`, no `migrations/` until you run `makemigrations <name>`).
