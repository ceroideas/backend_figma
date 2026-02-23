.PHONY: up down migrate fresh-db key-generate logs composer-install setup

# Start all services (PHP + Nginx + MySQL + Angular)
up:
	docker compose up -d

# Stop all services
down:
	docker compose down

# Run Laravel migrations
migrate:
	docker compose exec app php artisan migrate

# Fresh database with migrations
fresh-db:
	docker compose exec app php artisan migrate:fresh

# Generate Laravel app key
key-generate:
	docker compose exec app php artisan key:generate

# View logs for all services
logs:
	docker compose logs -f

# View frontend logs only
logs-frontend:
	docker compose logs -f frontend

# Install backend dependencies
composer-install:
	docker compose exec app composer install

# Full setup: build, start, run migrations, generate key
setup:
	docker compose up -d --build
	@echo "Waiting for containers to be ready..."
	@sleep 10
	docker compose exec app composer install
	docker compose exec app php artisan key:generate
	docker compose exec app php artisan migrate
	@echo ""
	@echo "Backend API running at http://localhost:8000"
	@echo "Frontend running at http://localhost:4200"
