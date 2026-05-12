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
- **Documentation**: Swagger/OpenAPI (автогенерация из Zod схем)

## Быстрый старт

### С Make (рекомендуется)

```bash
# 1. Установка и настройка
make install              # Установить зависимости
cp .env.example .env      # Настроить .env (обязательно!)

# 2. Запуск приложения + мониторинг
make full-start           # Запустить всё (app + monitoring)

# 3. Миграции и тестовые данные
make migrate              # Применить миграции
make seed                 # Заполнить тестовыми данными

# 4. Проверка
make logs                 # Посмотреть логи
make healthcheck          # Проверить health
```

### Без Make

```bash
# 1. Установка
npm install
cp .env.example .env      # Настроить переменные окружения

# 2. Создать сеть для мониторинга
docker network create effective-app_monitoring

# 3. Запустить приложение
docker compose up -d

# 4. Запустить мониторинг
docker compose -f docker-compose.monitoring.yaml up -d

# 5. Миграции и seed
docker compose exec app npx prisma migrate deploy
docker compose exec app npx prisma db seed
```

## API Endpoints

### Auth
- `POST /api/users/register` - Регистрация нового пользователя
- `POST /api/users/login` - Вход в систему (возвращает access token + refresh token в cookie)
- `POST /api/users/auth-refresh` - Обновление access токена

### Users (требуется авторизация)
- `GET /api/users/:id` - Получить пользователя по ID (свой профиль или любой для ADMIN)
- `GET /api/users` - Список всех пользователей с пагинацией (только ADMIN)
- `PUT /api/users/:id/block` - Заблокировать пользователя (только ADMIN или себя)

### System
- `GET /healthz` - Health check
- `GET /metrics` - Prometheus метрики
- `GET /api-docs` - Swagger UI документация

## Документация API

После запуска приложения Swagger UI доступен по адресу:
- **Swagger UI**: http://localhost:3500/api-docs

Документация автоматически генерируется из Zod схем валидации, что гарантирует синхронизацию с реальным API.

## Мониторинг и Observability

После `make full-start` или `make monitoring` доступны:

### Grafana
- **URL**: http://localhost:3000
- **Логин**: admin
- **Пароль**: admin

**Дашборды**:
1. **Effective App - Metrics** - HTTP метрики (latency, throughput, status codes, memory)
2. **Effective App - Logs** - Логи приложения с фильтрацией по уровням

### Prometheus
- **URL**: http://localhost:9090
- Сбор метрик с приложения каждые 15 секунд
- Метрики доступны на `/metrics` эндпоинте приложения

### Loki
- **URL**: http://localhost:3100
- Агрегация логов через Promtail
- Интеграция с Grafana для визуализации

```bash
# Управление мониторингом
make monitoring          # Запустить мониторинг
make monitoring-stop     # Остановить мониторинг
make monitoring-logs     # Посмотреть логи мониторинга
```

## Тестирование

### Unit и E2E тесты (Jest + Supertest)

```bash
# Запуск всех тестов
npm test

# Или через Make
make test
```

**Требования для тестов**:
- PostgreSQL должен быть доступен на `localhost:5432`
- Создайте `.env.test` файл (см. раздел "Переменные окружения")

**Что тестируется**:
- Регистрация пользователей (валидация, дубликаты, слабые пароли)
- Аутентификация (логин, refresh token)
- Авторизация (доступ к своему профилю, админские права)
- Блокировка пользователей (админ блокирует, заблокированный не может войти)
- Валидация всех полей

**Текущее покрытие**: 30 тестов, все проходят ✅

### Нагрузочное тестирование (k6)

```bash
# Запуск k6 тестов
make k6

# Или напрямую
docker run --rm -i --network=host grafana/k6 run - <k6/load.js
```

**Что тестируется**:
- Регистрация пользователей
- Логин и получение токена
- Получение профиля с авторизацией
- Производительность под нагрузкой

## Переменные окружения

### Production (.env)

```env
NODE_ENV=production
PORT=3500

# JWT секреты (ОБЯЗАТЕЛЬНО минимум 32 символа!)
ACCESS_JWT_SECRET=your-super-secret-access-key-min-32-chars-long
REFRESH_JWT_SECRET=your-super-secret-refresh-key-min-32-chars-long
ACCESS_JWT_EXPIRES_IN=15m
REFRESH_JWT_EXPIRES_IN=30d

# Database (для Docker используйте имя сервиса 'postgres')
DATABASE_URL=postgresql://postgres:postgres@postgres:5432/effective_app?sslmode=disable

# Optional
CORS_ORIGIN=http://localhost:3000
DOMAIN=localhost
LOG_LEVEL=info
DISABLE_RATE_LIMIT=false
```

### Testing (.env.test)

