import {
  failureLabels,
  taskStatusLabels,
  type FailureReason,
  type TaskStatus,
} from "@/entities/task";
import type { HistoryFilters } from "@/widgets/task-history";
import { addDays, dayStart, DAY_MS, isValidDate } from "../lib/dates";
import { DEFAULT_FROM, DEMO_TO } from "./constants";
import type { StatisticsFilters } from "./types";

export interface StatisticsUrlState {
  filters: StatisticsFilters;
  history: HistoryFilters;
}

// Проверяет параметры ссылки и подставляет значения по умолчанию.
export function parseFilters(params: URLSearchParams): StatisticsUrlState {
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
