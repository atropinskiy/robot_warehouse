import { queryOptions } from "@tanstack/react-query";
import type { HistoryFilters } from "@/widgets/task-history";
import type { StatisticsSource } from "../api/statistics-source";
import type { StatisticsFilters } from "./types";

// Загружает список складов для верхнего фильтра.
export const warehouseQuery = (source: StatisticsSource) =>
  queryOptions({
    queryKey: ["statistics", "warehouses"],
    queryFn: ({ signal }) => source.getWarehouses(signal),
    staleTime: Infinity,
  });

// Загружает сводный отчёт по складу и периоду.
export const reportQuery = (
  source: StatisticsSource,
  filters: StatisticsFilters,
) =>
  queryOptions({
    queryKey: ["statistics", "report", filters],
    queryFn: ({ signal }) => source.getReport(filters, signal),
    staleTime: 60_000,
    retry: false,
  });

// Загружает страницу истории с учётом её фильтров.
export const historyQuery = (
  source: StatisticsSource,
  filters: StatisticsFilters,
  history: HistoryFilters,
) =>
  queryOptions({
    queryKey: ["statistics", "history", filters, history],
    queryFn: ({ signal }) => source.getHistory(filters, history, signal),
    staleTime: 60_000,
    retry: false,
  });
