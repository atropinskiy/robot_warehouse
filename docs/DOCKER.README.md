# Запуск в докере

Для одинаковой среды разработки на разных платформах установите Docker с поддержкой Docker Compose Watch:
https://docs.docker.com/get-started/get-docker/

Актуальная версия Docker engine: 29+
Актгальная версия Compose: 5+

## Используемые команды пакетов

В докерфайлах используются стандартные команды пакетов

**frontend**: `pnpm dev`

**backend**: `pnpm start:dev`

Из корня репозитория доступны команды `pnpm docker:dev` для запуска с Watch,
`pnpm docker:up` для запуска в фоне и `pnpm docker:down` для остановки.

### Первый запуск в dev-режиме

```shell
docker compose -f docker-compose.dev.yml up --build --watch
```

### Повторные запуски

```shell
docker compose -f docker-compose.dev.yml up --watch
```

## Запуск production-режима

```shell
docker compose -f docker-compose.prod.yml up --build -d
```

Перед запуском backend сервис `db-init` применяет Prisma schema к базе данных.

Если у пользователя нет доступа к Docker без `sudo`, используйте:

```shell
sudo docker compose -f docker-compose.dev.yml up --build --watch
```

Frontend доступен на `http://localhost` (порт 80). Nginx запускается после того, как frontend и backend проходят healthcheck.

PostgreSQL запускается вместе с backend. Внутри Docker-сети backend подключается к базе `robots` по адресу `db:5432` с параметрами:

```text
DATABASE_URL=postgresql://user:password@db:5432/robots
```

Для разработки данные базы сохраняются в Docker volume `postgres_data` между перезапусками Compose.

## Переменные окружения


### Порт для экспозиции nginx, default: 80

```shell
HTTP_PORT=80 
```

### **URL для серверных запросов (SSR) внутри Docker-сети:**

```shell
INTERNAL_API_URL=http://backend:3000
```

### **URL для клиентских запросов (браузер) — идёт через nginx:**

```shell
NEXT_PUBLIC_API_URL=/api
```

## Зависимости

Изменения `package.json` или `pnpm-lock.yaml` автоматически пересобирают соответствующий образ. Для изменения зависимостей отредактируйте манифесты в `frontend/` или `backend/` и дождитесь завершения пересборки в Compose Watch.
