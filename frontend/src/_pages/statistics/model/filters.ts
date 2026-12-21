export const DEMO_FROM = "2026-09-01";
export const DEMO_TO = "2026-11-25";
const DEFAULT_FROM = "2026-11-19";
const DAY_MS = 86_400_000;

export const taskStatusLabels = {
  queued: "В очереди",
  in_progress: "В работе",
  done: "Выполнено",
  failed: "Ошибка",
};

export const failureLabels = {
  no_path: "Маршрут не найден",
  deadlock: "Взаимная блокировка",
  robot_broken: "Робот неисправен",
};

export type TaskStatus = keyof typeof taskStatusLabels;
export type FailureReason = keyof typeof failureLabels;

export interface StatisticsFilters {
  warehouseId: string;
  from: string;
  to: string;
}

export interface HistoryFilters {
  search: string;
  status: TaskStatus | "all";
  reason: FailureReason | null;
  page: number;
}

export const defaultHistory: HistoryFilters = {
  search: "",
  status: "all",
  reason: null,
  page: 1,
};

export interface StatisticsUrlState {
  filters: StatisticsFilters;
  history: HistoryFilters;
}

// Задаёт границу суток по Москве независимо от часового пояса устройства.
export function dayStart(date: string): number {
  return Date.parse(`${date}T00:00:00+03:00`);
}

export function addDays(date: string, days: number): string {
  return new Date(dayStart(date) + 3 * 3_600_000 + days * DAY_MS)
    .toISOString()
    .slice(0, 10);
}

export function dateKey(timestamp: number): string {
  return new Date(timestamp + 3 * 3_600_000).toISOString().slice(0, 10);
}

export function periodBounds({ from, to }: StatisticsFilters) {
  return { start: dayStart(from), end: dayStart(addDays(to, 1)) };
}

export function datesBetween(from: string, to: string): string[] {
  const dates: string[] = [];
  for (let date = from; date <= to; date = addDays(date, 1)) dates.push(date);
  return dates;
}

function isValidDate(value: string | null): value is string {
  return Boolean(
    value &&
    /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    Number.isFinite(dayStart(value)) &&
    dateKey(dayStart(value)) === value,
  );
}

// Проверяет параметры ссылки и подставляет значения по умолчанию.
export function parseFilters(
  params: Pick<URLSearchParams, "get">,
): StatisticsUrlState {
  const rawTo = params.get("to");
  const rawFrom = params.get("from");
  const to = isValidDate(rawTo) ? rawTo : DEMO_TO;
  let from = isValidDate(rawFrom)
    ? rawFrom
    : rawTo
      ? addDays(to, -6)
      : DEFAULT_FROM;
  if (from > to) from = addDays(to, -6);
  // Ограничение защищает график и расчёт от случайного диапазона на десятки лет в URL.
  if (dayStart(to) - dayStart(from) > 365 * DAY_MS) from = addDays(to, -365);
  const rawStatus = params.get("status") ?? "all";
  const rawReason = params.get("reason") ?? "";
  const reason = Object.hasOwn(failureLabels, rawReason)
    ? (rawReason as FailureReason)
    : null;
  const rawPage = Number(params.get("page") ?? 1);
  return {
    filters: { warehouseId: params.get("warehouse") || "central", from, to },
    history: {
      search: (params.get("search") ?? "").slice(0, 200),
      status: reason
        ? "failed"
        : Object.hasOwn(taskStatusLabels, rawStatus)
          ? (rawStatus as TaskStatus)
          : "all",
      reason,
      page: Number.isSafeInteger(rawPage) && rawPage > 0 ? rawPage : 1,
    },
  };
}

// Записывает фильтры, сохраняя остальные параметры ссылки.
export function serializeFilters(
  state: StatisticsUrlState,
  existing = new URLSearchParams(),
): URLSearchParams {
  const params = new URLSearchParams(existing);
  params.set("warehouse", state.filters.warehouseId);
  params.set("from", state.filters.from);
  params.set("to", state.filters.to);
  const optional = {
    search: state.history.search,
    status: state.history.status === "all" ? "" : state.history.status,
    reason: state.history.reason ?? "",
    page: state.history.page === 1 ? "" : String(state.history.page),
  };
  for (const [key, value] of Object.entries(optional)) {
    if (value) params.set(key, value);
    else params.delete(key);
  }
  return params;
}
