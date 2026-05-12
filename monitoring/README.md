# Monitoring Stack

Prometheus + Grafana + Loki для мониторинга effective-app.

## Запуск

```bash
# Запустить мониторинг стек
docker compose -f docker-compose.monitoring.yml up -d

# Запустить приложение (оно подключится к сети мониторинга)
docker compose up -d
```

## Доступ

- **Grafana**: http://localhost:3000
  - Login: `admin`
  - Password: `admin`
  
- **Prometheus**: http://localhost:9090

- **Loki**: http://localhost:3100

## Что собирается

### Метрики (Prometheus)
- HTTP запросы (latency, status codes)
- Node.js метрики (memory, CPU)
- Custom метрики из `/metrics` endpoint

### Логи (Loki)
- Все логи из Docker контейнеров
- Автоматический парсинг JSON логов от Pino
- Фильтрация по контейнерам, сервисам

## Grafana Dashboards

После запуска в Grafana:

1. **Explore** → выбрать Loki → посмотреть логи
2. **Explore** → выбрать Prometheus → посмотреть метрики
3. Создать свои дашборды или импортировать готовые:
   - Node.js dashboard: ID 11159
   - Docker dashboard: ID 893

## Retention

- **Prometheus**: 30 дней
- **Loki**: 31 день (744 часа)

## Остановка

```bash
docker compose -f docker-compose.monitoring.yml down
docker compose down
```
