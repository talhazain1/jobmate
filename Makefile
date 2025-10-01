# JobMate Development Commands

.PHONY: help dev-infra dev-backend dev-frontend dev-all db-migrate db-seed test lint typecheck clean

help: ## Show this help message
	@echo "JobMate Development Commands:"
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | sort | awk 'BEGIN {FS = ":.*?## "}; {printf "\033[36m%-20s\033[0m %s\n", $$1, $$2}'

dev-infra: ## Start infrastructure services (PostgreSQL, Redis, MinIO)
	cd backend/infrastructure && docker-compose up -d

dev-backend: ## Start backend development server
	cd backend/apps/api && pnpm install && pnpm run start:dev

dev-frontend: ## Start frontend development server
	cd frontend && pnpm install && pnpm dev

dev-all: ## Start both backend and frontend concurrently
	@echo "Starting infrastructure..."
	@$(MAKE) dev-infra
	@sleep 5
	@echo "Starting backend and frontend..."
	@concurrently "cd backend/apps/api && pnpm run start:dev" "cd frontend && pnpm dev"

db-migrate: ## Run database migrations
	cd backend/apps/api && pnpm exec prisma migrate dev

db-seed: ## Seed database with sample data
	cd backend/apps/api && pnpm exec prisma db seed

db-reset: ## Reset database (development only)
	cd backend/apps/api && pnpm exec prisma migrate reset --force

test: ## Run all tests
	cd backend/apps/api && pnpm test
	cd frontend && pnpm test

lint: ## Run linting
	cd backend/apps/api && pnpm run lint
	cd frontend && pnpm run lint

typecheck: ## Run TypeScript type checking
	cd backend/apps/api && pnpm run typecheck
	cd frontend && pnpm run typecheck

clean: ## Clean up Docker containers and volumes
	cd backend/infrastructure && docker-compose down -v
	docker system prune -f

logs: ## Show infrastructure logs
	cd backend/infrastructure && docker-compose logs -f
