import { ArrowRightIcon, ChevronRightIcon } from "@/shared/icons";
import { formatDuration, formatNumber, formatPercent } from "../lib/format";
import type { StatisticsReport } from "../mocks/aggregate";
import { failureLabels, type FailureReason } from "../model/filters";
import { TasksDynamicsChart } from "./tasks-dynamics-chart";

const sectionTitle = "text-lg font-semibold tracking-tight";
const caption = "mt-1.5 text-xs text-muted-foreground";
const robotStates = [
  { key: "busy", label: "Работа", color: "bg-info" },
  { key: "waiting", label: "Ожидание", color: "bg-warning" },
  { key: "idle", label: "Свободен", color: "bg-[#435161]" },
  { key: "broken", label: "Неисправен", color: "bg-destructive" },
] as const;

// Показывает основные метрики, динамику, загрузку и причины ошибок.
export function StatisticsOverview({
  report,
  onSelectReason,
}: {
  report: StatisticsReport;
  onSelectReason: (reason: FailureReason | null) => void;
}) {
  return (
    <>
      <SummaryMetrics report={report} />
      <TasksDynamicsChart daily={report.daily} />
      <div className="mt-16 grid grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] gap-12 border-t border-border pt-9 max-[900px]:grid-cols-1 max-[700px]:mt-11 max-[700px]:gap-8">
        <RobotLoad
          robots={report.robots}
          averageQueueMs={report.averageQueueMs}
        />
        <FailureReasons
          failures={report.failures}
          total={report.failed}
          onSelect={onSelectReason}
        />
      </div>
    </>
  );
}

// Показывает четыре показателя за выбранный период.
function SummaryMetrics({ report }: { report: StatisticsReport }) {
  const change = report.completionChange;
  const metrics = [
    {
      label: "Выполнено заданий",
      value: formatNumber(report.completed),
      hint:
        change === null ? (
          "Нет данных для сравнения"
        ) : (
          <>
            <span className={change >= 0 ? "text-success" : "text-destructive"}>
              {change > 0 ? "+" : ""}
              {formatPercent(change)}
            </span>{" "}
            к прошлому периоду
          </>
        ),
    },
    {
      label: "Среднее выполнение",
      value: formatDuration(report.averageExecutionMs),
      hint: "после назначения роботу",
    },
    {
      label: "Загрузка роботов",
      value: formatPercent(report.utilization),
      hint: "времени в работе",
    },
    {
      label: "Задания с ошибкой",
      value: formatNumber(report.failed),
      suffix: formatPercent(report.failureRate),
      hint: "среди завершённых попыток",
    },
  ];

  return (
    <dl
      className="mt-13 grid grid-cols-4 max-[700px]:mt-9 max-[700px]:grid-cols-2 max-[700px]:gap-y-7"
      aria-label="Основные показатели"
    >
      {metrics.map(({ label, value, suffix, hint }) => (
        <div
          key={label}
          className="border-l border-border px-6 first:border-none first:pl-0 last:pr-0 max-[1000px]:px-4 max-[700px]:odd:border-none max-[700px]:odd:pl-0"
        >
          <dt className="text-[13px] text-muted-foreground">{label}</dt>
          <dd className="mt-2.75 font-mono text-[clamp(25px,2.8vw,38px)]/tight font-medium tracking-[-0.06em] whitespace-nowrap">
            {value}
            {suffix && (
              <small className="ml-1 text-[14px] text-muted-foreground">
                / {suffix}
              </small>
            )}
          </dd>
          <dd className={caption}>{hint}</dd>
        </div>
      ))}
    </dl>
  );
}

