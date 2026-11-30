"use client";

import { useSearchParams } from "next/navigation";
import {
  parseFilters,
  serializeFilters,
  type StatisticsUrlState,
} from "../model/filters";
import { StatisticsDashboard } from "./statistics-dashboard";

// Читает фильтры из URL и сохраняет их изменения.
export function StatisticsPage() {
  const searchParams = useSearchParams();
  const state = parseFilters(new URLSearchParams(searchParams.toString()));

  function updateFilters(next: StatisticsUrlState, replace = false) {
    const params = serializeFilters(
      next,
      new URLSearchParams(window.location.search),
    );
    const url = `${window.location.pathname}?${params}${window.location.hash}`;
    // Native History синхронизируется с useSearchParams без серверной навигации.
    // Ввод поиска заменяет запись, а выбор периода можно отменить кнопкой «Назад».
    if (replace) window.history.replaceState(null, "", url);
    else window.history.pushState(null, "", url);
  }

  return <StatisticsDashboard state={state} onChange={updateFilters} />;
}