```env
NODE_ENV=test
PORT=3500

# JWT секреты для тестов
ACCESS_JWT_SECRET=test-access-secret-key-min-32-chars-long
REFRESH_JWT_SECRET=test-refresh-secret-key-min-32-chars-long
ACCESS_JWT_EXPIRES_IN=15m
REFRESH_JWT_EXPIRES_IN=30d

# Database (для тестов используйте localhost!)
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/effective_app?sslmode=disable

# Test settings
CORS_ORIGIN=http://localhost:3000
DOMAIN=localhost
LOG_LEVEL=error
DISABLE_RATE_LIMIT=true
```

**Важно**: 
- Для Docker используйте `@postgres:5432` (имя сервиса)
- Для тестов используйте `@localhost:5432` (локальное подключение)

## Разработка

```bash
make dev          # Hot-reload режим (tsx watch)
make lint         # ESLint проверка
make test         # Запуск тестов
make db-studio    # Prisma Studio (GUI для БД)
make k6           # Нагрузочное тестирование
make build        # TypeScript компиляция
```

## Make команды

```bash
# Основные
make help              # Показать все команды
make install           # Установить зависимости
make full-start        # Запустить app + monitoring
make stop              # Остановить всё
make restart           # Перезапустить
make logs              # Логи приложения
make status            # Статус контейнеров

# Тестирование
make test              # Unit + E2E тесты
make k6                # Нагрузочные тесты

# Мониторинг
make monitoring        # Запустить мониторинг
make monitoring-stop   # Остановить мониторинг
make monitoring-logs   # Логи мониторинга

# Очистка
make clean             # Удалить всё + volumes
make rebuild           # Пересобрать образ
```

## Структура проекта

```
src/
├── app.ts                      # Express приложение
├── server.ts                   # HTTP сервер + graceful shutdown
├── config/
│   ├── config.ts              # Env валидация (Zod)
│   ├── cookie.ts              # Cookie настройки
│   └── swagger-zod.ts         # OpenAPI документация
├── lib/
│   └── zod-openapi.ts         # Расширение Zod для OpenAPI
├── middleware/
│   ├── auth.middleware.ts     # JWT аутентификация
│   ├── role.middleware.ts     # Проверка ролей
│   ├── rate-limit.middleware.ts # Rate limiting
│   ├── error.middleware.ts    # Обработка ошибок
│   ├── als.middleware.ts      # AsyncLocalStorage
│   └── metrics.middleware.ts  # Prometheus метрики
├── modules/
│   └── users/
│       ├── user.router.class.ts    # Роутер (класс с DI)
│       ├── user.controller.ts      # Контроллер (стрелочные функции)
│       ├── user.service.ts         # Бизнес-логика
│       ├── user.repository.ts      # Интерфейс репозитория
│       ├── user.repository.impl.ts # Реализация репозитория
│       ├── user.schema.ts          # Zod схемы валидации
│       ├── user.openapi.ts         # OpenAPI схемы
│       ├── user.types.ts           # TypeScript типы
│       ├── user.container.ts       # DI контейнер
│       └── auth.service.ts         # JWT сервис
├── infra/
│   ├── db/
│   │   └── prisma-client.ts   # Prisma клиент
│   ├── logger/
│   │   ├── logger.ts          # Pino logger
│   │   └── http-logger.ts     # HTTP логирование
│   └── metrics/
│       └── metric.ts          # Prometheus метрики
├── common/
│   ├── error/                 # Кастомные ошибки
│   ├── types/                 # Общие типы
│   ├── const/                 # Константы
│   └── als/                   # AsyncLocalStorage
└── __tests__/
    ├── e2e.test.ts           # E2E тесты
    ├── setup.ts              # Настройка тестов
    └── test-env.ts           # Загрузка .env.test

prisma/
├── schema.prisma             # Prisma схема
├── migrations/               # Миграции
└── seed.ts                  # Seed данные

k6/
└── load.js                  # Нагрузочные тесты

monitoring/
├── grafana/
│   └── provisioning/
│       ├── datasources/     # Prometheus + Loki
│       └── dashboards/      # Метрики + Логи
├── prometheus.yml           # Конфиг Prometheus
├── loki.yml                # Конфиг Loki
└── promtail.yml            # Конфиг Promtail
```

## Тестовые данные

После `make seed` доступны:
- **User**: test@example.com / Test123!@#
- **Admin**: admin@example.com / Admin123!@#

Используйте эти учетные данные для тестирования API и k6 нагрузочных тестов.

## Что можно улучшить

### Приоритет 1 (критично)
- [ ] **Redis для блокированных пользователей** - сейчас хранится в памяти AuthService, при рестарте теряется
- [ ] **Больше тестов** - покрыть edge cases, интеграционные тесты для всех модулей
- [ ] **Refresh token rotation** - обновлять refresh token при каждом использовании

### Приоритет 2 (важно)
- [ ] **Rate limiting per user** - сейчас глобальный, нужен per-user
- [ ] **Email верификация** - подтверждение email при регистрации

## Лицензия

ISC
