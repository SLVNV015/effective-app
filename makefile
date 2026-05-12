.PHONY:  start stop down clean logs migrate seed test lint k6 monitoring monitoring-stop monitoring-down

start: ## Запустить Docker Compose (app + postgres)
	docker compose up -d --build

stop: ## Остановить контейнеры (без удаления)
	docker compose stop

down: ## Остановить и удалить контейнеры
	docker compose down

clean: ## Удалить контейнеры и volumes
	docker compose down -v

logs: ## Показать логи приложения
	docker compose logs -f 

logs-db: ## Показать логи базы данных
	docker compose logs -f postgres

migrate: ## Применить миграции
	npm run db:migrate

migrate-deploy: ## Применить миграции в продакшене
	npx prisma migrate deploy

seed: ## Заполнить базу тестовыми данными
	npm run db:seed

test: ## Запустить тесты
	npm test

lint: ## Проверить код линтером
	npm run lint

k6: ## Запустить нагрузочное тестирование
	npm run k6

monitoring: ## Запустить мониторинг (Prometheus + Grafana + Loki)
	docker network create effective-app_monitoring 2>/dev/null || true
	docker compose -f docker-compose.monitoring.yaml up -d

monitoring-stop: ## Остановить мониторинг
	docker compose -f docker-compose.monitoring.yaml stop

monitoring-down: ## Остановить и удалить мониторинг
	docker compose -f docker-compose.monitoring.yaml down

monitoring-logs: ## Показать логи мониторинга
	docker compose -f docker-compose.monitoring.yaml logs -f

status: ## Показать статус контейнеров
	@echo "=== Application ==="
	@docker compose ps
	@echo "\n=== Monitoring ==="
	@docker compose -f docker-compose.monitoring.yaml ps

healthcheck: ## Проверить здоровье приложения
	@curl -s http://localhost:3500/healthz | jq .