// Показывает распределение времени по состояниям роботов.
function RobotLoad({
  robots,
  averageQueueMs,
}: Pick<StatisticsReport, "robots" | "averageQueueMs">) {
  return (
    <section aria-labelledby="robot-load-title">
      <h2 id="robot-load-title" className={sectionTitle}>
        Загрузка роботов
      </h2>
      <div className="mt-4 flex flex-wrap gap-3 text-xs text-muted-foreground">
        {robotStates.map(({ key, label, color }) => (
          <span key={key} className="inline-flex items-center gap-2">
            <i
              aria-hidden="true"
              className={`size-1.75 rounded-full ${color}`}
            />
            {label}
          </span>
        ))}
      </div>
      {robots.length ? (
        <ul className="mt-6 grid gap-5">
          {robots.map(({ id, name, durations, utilization }) => {
            const total = Object.values(durations).reduce(
              (sum, duration) => sum + duration,
              0,
            );
            const description = robotStates
              .map(
                ({ key, label }) =>
                  `${label}: ${formatDuration(durations[key])}`,
              )
              .join(", ");
            return (
              <li
                key={id}
                className="grid grid-cols-[minmax(96px,1fr)_minmax(50px,3fr)_44px] items-center gap-3 text-[13px]"
              >
                <span>{name}</span>
                <div
                  className="flex h-2.5 overflow-hidden rounded-sm bg-muted"
                  role="img"
                  aria-label={`${name}. ${description}`}
                  title={description}
                >
                  {robotStates.map(({ key, color }) => (
                    <span
                      key={key}
                      className={color}
                      style={{
                        width: total ? `${(durations[key] / total) * 100}%` : 0,
                      }}
                    />
                  ))}
                </div>
                <span className="text-right font-mono text-xs">
                  {formatPercent(utilization)}
                </span>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className={caption}>Нет данных о работе роботов за этот период.</p>
      )}
      <p className="mt-6 flex justify-between gap-3 border-t border-border pt-4 text-xs text-muted-foreground">
        Среднее ожидание задания в очереди
        <strong className="shrink-0 font-mono font-medium text-foreground">
          {formatDuration(averageQueueMs)}
        </strong>
      </p>
    </section>
  );
}

// Показывает причины ошибок и передаёт выбранную причину странице.
function FailureReasons({
  failures,
  total,
  onSelect,
}: {
  failures: StatisticsReport["failures"];
  total: number;
  onSelect: (reason: FailureReason | null) => void;
}) {
  return (
    <section
      className="border-l border-border pl-8 max-[900px]:border-t max-[900px]:border-l-0 max-[900px]:pt-6 max-[900px]:pl-0"
      aria-labelledby="failure-reasons-title"
    >
      <h2 id="failure-reasons-title" className={sectionTitle}>
        Причины ошибок
      </h2>
      <p className={caption}>{formatNumber(total)} за выбранный период</p>
      {failures.length ? (
        <>
          <ul className="mt-4 divide-y divide-border">
            {failures.map(({ reason, count }) => (
              <li key={reason}>
                <button
                  type="button"
                  className="flex w-full cursor-pointer items-center justify-between gap-3 py-4 text-left text-[13px] hover:text-primary"
                  onClick={() => onSelect(reason)}
                >
                  {failureLabels[reason]}
                  <span className="inline-flex items-center gap-3 font-mono">
                    {formatNumber(count)}
                    <ChevronRightIcon size={14} aria-hidden="true" />
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <button
            type="button"
            className="mt-2 inline-flex cursor-pointer items-center gap-2 text-xs text-muted-foreground hover:text-foreground"
            onClick={() => onSelect(null)}
          >
            Все задания с ошибками{" "}
            <ArrowRightIcon size={14} aria-hidden="true" />
          </button>
        </>
      ) : (
        <p className={caption}>Задания выполнялись без ошибок.</p>
      )}
    </section>
  );
}

// Показывает лидеров по числу созданных заданий.
export function TeamActivity({ users }: { users: StatisticsReport["users"] }) {
  return (
    <section
      className="mt-16 max-[700px]:mt-11"
      aria-labelledby="team-activity-title"
    >
      <h2 id="team-activity-title" className={sectionTitle}>
        Активность пользователей
      </h2>
      <p className={caption}>По созданным заданиям</p>
      {users.length ? (
        <ol className="mt-6 grid grid-cols-4 gap-5 max-[1000px]:grid-cols-2 max-[700px]:grid-cols-1">
          {users.slice(0, 4).map(({ name, created }) => (
            <li
              key={name}
              className="flex min-w-0 items-center justify-between gap-3 text-[13px]"
            >
              <span className="truncate" title={name}>
                {name}
              </span>
              <span className="font-mono">{formatNumber(created)}</span>
            </li>
          ))}
        </ol>
      ) : (
        <p className={caption}>За этот период задания не создавались.</p>
      )}
    </section>
  );
}
