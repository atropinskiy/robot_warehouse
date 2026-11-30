import { useId, useState } from "react";
import { CopyButton } from "@/features/copy-to-clipboard";
import { formatDate, formatNumber } from "@/shared/lib/format";

const WIDTH = 1100;
const HEIGHT = 290;
const LEFT = 44;
const RIGHT = 14;
const TOP = 24;
const BOTTOM = 36;
const gridLine = "stroke-border stroke-1 [stroke-dasharray:3_5]";
const tooltipRow = "flex justify-between gap-5";
const dataCell = "py-1.25 pr-6 text-left";
const legendItem = "inline-flex items-center gap-2";

interface Props {
  daily: { date: string; created: number; completed: number }[];
  className?: string;
  getCopyText: () => string;
}

// Рисует динамику заданий, подсказки и таблицу по дням.
export function TasksDynamicsChart({ daily, className, getCopyText }: Props) {
  const titleId = useId();
  const [activeDate, setActiveDate] = useState<string | null>(null);
  const maximum = Math.max(
    4,
    ...daily.flatMap((day) => [day.created, day.completed]),
  );
  const step = Math.max(1, Math.ceil(maximum / 4 / 10) * 10);
  const ceiling = step * 4;
  const plotWidth = WIDTH - LEFT - RIGHT;
  const plotHeight = HEIGHT - TOP - BOTTOM;
  const x = (index: number) =>
    LEFT +
    (daily.length === 1
      ? plotWidth / 2
      : (index / (daily.length - 1)) * plotWidth);
  const y = (value: number) => TOP + plotHeight * (1 - value / ceiling);
  const points = (key: "created" | "completed") =>
    daily.map((day, index) => `${x(index)},${y(day[key])}`).join(" ");
  const activeIndex = daily.findIndex((day) => day.date === activeDate);
  const active = daily[activeIndex];
  const tickEvery = Math.max(1, Math.ceil(daily.length / 7));
  const created = daily.reduce((sum, day) => sum + day.created, 0);
  const completed = daily.reduce((sum, day) => sum + day.completed, 0);

  return (
    <section className={className} aria-labelledby={titleId}>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h2
          id={titleId}
          className="text-[18px]/[1.4] font-semibold tracking-[-0.025em] max-[700px]:text-[17px]"
        >
          Динамика заданий
        </h2>
        <div className="flex flex-wrap items-center gap-5 text-[12px] text-muted-foreground">
          <span className={legendItem}>
            <i className="w-6 border-t-2 border-primary" />
            Выполнено
          </span>
          <span className={legendItem}>
            <i className="w-6 border-t-2 border-dashed border-muted-foreground" />
            Создано
          </span>
        </div>
      </div>
      <div className="relative">
        {active && (
          <div
            className="pointer-events-none absolute top-2 z-1 min-w-[154px] -translate-x-1/2 rounded-[8px] border border-border bg-card px-3.5 py-2.5 text-[12px]/[1.8]"
            style={{
              left: `${Math.min(86, Math.max(14, (x(activeIndex) / WIDTH) * 100))}%`,
            }}
            aria-hidden="true"
          >
            <span className="mb-1 block text-muted-foreground">
              {formatDate(active.date)}
            </span>
            <span className={tooltipRow}>
              Выполнено{" "}
              <b className="font-mono tabular-nums">
                {formatNumber(active.completed)}
              </b>
            </span>
            <span className={tooltipRow}>
              Создано{" "}
              <b className="font-mono tabular-nums">
                {formatNumber(active.created)}
              </b>
            </span>
          </div>
        )}
        <div className="overflow-x-auto">
          <svg
            className="block h-auto w-full min-w-[580px] overflow-visible font-sans text-[11px] [&_text]:fill-muted-foreground"
            viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
            role="group"
            aria-label="Созданные и выполненные задания по дням. Точные значения доступны при наведении, фокусе и в таблице под графиком."
            onMouseLeave={() => setActiveDate(null)}
          >
            {[0, 1, 2, 3, 4].map((tick) => (
              <g key={tick}>
                <line
                  x1={LEFT}
                  x2={WIDTH - RIGHT}
                  y1={y(tick * step)}
                  y2={y(tick * step)}
                  className={tick === 0 ? "stroke-border stroke-1" : gridLine}
                />
                <text x={LEFT - 12} y={y(tick * step) + 4} textAnchor="end">
                  {tick * step}
                </text>
              </g>
            ))}
            <polyline
              points={points("created")}
              className="fill-none stroke-muted-foreground stroke-[1.5] [stroke-dasharray:5_5] [stroke-linejoin:round]"
            />
            <polyline
              points={points("completed")}
              className="fill-none stroke-primary stroke-[2.5] [stroke-linecap:round] [stroke-linejoin:round]"
            />
            {daily.length === 1 && (
              <>
                <circle
                  cx={x(0)}
                  cy={y(daily[0].created)}
                  r="3"
                  className="fill-muted-foreground"
                />
                <circle
                  cx={x(0)}
                  cy={y(daily[0].completed)}
                  r="3"
                  className="fill-primary"
                />
              </>
            )}
            {active && (
              <g aria-hidden="true">
                <line
                  x1={x(activeIndex)}
                  x2={x(activeIndex)}
                  y1={TOP}
                  y2={HEIGHT - BOTTOM}
                  className={gridLine}
                />
                <circle
                  cx={x(activeIndex)}
                  cy={y(active.completed)}
                  r="4"
                  className="fill-primary"
                />
                <circle
                  cx={x(activeIndex)}
                  cy={y(active.created)}
                  r="3"
                  className="fill-muted-foreground"
                />
              </g>
            )}
            {daily.map((day, index) => (
              <g key={day.date}>
                {(index % tickEvery === 0 || index === daily.length - 1) && (
                  <text
                    x={x(index)}
                    y={HEIGHT - 8}
                    textAnchor={
                      index === 0
                        ? "start"
                        : index === daily.length - 1
                          ? "end"
                          : "middle"
                    }
                  >
                    {formatDate(day.date)}
                  </text>
                )}
                <rect
                  className="cursor-crosshair fill-transparent focus-visible:stroke-primary focus-visible:stroke-1 focus-visible:outline-none focus-visible:[stroke-dasharray:4_4]"
                  x={Math.max(
                    LEFT,
                    x(index) - plotWidth / Math.max(1, daily.length - 1) / 2,
                  )}
                  y={TOP}
                  width={
                    daily.length === 1
                      ? plotWidth
                      : plotWidth /
                        (daily.length - 1) /
                        (index === 0 || index === daily.length - 1 ? 2 : 1)
                  }
                  height={plotHeight}
                  tabIndex={0}
                  role="img"
                  aria-label={`${formatDate(day.date)}: выполнено ${day.completed}, создано ${day.created}`}
                  onMouseEnter={() => setActiveDate(day.date)}
                  onFocus={() => setActiveDate(day.date)}
                  onBlur={() => setActiveDate(null)}
                />
              </g>
            ))}
          </svg>
        </div>
      </div>
      <div className="mt-4.5 flex flex-wrap justify-between gap-4 text-[12px] text-muted-foreground">
        <span>
          За период создано{" "}
          <span className="font-mono tabular-nums">
            {formatNumber(created)}
          </span>{" "}
          · выполнено{" "}
          <span className="font-mono tabular-nums">
            {formatNumber(completed)}
          </span>
        </span>
        <span>Заданий за день</span>
      </div>
      <details className="mt-4 text-[12px] text-muted-foreground">
        <summary className="w-fit cursor-pointer">Посмотреть значения</summary>
        <div className="overflow-x-auto">
          <table className="mt-3 border-collapse">
            <caption className="sr-only">
              Данные графика динамики заданий
            </caption>
            <thead>
              <tr>
                <th className={dataCell} scope="col">
                  Дата
                </th>
                <th className={dataCell} scope="col">
                  Создано
                </th>
                <th className={dataCell} scope="col">
                  Выполнено
                </th>
              </tr>
            </thead>
            <tbody>
              {daily.map((day) => (
                <tr key={day.date}>
                  <td className={dataCell}>{formatDate(day.date)}</td>
                  <td className={dataCell}>{formatNumber(day.created)}</td>
                  <td className={dataCell}>{formatNumber(day.completed)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
      <CopyButton label="Скопировать динамику заданий" getText={getCopyText} />
    </section>
  );
}
