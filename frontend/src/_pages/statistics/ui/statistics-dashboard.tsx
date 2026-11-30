"use client";

import { useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import type { FailureReason } from "@/entities/task";
import { ExportReportButton } from "@/features/export-report";
import { RequestError } from "@/shared/ui";
import { ErrorReasons } from "@/widgets/error-reasons";
import { RobotsLoadChart } from "@/widgets/robots-load-chart";
import { TaskHistory } from "@/widgets/task-history";
import { TasksDynamicsChart } from "@/widgets/tasks-dynamics-chart";
import type { StatisticsSource } from "../api/statistics-source";
import { statisticsSource } from "../api/statistics-api";
import { clipboardTable } from "../lib/clipboard-table";
import {
  dailySheet,
  failuresSheet,
  historySheet,
  robotsSheet,
  statisticsWorkbook,
} from "../lib/report-tables";
import { DEFAULT_FROM, DEMO_TO } from "../model/constants";
import type { StatisticsUrlState } from "../model/filters";
import { historyQuery, reportQuery, warehouseQuery } from "../model/queries";
import type { StatisticsReport } from "../model/types";
import { EmptyReport, StatisticsLoading } from "./feedback";
import { FiltersToolbar } from "./filters-toolbar";
import { SummaryMetrics } from "./summary-metrics";
import { TeamActivity } from "./team-activity";
import {
  sectionDescription,
  sectionSpacing,
  textButton,
} from "./statistics-classes";

interface Props {
  state: StatisticsUrlState;
  onChange: (state: StatisticsUrlState, replace?: boolean) => void;
  source?: StatisticsSource;
}

// Загружает отчёт, собирает экран и связывает его виджеты.
export function StatisticsDashboard({
  state,
  onChange,
  source = statisticsSource,
}: Props) {
  const { filters, history } = state;
  const warehouses = useQuery(warehouseQuery(source));
  const report = useQuery(reportQuery(source, filters));
  const taskHistory = useQuery(historyQuery(source, filters, history));
  const currentReport = report.data;
  const warehouseOptions = warehouses.data ?? [];
  const historySectionRef = useRef<HTMLElement>(null);
  const historySearchRef = useRef<HTMLInputElement>(null);
  const empty =
    currentReport &&
    !currentReport.created &&
    !currentReport.completed &&
    !currentReport.failed &&
    currentReport.utilization === null;

  async function loadExportSheets(snapshot: StatisticsReport) {
    const tasks = await source.getHistoryForExport(filters);
    return statisticsWorkbook(snapshot, filters, warehouseOptions, tasks);
  }

  function showFailures(reason: FailureReason | null) {
    onChange({
      filters,
      history: { search: "", status: "failed", reason, page: 1 },
    });
    // После смены фильтра переводим фокус из причин ошибок в историю.
    requestAnimationFrame(() => {
      historySectionRef.current?.scrollIntoView({
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "instant"
          : "smooth",
        block: "start",
      });
      historySearchRef.current?.focus({ preventScroll: true });
    });
  }

  return (
    <div className="mx-auto w-full max-w-[1328px] px-12 pt-14 pb-10 max-[1000px]:px-7 max-[1000px]:py-9 max-[700px]:px-5 max-[700px]:py-7">
      <header className="flex flex-wrap items-start justify-between gap-6 max-[700px]:gap-3">
        <div>
          <p className="mb-3.5 text-[11px] tracking-[0.14em] text-muted-foreground uppercase">
            Robot Warehouse / Аналитика
          </p>
          <h1 className="font-display text-[30px]/[1.3] font-medium tracking-[-0.035em] max-[700px]:text-[25px]">
            Статистика
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 sm:justify-end">
          <span
            className="flex items-center gap-2 text-[12px] whitespace-nowrap text-muted-foreground before:size-1.5 before:rounded-full before:bg-current max-[700px]:text-[10px]"
            title="Демонстрационные данные: 1 сентября — 25 ноября 2026 года"
          >
            Демо-данные
          </span>
          <ExportReportButton
            filename={`statistics-${filters.from}_${filters.to}.xlsx`}
            loadSheets={
              currentReport ? () => loadExportSheets(currentReport) : undefined
            }
          />
        </div>
      </header>
      <FiltersToolbar
        filters={filters}
        warehouses={warehouseOptions}
        loading={warehouses.isPending}
        onChange={(next) =>
          onChange({ filters: next, history: { ...history, page: 1 } })
        }
      />
      {warehouses.isError && (
        <p className={sectionDescription}>
          Не удалось получить список складов.{" "}
          <button
            className={textButton}
            onClick={() => void warehouses.refetch()}
          >
            Повторить
          </button>
        </p>
      )}
      <div aria-busy={report.isPending}>
        {report.isPending ? (
          <div className={sectionSpacing}>
            <StatisticsLoading />
          </div>
        ) : report.isError ? (
          <div className={sectionSpacing}>
            <RequestError onRetry={() => void report.refetch()} />
          </div>
        ) : (
          currentReport && (
            <>
              <SummaryMetrics report={currentReport} />
              {empty ? (
                <EmptyReport
                  onReset={() =>
                    onChange({
                      filters: {
                        warehouseId: "central",
                        from: DEFAULT_FROM,
                        to: DEMO_TO,
                      },
                      history: {
                        search: "",
                        status: "all",
                        reason: null,
                        page: 1,
                      },
                    })
                  }
                />
              ) : (
                <>
                  <TasksDynamicsChart
                    className={sectionSpacing}
                    daily={currentReport.daily}
                    getCopyText={() =>
                      clipboardTable(dailySheet(currentReport.daily))
                    }
                  />
                  <div
                    className={`${sectionSpacing} grid grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] gap-14 border-t border-border pt-10 max-[1000px]:gap-8 max-[700px]:grid-cols-1 max-[700px]:gap-9 max-[700px]:pt-7`}
                  >
                    <RobotsLoadChart
                      robots={currentReport.robots}
                      averageQueueMs={currentReport.averageQueueMs}
                      getCopyText={() =>
                        clipboardTable(robotsSheet(currentReport.robots))
                      }
                    />
                    <ErrorReasons
                      className="border-l border-border pl-10 max-[1000px]:pl-7 max-[700px]:border-t max-[700px]:border-l-0 max-[700px]:pt-7 max-[700px]:pl-0"
                      total={currentReport.failed}
                      failures={currentReport.failures}
                      onSelectReason={showFailures}
                      getCopyText={() =>
                        clipboardTable(failuresSheet(currentReport.failures))
                      }
                    />
                  </div>
                </>
              )}
            </>
          )
        )}
      </div>
      <TaskHistory
        id="task-history"
        className={sectionSpacing}
        sectionRef={historySectionRef}
        searchRef={historySearchRef}
        scopeKey={JSON.stringify(filters)}
        filters={history}
        result={taskHistory.data}
        pending={taskHistory.isPending}
        error={taskHistory.isError}
        onChange={(next, replace) =>
          onChange({ filters, history: next }, replace)
        }
        onRetry={() => void taskHistory.refetch()}
        getCopyText={(tasks) =>
          clipboardTable(historySheet(tasks, warehouseOptions))
        }
      />
      {currentReport && !empty && <TeamActivity users={currentReport.users} />}
      <footer className="mt-16 flex flex-wrap justify-between gap-2.5 border-t border-border pt-5.5 text-[11px] text-muted-foreground max-[700px]:mt-10 max-[700px]:leading-[1.7]">
        <span>Без учёта пауз симуляции · Время по Москве, UTC+3</span>
        <span>Демо: 01.09–25.11.2026</span>
      </footer>
    </div>
  );
}
