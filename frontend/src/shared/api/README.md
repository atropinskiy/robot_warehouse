# shared/api

HTTP-клиент для запросов к backend и класс ошибки `ApiError`. Импортируйте из `@/shared/api`.

## Адрес API

Базовый адрес берётся из `NEXT_PUBLIC_API_URL`. В Docker это `/api`: nginx убирает префикс и проксирует запрос на backend. При локальном запуске вне Docker-шлюза Next.js проксирует `/api` на `API_PROXY_TARGET` из `frontend/.env`.

## `request`

```ts
import { request } from "@/shared/api";

type Robot = { name: string; role: "lifter" | "runner" };

// GET с JSON в ответе
const robots = await request<Robot[]>("/robots");

// POST с телом
const created = await request<Robot>("/robots", {
  method: "POST",
  body: { name: "Mule", role: "lifter" },
});

// Ответ без тела (например, 204)
await request("/robots/1", { method: "DELETE", expectNoContent: true });
```

Тело отправляется как JSON, заголовок `Content-Type` ставится автоматически.
Для ответа 204 возвращается `undefined`. Оба клиента отправляют cookies и при 401 пробуют обновить сессию и повторить исходный запрос. Вход, регистрация и обновление сессии пропускают повтор.

## Использование с TanStack Query

Передавайте `signal`, чтобы Query мог отменить запрос:

```ts
useQuery({
  queryKey: ["robots"],
  queryFn: ({ signal }) => request<Robot[]>("/robots", { signal }),
});
```

## Ошибки

- `ApiError` — сервер ответил неуспешным статусом. Поля: `status` и `body` (разобранный JSON или исходный текст, если ответ не JSON).
- Любая другая ошибка (например, `Failed to fetch`) — запрос не дошёл до сервера.

```ts
if (error instanceof ApiError && error.status === 404) {
  // ...
}
```

## Что здесь не реализовано

Предзагрузка данных на сервере (SSR).

## QueryClientProvider

Провайдер лежит в `src/app/api/query-provider.tsx` и подключён в корневом `layout.tsx` через `Providers` из `src/app/bootstrap`. На сервере создаётся новый `QueryClient`, в браузере — один на вкладку. Данные считаются свежими 30 секунд. При ошибке запрос повторяется один раз. Возврат фокуса к окну не запускает повторный запрос.

## Тесты

```bash
pnpm test
```
