import { CopyButton } from "@/features/copy-to-clipboard";
import {
  formatDuration,
  formatNumber,
  formatPercent,
} from "@/shared/lib/format";
import { clipboardTable } from "../lib/clipboard-table";
import type { StatisticsReport } from "../model/types";
import { summarySheet } from "../lib/report-tables";

const metric =
  "border-l border-border px-7 first:border-l-0 first:pl-0 last:pr-0 max-[1000px]:px-4.5 max-[700px]:odd:border-l-0 max-[700px]:odd:pl-0";
const metricLabel = "text-[13px] text-muted-foreground max-[700px]:text-[12px]";
const metricValue =
  "mt-2.75 font-mono text-[clamp(27px,2.8vw,38px)]/tight font-medium tracking-[-0.06em] whitespace-nowrap max-[700px]:text-[29px]";
const metricHint =
  "mt-2.5 text-[12px]/[1.6] text-muted-foreground max-[700px]:text-[11px]";

// Показывает четыре основных показателя за период.
export function SummaryMetrics({ report }: { report: StatisticsReport }) {
  const change = report.completionChange;
  return (
    <>
      <dl
        className="mt-13 grid grid-cols-4 max-[700px]:mt-9 max-[700px]:grid-cols-2 max-[700px]:gap-y-7"
        aria-label="Основные показатели"
      >
        <div className={metric}>
          <dt className={metricLabel}>Выполнено заданий</dt>
          <dd className={metricValue}>{formatNumber(report.completed)}</dd>
          <dd className={metricHint}>
            {change === null ? (
              "Нет данных для сравнения"
            ) : (
              <>
                <span
                  className={change >= 0 ? "text-success" : "text-destructive"}
                >
                  {change > 0 ? "+" : ""}
                  {formatPercent(change)}
                </span>{" "}
                к прошлому периоду
              </>
            )}
          </dd>
        </div>
        <div className={metric}>
          <dt className={metricLabel}>Среднее выполнение</dt>
          <dd className={metricValue}>
            {formatDuration(report.averageExecutionMs)}
          </dd>
          <dd className={metricHint}>после назначения роботу</dd>
        </div>
        <div className={metric}>
          <dt className={metricLabel}>Загрузка роботов</dt>
          <dd className={metricValue}>{formatPercent(report.utilization)}</dd>
          <dd className={metricHint}>времени в работе</dd>
        </div>
        <div className={metric}>
          <dt className={metricLabel}>Задания с ошибкой</dt>
          <dd className={metricValue}>
            {formatNumber(report.failed)}{" "}
            <small className="text-[17px] tracking-[-0.04em] text-muted-foreground max-[700px]:text-[14px]">
              / {formatPercent(report.failureRate)}
            </small>
          </dd>
          <dd className={metricHint}>среди завершённых попыток</dd>
        </div>
      </dl>
      <CopyButton
        label="Скопировать сводку"
        getText={() => clipboardTable(summarySheet(report))}
      />
    </>
  );
}
