.PHONY: install dev-backend dev-frontend build test lint format app

install: ## Install backend and frontend dependencies, apply migrations
	cd backend && uv sync && uv run manage.py migrate
	cd frontend && pnpm install

dev-backend: ## Django dev server on http://localhost:8000
	cd backend && uv run manage.py runserver

dev-frontend: ## Vite dev server (assets + HMR) on http://localhost:5173
	cd frontend && pnpm dev

build: ## Type-check and build frontend assets into frontend/dist
	cd frontend && pnpm build

test: ## Backend tests
	cd backend && uv run pytest

lint: ## Lint backend (ruff) and frontend (oxlint)
	cd backend && uv run ruff check . && uv run ruff format --check .
	cd frontend && pnpm lint

format: ## Auto-fix backend lint and formatting
	cd backend && uv run ruff check --fix . && uv run ruff format .

app: ## Create a Django app in backend/apps/ and register it: make app name=blog
	@echo "$(name)" | grep -Eq '^[a-z][a-z0-9_]*$$' \
		|| { echo "Usage: make app name=<name>  (lowercase letters, digits, underscores)"; exit 1; }
	@test ! -e backend/apps/$(name) || { echo "backend/apps/$(name) already exists"; exit 1; }
	mkdir backend/apps/$(name)
	cd backend && uv run manage.py startapp $(name) apps/$(name)
	rm -r backend/apps/$(name)/migrations
	printf 'from django.urls import path  # noqa: F401\n\nfrom . import views  # noqa: F401\n\nurlpatterns = []\n' > backend/apps/$(name)/urls.py
	cd backend && uv run python -c 'import pathlib, re; \
		p = pathlib.Path("apps/$(name)/apps.py"); \
		p.write_text(re.sub(r"name = .*", "name = \"apps.$(name)\"\n    label = \"$(name)\"", p.read_text())); \
		p = pathlib.Path("config/settings.py"); \
		p.write_text(re.sub(r"(INSTALLED_APPS = \[.*?)(\n\])", "\\1\n    \"apps.$(name)\",\\2", p.read_text(), count=1, flags=re.S))'
	cd backend && uv run ruff check --fix --quiet apps/$(name) && uv run ruff format --quiet apps/$(name)
	@echo "Created apps.$(name) and added it to INSTALLED_APPS."
	@echo "To route it, add one line to backend/config/urls.py: path(\"$(name)/\", include(\"apps.$(name).urls\")),"
	@echo "After adding models, run: cd backend && uv run manage.py makemigrations $(name)"
