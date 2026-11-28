import { ApiError } from "./api-error";

/**
 * Кастомный fetch для сгенерированного Orval-клиента.
 *
 * - подставляет базовый URL (NEXT_PUBLIC_API_URL)
 * - всегда шлёт куки (credentials: "include")
 * - при 401 пробует обновить токены через /auth/refresh и повторяет запрос
 */

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "";

let refreshPromise: Promise<boolean> | null = null;

/** Обновляет пару токенов по refresh-куке. Один параллельный запрос на всех. */
function tryRefresh(): Promise<boolean> {
  if (!refreshPromise) {
    refreshPromise = fetch(`${API_BASE_URL}/auth/refresh`, {
      method: "POST",
      credentials: "include",
    })
      .then((res) => res.ok)
      .catch(() => false)
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
}

function isAuthEndpoint(url: string): boolean {
  return (
    url.includes("/auth/login") ||
    url.includes("/auth/register") ||
    url.includes("/auth/refresh")
  );
}

async function fetchWithSession(
  input: RequestInfo | URL,
  init?: RequestInit,
): Promise<Response> {
  const target = typeof input === "string" ? API_BASE_URL + input : input;
  const url = target instanceof Request ? target.url : String(target);
  const canRefresh = !isAuthEndpoint(url);
  const retryTarget =
    canRefresh && target instanceof Request ? target.clone() : target;

  const options: RequestInit = { ...init, credentials: "include" };
  const response = await fetch(target, options);

  // Access-токен истёк — пробуем обновить и повторить исходный запрос.
  if (response.status === 401 && canRefresh && (await tryRefresh())) {
    return fetch(retryTarget, options);
  }

  return response;
}

export async function httpClient(
  input: RequestInfo | URL,
  init?: RequestInit,
): Promise<Response> {
  const res = await fetchWithSession(input, init);

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    let body: unknown = text;
    try {
      body = text ? JSON.parse(text) : undefined;
    } catch {
      // не JSON — оставляем текст
    }
    const error = new ApiError(res.status, body);
    error.message =
      typeof body === "object" &&
      body !== null &&
      "message" in body &&
      typeof body.message === "string"
        ? body.message
        : `Ошибка запроса (${res.status})`;
    throw error;
  }

  return res;
}

type RequestOptions = {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  signal?: AbortSignal;
};

type NoContentRequestOptions = RequestOptions & {
  expectNoContent: true;
};

/**
 * Запрос без тела в ответе (например, DELETE → 204): укажите expectNoContent.
 */
export function request(
  path: string,
  options: NoContentRequestOptions,
): Promise<void>;
/**
 * Запрос с JSON в ответе. Для статуса 204 вернётся undefined,
 * поэтому для таких ответов используйте перегрузку с expectNoContent.
 */
export function request<T>(
  path: string,
  options?: RequestOptions,
): Promise<T | undefined>;

export async function request(
  path: string,
  options?: RequestOptions & { expectNoContent?: boolean },
): Promise<unknown> {
  const hasBody = options?.body !== undefined;

  const response = await fetchWithSession(path, {
    method: options?.method ?? "GET",
    headers: hasBody ? { "Content-Type": "application/json" } : undefined,
    body: hasBody ? JSON.stringify(options.body) : undefined,
    signal: options?.signal,
  });

  if (!response.ok) {
    const text = await response.text();
    let body: unknown = text;

    try {
      body = JSON.parse(text);
    } catch {
      // Ответ не JSON (например, HTML): оставляем исходный текст
    }

    throw new ApiError(response.status, body);
  }

  if (response.status === 204 || options?.expectNoContent) {
    return undefined;
  }

  return response.json();
}
