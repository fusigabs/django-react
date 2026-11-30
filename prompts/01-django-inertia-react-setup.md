# 01 · Django + Inertia v3 + React (shadcn, Tailwind) setup

Status: done

## Goal
Running `uv run manage.py runserver` in `backend/` and `pnpm dev` in `frontend/` serves a Django-rendered Inertia v3 React page at http://localhost:8000, styled with Tailwind v4 and shadcn/ui, with hot reload. `pnpm build` plus Django with `DEBUG=False` serves the same page from built assets.

## Decisions
- Layout: `backend/` (Django project), `frontend/` (Vite + React app). `infra/` comes later and is not created now.
- Python: uv project in `backend/` (`pyproject.toml`, `uv.lock`, `backend/.venv`), `requires-python = ">=3.13"` (local is 3.15.2). The existing root `.venv` is left as is; the user can delete it.
- Python deps: `django` (6.1.x), `inertia-django` (2.0.x, supports the Inertia v3 protocol), `django-vite` (3.2.x), `dj-database-url`. Dev: `pytest`, `pytest-django`, `ruff`.
- JS: pnpm. `react`/`react-dom` 19, `@inertiajs/react` + `@inertiajs/vite` 3.x, `vite` 8, `@vitejs/plugin-react`, `tailwindcss` + `@tailwindcss/vite` 4, TypeScript (whatever version `create vite` pins).
- shadcn: Radix base, CSS variables, `neutral` base color, alias `@/*` → `frontend/src/*`. Starter components: `button`, `card`, `input`, `label`.
- Database: SQLite at `backend/db.sqlite3` by default. `DATABASE_URL` overrides it via `dj-database-url`, so Postgres can be swapped in during infra work.
- Settings read env vars (`DJANGO_SECRET_KEY`, `DJANGO_DEBUG`, `DJANGO_ALLOWED_HOSTS`, `DATABASE_URL`) with dev-safe defaults; documented in `backend/.env.example`. A single `config/settings.py` for now, no split settings.
- Django project package: `config`. First app: `core` (home page, shared props).
- Asset wiring: django-vite. Vite `base: "/static/"`, entry `src/main.tsx`, `build.manifest: "manifest.json"`, `outDir: "dist"` (i.e. `frontend/dist`). Django adds `frontend/dist` to `STATICFILES_DIRS` and sets `manifest_path` to `frontend/dist/manifest.json`. `dev_mode` follows `DEBUG`.
- Vite dev server: port 5173, `strictPort: true`, `server.origin = "http://localhost:5173"` so CSS asset URLs resolve when the page is served by Django on :8000.
- Inertia client: `createInertiaApp` with `pages: "./pages"` (files in `frontend/src/pages/*.tsx`), `strictMode: true`, and `http: { xsrfCookieName: "csrftoken", xsrfHeaderName: "X-CSRFToken" }` (inertia-django README; v3 otherwise defaults to Laravel's names). Use the `@inertiajs/vite` plugin; if it assumes a Laravel layout and fails outside it, fall back to the documented manual `resolve` + `setup` callbacks.
- Root template `backend/templates/base.html` loads `{% vite_hmr_client %}`, `{% vite_react_refresh %}`, `{% vite_asset 'src/main.tsx' %}` and exposes `{% block inertia %}`. Head tags use `data-inertia` (v3).
- SSR: off. No SSR server, no `inertia-django[ssr]` extra.
- Starter page proves the full loop: `Home` shows server props (app name, Django version) in a shadcn Card, plus a form (Input + Button, Inertia `useForm`) that POSTs a name to Django. Django validates it (required, ≤50 chars), returns field errors on failure, and on success adds a Django `messages.success` (exposed by inertia-django as `flash`) and redirects back.
- Shared props via a small `core` middleware using `inertia.share`: `app_name`.
- Root files: `.gitignore` (Python, Node, `.env`, `db.sqlite3`, `frontend/dist`), `README.md` (setup and dev commands), `Makefile` (`install`, `dev-backend`, `dev-frontend`, `build`, `test`, `lint`). No `git init`; the user decides.

## Out of scope
- `infra/` folder, Docker, Terraform, CI/CD, production server (gunicorn/whitenoise), Postgres.
- SSR, auth/user accounts, API/DRF, i18n.
- Frontend unit tests (Vitest), E2E test suite, pre-commit hooks.
- Split settings modules (dev/prod).

## Steps

### 1. Backend scaffold with uv
In `/Users/fusigabs/Code/django-react/backend`: `uv init --app --no-readme --vcs none`, delete the generated `main.py`, set `requires-python = ">=3.13"`. `uv add django inertia-django django-vite dj-database-url` and `uv add --dev pytest pytest-django ruff`. `uv run django-admin startproject config .` then `uv run manage.py startapp core`. Configure `config/settings.py`: env-driven `SECRET_KEY`/`DEBUG`/`ALLOWED_HOSTS`, `DATABASES` via `dj_database_url.config(default=f"sqlite:///{BASE_DIR / 'db.sqlite3'}")`, `TEMPLATES.DIRS = [BASE_DIR / "templates"]`, add `core`. Add `backend/.env.example`. Add `[tool.pytest.ini_options] DJANGO_SETTINGS_MODULE = "config.settings"` and a basic `[tool.ruff]` to `pyproject.toml`.
Done when: `uv run manage.py check` passes and `uv run manage.py migrate` creates the SQLite DB.

### 2. Frontend scaffold with Vite + React + TS
From the repo root: `pnpm create vite@latest frontend --template react-ts`, then `pnpm install` in `frontend/`. Remove the demo files (`App.tsx`, `App.css`, `assets/`, `index.html`, `public/vite.svg`) since Django serves the HTML. Add `@types/node`. Set up `vite.config.ts` with `react()`, `base: "/static/"`, the `@` alias, `server` (port 5173, strictPort, origin), and `build` (`manifest: "manifest.json"`, `outDir: "dist"`, `rollupOptions.input: "src/main.tsx"`). Add `baseUrl`/`paths` for `@/*` to `tsconfig.json` and `tsconfig.app.json` (per the shadcn Vite docs). Temporary `src/main.tsx` that imports `vite/modulepreload-polyfill`.
Done when: `pnpm build` writes `frontend/dist/manifest.json` with a `src/main.tsx` entry.

### 3. Tailwind v4 + shadcn/ui
In `frontend/`: `pnpm add tailwindcss @tailwindcss/vite`, add `tailwindcss()` to Vite plugins, make `src/index.css` start with `@import "tailwindcss";`. Run `pnpm dlx shadcn@latest init -b radix` (answer prompts for the existing Vite project: neutral, CSS variables; do not pass `-d`, which assumes Next.js). Check `components.json` has `tsx: true`, `rsc: false`, `tailwind.css: "src/index.css"`, and aliases under `@/`. Then `pnpm dlx shadcn@latest add button card input label`.
Done when: `src/components/ui/{button,card,input,label}.tsx` and `src/lib/utils.ts` exist and `pnpm build` passes.

### 4. Inertia client
In `frontend/`: `pnpm add @inertiajs/react @inertiajs/vite`, add `inertia()` to Vite plugins. Write `src/main.tsx`: import the modulepreload polyfill and `./index.css`, then `createInertiaApp({ pages: "./pages", strictMode: true, http: { xsrfCookieName: "csrftoken", xsrfHeaderName: "X-CSRFToken" } })`. Read the installed `@inertiajs/vite` source first to confirm it works without `laravel-vite-plugin`; if it doesn't, use the manual `resolve` (`import.meta.glob("./pages/**/*.tsx")`) + `setup` (`createRoot(el).render(<App {...props} />)`) form and drop the plugin. Add `src/types/` with a `PageProps` type for shared props (`app_name`, `flash`, `errors`). Create `src/pages/Home.tsx` (placeholder for now).
Done when: `pnpm build` passes and type-checks.

### 5. Django ↔ Inertia ↔ Vite wiring
In `backend/`: add `inertia` and `django_vite` to `INSTALLED_APPS`, `inertia.middleware.InertiaMiddleware` to `MIDDLEWARE`, `INERTIA_LAYOUT = "base.html"`, `STATICFILES_DIRS = [FRONTEND_DIR / "dist"]`, `STATIC_ROOT = BASE_DIR / "staticfiles"`, and `DJANGO_VITE = {"default": {"dev_mode": DEBUG, "dev_server_port": 5173, "manifest_path": FRONTEND_DIR / "dist" / "manifest.json"}}`, where `FRONTEND_DIR = BASE_DIR.parent / "frontend"`. Write `templates/base.html` (doctype, viewport, `<title data-inertia>`, the django-vite tags, `{% block inertia %}{% endblock %}`). Read inertia-django 2.0's installed source and its `docs/guide/upgrading-to-v3.md` to confirm the layout contract (what `{% block inertia %}` renders, the `<script type="application/json">` page element) and how validation errors are returned.
Done when: with both dev servers running, `curl localhost:8000/` returns HTML containing the Inertia page JSON script and the Vite client tags.

### 6. Starter page and form loop
`core/views.py`: `home` (GET renders `Home` with `django_version` and the recent greeting from session; POST validates `name` and returns errors the inertia-django way, or sets `messages.success` + redirects to `/`). `core/middleware.py`: shares `app_name`. Wire `config/urls.py` (`""` → `home`, keep admin). `frontend/src/pages/Home.tsx`: shadcn Card showing props, flash message, and a `useForm` form with Label/Input/Button showing the field error and processing state. Use the shadcn theme tokens, no custom CSS.
Done when: submitting empty shows an inline error; submitting a name shows the flash and greeting without a full page reload.

### 7. Backend tests
`backend/core/tests.py` using `inertia.test.InertiaTestCase` (run with pytest): GET `/` renders component `Home` with expected props; POST with a valid name redirects and flashes; POST with an empty name returns an error for `name`; POST without a CSRF token is rejected (Django test client with `enforce_csrf_checks=True`).
Done when: `uv run pytest` passes.

### 8. Repo files and docs
Root `.gitignore`, `README.md` (prereqs: uv, pnpm, Node ≥22; install; run both dev servers; build; test; production-mode check), `Makefile` targets. Ruff config passes (`uv run ruff check .`, `uv run ruff format --check .`).
Done when: `make install`, `make test`, `make lint`, `make build` all succeed from a clean checkout state.

## Verification
1. `cd backend && uv run manage.py check && uv run pytest && uv run ruff check .` all pass.
2. `cd frontend && pnpm build` passes (includes `tsc` type check); `dist/manifest.json` exists.
3. Dev mode: start `uv run manage.py runserver` and `pnpm dev`. `curl -s localhost:8000/` contains the `<script type="application/json">` page element with `"component":"Home"`, `@vite/client`, and `src/main.tsx`.
4. Inertia protocol: `curl -s -H "X-Inertia: true" -H "X-Requested-With: XMLHttpRequest" localhost:8000/` returns JSON with `component: "Home"` and the `X-Inertia: true` response header.
5. Browser check (headless Playwright via `pnpm dlx` if it can run here): page renders with Tailwind/shadcn styles applied (button has background color), empty submit shows the error, valid submit shows the flash with no full reload, and the console has no errors. If a headless browser can't run, mark ❌ with the reason and give manual steps.
6. HMR: edit text in `Home.tsx` while the dev server runs; the page updates without reload (checked via the browser in 5, or listed as manual).
7. Production mode: `pnpm build`, then `DJANGO_DEBUG=False DJANGO_ALLOWED_HOSTS=localhost uv run manage.py runserver --insecure` with the Vite server stopped. The page HTML references hashed `/static/assets/*.js` and `*.css`, and those URLs return 200.

## AGENTS.md updates
Add a `## Stack` section: backend/ is Django 6.1 + inertia-django 2 (Inertia v3 protocol), managed with uv; frontend/ is React 19 + Inertia v3 + Vite 8 + Tailwind v4 + shadcn/ui (Radix), managed with pnpm; django-vite connects them; pages live in `frontend/src/pages/` and are rendered from Django views with `inertia.render`; CSRF uses Django's names configured in `createInertiaApp`; SQLite locally, `DATABASE_URL` overrides.
Add a `## Commands` section: install, dev (two processes), test, lint, build.
Add to `## Stack`: add shadcn components with `pnpm dlx shadcn@latest add <name>` from `frontend/`; don't hand-write them.

## Result
Built as planned; all Verification items pass (8 pytest tests, ruff, oxlint, tsc + vite build, curl protocol checks, headless Chrome flow in dev and `DEBUG=False`, HMR).
Deviations and additions found while building:
- TypeScript 7 (pinned by `create vite`) removed `baseUrl`, so `paths` is set without it.
- `optimizeDeps.entries` added to `vite.config.ts`: with no `index.html`, Vite otherwise discovers deps on first load and force-reloads the page.
- `@inertiajs/core` added as a direct dependency so `src/types/inertia.d.ts` can augment `InertiaConfig` under pnpm's strict layout.
- inertia-django has no validation-error helper and Inertia posts JSON (empty `request.POST`), so `core/inertia_utils.py` adds `request_data()` and `form_errors()`.
- Flash arrives as top-level `page.flash` (not a prop); read with `usePage().flash`.
- `base.html` has an empty inline favicon to avoid a `/favicon.ico` 404. oxlint's fast-refresh rule is off for `src/components/ui/**` (shadcn exports variants).
- `STATICFILES_DIRS` skips `frontend/dist` in DEBUG when it hasn't been built; `DJANGO_VITE_DEV_MODE` env var can override dev mode.
- Removed unused `core/models.py` and `core/admin.py`.
