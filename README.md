# Django + React + Inertia.js Boilerplate

Django backend + Inertia.js v3 + React frontend, styled with Tailwind CSS v4 and shadcn/ui.

```
backend/    Django 6.1 project (uv). Views render React pages via inertia-django.
frontend/   Vite + React 19 + Inertia v3 + Tailwind v4 + shadcn/ui (pnpm).
```

Django serves every HTML page. [django-vite](https://github.com/MrBin99/django-vite) injects the
frontend assets: from the Vite dev server (with HMR) in development, from the built
`frontend/dist/manifest.json` in production.

## Prerequisites

- [uv](https://docs.astral.sh/uv/) (installs the Python version in `backend/.python-version`)
- Node.js 22+ and [pnpm](https://pnpm.io/)

## Setup

```sh
make install          # uv sync + migrate, pnpm install
```

Settings come from environment variables; see `backend/.env.example`. Defaults work for local dev
(SQLite at `backend/db.sqlite3`). Set `DATABASE_URL` to use another database.

## Develop

Run both servers, then open http://localhost:8000 (not :5173).

```sh
make dev-backend      # Django on :8000
make dev-frontend     # Vite on :5173 (assets + HMR)
```

## Adding a page

1. Create `frontend/src/pages/Things/Index.tsx` with a default-exported component.
2. Render it from a Django view:

   ```python
   from inertia import render

   def things(request):
       return render(request, "Things/Index", props={"things": [...]})
   ```

3. Add the URL in `backend/config/urls.py`.

Forms: use Inertia's `useForm` on the client. Inertia sends JSON, so read the body with
`common.inertia_utils.request_data(request)`, validate with a Django form, and on failure return the
same page with `props["errors"] = form_errors(form)`. On success, redirect and optionally add a
Django message (`messages.success(...)`), which arrives as `usePage().flash.messages`.

Shared props (available on every page) are set in `backend/common/middleware.py` and typed in
`frontend/src/types/inertia.d.ts`.

## Adding a backend app

```sh
make app name=blog
```

Creates `backend/apps/blog/` (`AppConfig` with `name = "apps.blog"`, `label = "blog"`) and adds
`"apps.blog"` to `INSTALLED_APPS`. There's no `migrations/` folder at first. Once you add models,
run `cd backend && uv run manage.py makemigrations blog`. Apps never import from each other; code
that several apps need goes in `backend/common/`.

## shadcn/ui components

```sh
cd frontend && pnpm dlx shadcn@latest add dialog
```

Components land in `frontend/src/components/ui/`. Import with `@/components/ui/dialog`.

## Test, lint, build

```sh
make test             # pytest (backend)
make lint             # ruff + oxlint
make build            # tsc + vite build -> frontend/dist
```

## Production-mode check (locally)

```sh
make build
cd backend
DJANGO_DEBUG=False uv run manage.py runserver --insecure
```

With `DEBUG=False`, django-vite reads `frontend/dist/manifest.json` and pages load hashed assets from
`/static/assets/`. `--insecure` lets runserver serve static files; a real deployment runs
`collectstatic` and serves them from `backend/staticfiles/` (infra comes later).
