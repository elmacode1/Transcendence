# Works with the old GNU Make 3.81 shipped with macOS.
DEV  := docker compose
PROD := docker compose -f compose.yaml -f compose.prod.yaml
UP   := up --detach --wait --wait-timeout 180

.DEFAULT_GOAL := all
.PHONY: all up down build re prod logs ps trust smoke test check migrate db clean fclean help

all: .check-docker ## Build and start the application
	@./scripts/setup-env.sh
	@$(DEV) $(UP) --build || { echo "Startup failed. Run 'make logs' to see why."; exit 1; }
	@echo "FeedMe is ready: https://localhost:8443"

up: .check-docker ## Start the containers without rebuilding
	@./scripts/setup-env.sh
	@$(DEV) $(UP)

down: ## Stop the containers (data is kept)
	@$(DEV) down

build: ## Build the images
	@./scripts/setup-env.sh
	@$(DEV) build

re: down all ## Rebuild and restart (data is kept)

prod: .check-docker down ## Start the built version, as for the evaluation
	@./scripts/setup-env.sh
	@$(PROD) $(UP) --build || { echo "Startup failed. Run 'make logs' to see why."; exit 1; }
	@echo "FeedMe (production build) is ready: https://localhost:8443"

logs: ## Follow the logs (one service: make logs s=backend)
	@$(DEV) logs --follow --tail 100 $(s)

ps: ## Show the state of the containers
	@$(DEV) ps

trust: ## Trust the local HTTPS certificate (once per computer)
	@./scripts/trust-cert.sh

smoke: ## Check that the running services can reach each other
	@./scripts/smoke-test.sh

test: ## Run the backend tests in the running container
	@$(DEV) exec backend npm test

check: ## Check formatting, lint and types (needs `npm ci` on your computer)
	@npm run check

migrate: ## Create and apply a migration: make migrate name=add_recipes
	@test -n "$(name)" || { echo "Usage: make migrate name=add_recipes"; exit 1; }
	@$(DEV) run --rm --user "$$(id -u):$$(id -g)" --env HOME=/tmp backend npx prisma migrate dev --name "$(name)"
	@$(DEV) restart backend

db: ## Open a SQL prompt on the database
	@$(DEV) exec db sh -c 'psql -U "$$POSTGRES_USER" "$$POSTGRES_DB"'

clean: ## Remove this project's containers and images (data is kept)
	@$(PROD) --profile development down --rmi local --remove-orphans
	@$(DEV) down --rmi local --remove-orphans
	@docker image rm feedme-backend-prod feedme-caddy-prod >/dev/null 2>&1 || true

fclean: ## DANGER: also delete the database, uploads and certificate
	@echo "This permanently deletes YOUR LOCAL FeedMe database, uploads and HTTPS certificate."
	@printf "Type 'yes' to continue: "; read answer; [ "$$answer" = "yes" ] || { echo "Cancelled."; exit 1; }
	@$(MAKE) --no-print-directory clean
	@$(DEV) down --volumes

help: ## Show this help
	@grep -E '^[a-z]+:.*##' $(firstword $(MAKEFILE_LIST)) | sed -E 's/:.*## /|/' | awk -F'|' '{ printf "  make %-9s %s\n", $$1, $$2 }'

.PHONY: .check-docker
.check-docker:
	@docker info >/dev/null 2>&1 || { echo "Docker is not running. Start it and try again."; exit 1; }
