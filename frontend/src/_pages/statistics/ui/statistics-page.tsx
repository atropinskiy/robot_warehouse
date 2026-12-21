"use client";

import { useSearchParams } from "next/navigation";
import { useMemo, useRef } from "react";
import { Button } from "@/shared/ui";
import { aggregateReport, selectHistory } from "../mocks/aggregate";
import { demoWarehouses, getMockDataset } from "../mocks/dataset";
import {
  DEMO_FROM,
  DEMO_TO,
  addDays,
  defaultHistory,
  parseFilters,
  serializeFilters,
  type FailureReason,
  type StatisticsFilters,
  type StatisticsUrlState,
} from "../model/filters";
import { StatisticsOverview, TeamActivity } from "./statistics-overview";
import { TaskHistory } from "./task-history";

const fieldLabel = "grid gap-1.75 text-xs text-muted-foreground";
const field =
  "h-10 rounded-[8px] border border-border bg-background px-3 text-[13px] text-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary";
const dateField = `${field} w-[151px] max-[700px]:w-full max-[700px]:min-w-0`;

// Собирает статистику и синхронизирует фильтры с URL.
export function StatisticsPage() {
  const { filters, history } = parseFilters(useSearchParams());
  const { warehouseId, from, to } = filters;
  const { search, status, reason, page } = history;
  const searchRef = useRef<HTMLInputElement>(null);
  const data = getMockDataset();

  const scope = useMemo(
    () => ({ warehouseId, from, to }),
    [warehouseId, from, to],
  );
  // Поиск и пагинация меняют только историю, расчёт сводки не повторяется.
  const report = useMemo(() => aggregateReport(data, scope), [data, scope]);
  const tasks = useMemo(
    () => selectHistory(data, scope, { search, status, reason, page }),
    [data, scope, search, status, reason, page],
  );
  const hasData =
    report.created > 0 ||
    report.completed > 0 ||
    report.failed > 0 ||
    report.utilization !== null;

  function updateUrl(next: StatisticsUrlState, replace = false) {
    const { pathname, search, hash } = window.location;
    const params = serializeFilters(next, new URLSearchParams(search));
    if (`?${params}` === search) return;
    const url = `${pathname}?${params}${hash}`;
    // Ввод поиска заменяет запись, а период можно вернуть кнопкой «Назад».
    if (replace) window.history.replaceState(null, "", url);
    else window.history.pushState(null, "", url);
  }

  function filterByFailure(reason: FailureReason | null) {
    updateUrl({
      filters,
      history: { ...defaultHistory, status: "failed", reason },
    });
    document.getElementById("task-history")?.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
    searchRef.current?.focus({ preventScroll: true });
  }

  return (
    <div className="mx-auto w-full max-w-[1328px] px-12 pt-14 pb-10 max-[1000px]:px-7 max-[1000px]:py-9 max-[700px]:px-5 max-[700px]:py-7">
      <header className="flex items-start justify-between gap-3">
        <div>
          <p className="mb-3.5 text-[11px] tracking-[0.14em] text-muted-foreground uppercase">
            Robot Warehouse / Аналитика
          </p>
          <h1 className="font-display text-[30px]/[1.3] font-medium tracking-[-0.035em] max-[700px]:text-[25px]">
            Статистика
          </h1>
        </div>
        <span className="mt-1.5 shrink-0 text-xs text-muted-foreground">
          Демо-данные
        </span>
      </header>
      <FiltersToolbar
        filters={filters}
        onChange={(next) =>
          updateUrl({ filters: next, history: { ...history, page: 1 } })
        }
      />
      {hasData ? (
        <StatisticsOverview report={report} onSelectReason={filterByFailure} />
      ) : (
        <div className="mt-12 rounded-lg border border-dashed border-border px-5 py-10 text-center">
          <h2 className="font-medium">За этот период пока нет данных</h2>
          <p className="my-3 text-sm text-muted-foreground">
            Выберите другой склад или период.
          </p>
          <Button
            variant="outline"
            onClick={() => updateUrl(parseFilters(new URLSearchParams()))}
          >
            Показать пример
          </Button>
        </div>
      )}
      <TaskHistory
        filters={history}
        result={tasks}
        searchRef={searchRef}
        onChange={(next, replace) =>
          updateUrl({ filters, history: next }, replace)
        }
      />
      {hasData && <TeamActivity users={report.users} />}
      <footer className="mt-16 flex flex-wrap justify-between gap-2.5 border-t border-border pt-5.5 text-[11px] text-muted-foreground max-[700px]:mt-10">
        <span>Без учёта пауз симуляции · Время по Москве, UTC+3</span>
        <span>Демо: 01.09–25.11.2026</span>
      </footer>
    </div>
  );
}

// Позволяет выбрать склад и период отчёта.
function FiltersToolbar({
  filters,
  onChange,
}: {
  filters: StatisticsFilters;
  onChange: (filters: StatisticsFilters) => void;
}) {
  return (
    <div className="mt-9 flex flex-wrap items-end gap-6 max-[700px]:mt-7 max-[700px]:gap-y-4.5">
      <label className={`${fieldLabel} max-[700px]:flex-1`}>
        Склад
        <select
          className={`${field} min-w-[170px] max-[700px]:w-full`}
          value={filters.warehouseId}
          onChange={(event) =>
            onChange({ ...filters, warehouseId: event.target.value })
          }
        >
          <option value="all">Все склады</option>
          {filters.warehouseId !== "all" &&
            !demoWarehouses.some(({ id }) => id === filters.warehouseId) && (
              <option value={filters.warehouseId}>Склад недоступен</option>
            )}
          {demoWarehouses.map(({ id, name }) => (
            <option key={id} value={id}>
              {name}
            </option>
          ))}
        </select>
      </label>
      <div className="flex h-10 items-center gap-5">
        {[
          { label: "Неделя", days: 7 },
          { label: "Месяц", days: 30 },
        ].map(({ label, days }) => {
          const from = addDays(filters.to, 1 - days);
          return (
            <button
              key={days}
              type="button"
              className="cursor-pointer border-b-2 border-transparent py-2.5 text-sm text-muted-foreground aria-pressed:border-primary aria-pressed:text-foreground"
              aria-pressed={filters.from === from}
              onClick={() => onChange({ ...filters, from })}
            >
              {label}
            </button>
          );
        })}
      </div>
      <div className="ml-auto flex gap-3 max-[1000px]:ml-0 max-[700px]:w-full">
        <label className={`${fieldLabel} max-[700px]:flex-1`}>
          С даты
          <input
            className={dateField}
            type="date"
            value={filters.from}
            min={DEMO_FROM}
            max={filters.to}
            onChange={(event) => {
              const { validity, value } = event.currentTarget;
              if (value && validity.valid)
                onChange({ ...filters, from: value });
            }}
          />
        </label>
        <label className={`${fieldLabel} max-[700px]:flex-1`}>
          По дату
          <input
            className={dateField}
            type="date"
            value={filters.to}
            min={filters.from}
            max={DEMO_TO}
            onChange={(event) => {
              const { validity, value } = event.currentTarget;
              if (value && validity.valid) onChange({ ...filters, to: value });
            }}
          />
        </label>
      </div>
    </div>
  );
}
