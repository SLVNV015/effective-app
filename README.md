# Effective App

REST API на Node.js + Express + TypeScript с полным стеком мониторинга и observability.

## Стек

- **Backend**: Express, TypeScript, Zod
- **Database**: PostgreSQL + Prisma ORM
- **Auth**: JWT (access + refresh tokens), bcrypt
- **Security**: Helmet, CORS, Rate Limiting
- **Logging**: Pino + Pino-HTTP
- **Metrics**: Prometheus + prom-client
- **Monitoring**: Grafana + Loki + Promtail
- **Testing**: Jest, Supertest, k6

## Быстрый старт

### С Make (рекомендуется)

```bash
make install              # Установить зависимости
cp .env.example .env      # Настроить .env
make full-start           # Запустить всё (app + monitoring)
make migrate              # Применить миграции
make seed                 # Заполнить тестовыми данными
make logs                 # Посмотреть логи
```

### Без Make

```bash
npm install
cp .env.example .env

# Создать сеть для мониторинга
docker network create effective-app_monitoring

# Запустить приложение
docker compose up -d

# Запустить мониторинг
docker compose -f docker-compose.monitoring.yaml up -d

# Миграции и seed
docker compose exec app npx prisma migrate deploy
docker compose exec app npx prisma db seed
```

## API Endpoints

### Auth
- `POST /api/users/register` - Регистрация
- `POST /api/users/login` - Вход
- `POST /api/users/auth-refresh` - Обновление токена

### Users (требуется авторизация)
- `GET /api/users/:id` - Получить пользователя
- `GET /api/users` - Список пользователей (только ADMIN)
- `PUT /api/users/:id/block` - Заблокировать пользователя (только ADMIN)

### System
- `GET /healthz` - Health check
- `GET /metrics` - Prometheus метрики

## Переменные окружения

```env
NODE_ENV=development
PORT=3500

# JWT (минимум 32 символа)
ACCESS_JWT_SECRET=your-access-secret-key-min-32-chars
REFRESH_JWT_SECRET=your-refresh-secret-key-min-32-chars
ACCESS_JWT_EXPIRES_IN=15m
REFRESH_JWT_EXPIRES_IN=30d

# Database
DATABASE_URL=postgresql://postgres:postgres@postgres:5432/effective_app

# Optional
CORS_ORIGIN=http://localhost:3000
DOMAIN=localhost
LOG_LEVEL=info
```

## Разработка

```bash
make dev          # Hot-reload режим
make lint         # Линтинг
make test         # Тесты
make db-studio    # Prisma Studio
make k6           # Нагрузочное тестирование
```

## Мониторинг

После `make monitoring` доступны:
- **Grafana**: http://localhost:3000 (admin/admin)
- **Prometheus**: http://localhost:9090
- **Loki**: http://localhost:3100

```bash
make monitoring          # Запустить
make monitoring-stop     # Остановить
make monitoring-logs     # Логи
```

## Make команды

```bash
make help              # Все команды
make status            # Статус контейнеров
make healthcheck       # Проверить health
make restart           # Перезапустить
make rebuild           # Пересобрать образ
make clean             # Удалить всё + volumes
```

## Структура проекта

```
src/
├── app.ts                 # Express приложение
├── server.ts              # HTTP сервер + graceful shutdown
├── config/                # Конфигурация
├── middleware/            # Middleware
├── modules/               # Модули (users, etc)
│   └── users/
│       ├── user.router.ts
│       ├── user.controller.ts
│       ├── user.service.ts
│       └── user.repository.ts
├── infra/                 # Инфраструктура
│   ├── db/               # Prisma client
│   ├── logger/           # Pino logger
│   └── metrics/          # Prometheus metrics
└── common/               # Общие утилиты

prisma/
├── schema.prisma         # Prisma схема
├── migrations/           # Миграции
└── seed.ts              # Seed данные

k6/
└── load.js              # Нагрузочные тесты

monitoring/
├── prometheus.yml       # Конфиг Prometheus
├── loki.yml            # Конфиг Loki
└── promtail.yml        # Конфиг Promtail
```

## Тестовые данные

После `make seed`:
- **User**: test@example.com / Test123!@#SecurePass (ID: 123)
- **Admin**: admin@example.com / Admin123!@#SecurePass

## Production

```bash
npm run build
npm run db:migrate
npm start
```
