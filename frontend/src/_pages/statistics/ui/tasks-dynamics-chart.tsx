import { useState } from "react";
import { formatDate, formatNumber } from "../lib/format";
import type { DailyActivity } from "../mocks/aggregate";

const WIDTH = 900;
const HEIGHT = 260;
const LEFT = 40;
const RIGHT = 18;
const TOP = 16;
const BOTTOM = 32;

// Рисует динамику заданий и показывает значения выбранного дня.
export function TasksDynamicsChart({ daily }: { daily: DailyActivity[] }) {
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const selected = daily.find((day) => day.date === selectedDate);
  const max = Math.max(
    1,
    ...daily.map(({ created, completed }) => Math.max(created, completed)),
  );
  const step = Math.ceil(max / 40) * 10;
  const plotWidth = WIDTH - LEFT - RIGHT;
  const plotHeight = HEIGHT - TOP - BOTTOM;
  const spacing = plotWidth / Math.max(1, daily.length - 1);
  const x = (index: number) =>
    LEFT + (daily.length > 1 ? index * spacing : plotWidth / 2);
  const y = (value: number) => TOP + plotHeight * (1 - value / (step * 4));
  const points = (key: "created" | "completed") =>
    daily.map((day, index) => `${x(index)},${y(day[key])}`).join(" ");
  const labelStep = Math.ceil(daily.length / 7);
  const created = daily.reduce((sum, day) => sum + day.created, 0);
  const completed = daily.reduce((sum, day) => sum + day.completed, 0);

  return (
    <section
      className="mt-16 max-[700px]:mt-11"
      aria-labelledby="dynamics-title"
    >
      <header className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h2 id="dynamics-title" className="text-lg font-semibold">
          Динамика заданий
        </h2>
        <div className="flex items-center gap-4 text-xs text-muted-foreground">
          <span className="flex items-center gap-2">
            <i className="w-6 border-t-2 border-primary" />
            Выполнено
          </span>
          <span className="flex items-center gap-2">
            <i className="w-6 border-t-2 border-dashed border-muted-foreground" />
            Создано
          </span>
        </div>
      </header>
      <div className="overflow-x-auto">
        <svg
          className="block h-auto w-full min-w-[500px] fill-muted-foreground text-[11px]"
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          role="group"
          aria-label="Заданий за день. Выберите день, чтобы посмотреть числа."
          onMouseLeave={() => setSelectedDate(null)}
        >
          {[0, 1, 2, 3, 4].map((tick) => {
            const value = tick * step;
            return (
              <g key={tick}>
                <line
                  x1={LEFT}
                  y1={y(value)}
                  x2={WIDTH - RIGHT}
                  y2={y(value)}
                  className="stroke-border [stroke-dasharray:3_5]"
                />
                <text x={LEFT - 8} y={y(value) + 4} textAnchor="end">
                  {value}
                </text>
              </g>
            );
          })}
          <polyline
            points={points("created")}
            className="fill-none stroke-muted-foreground stroke-[1.5] [stroke-dasharray:5_5]"
          />
          <polyline
            points={points("completed")}
            className="fill-none stroke-primary stroke-2"
          />
          {daily.map((day, index) => {
            const center = x(index);
            const start = Math.max(LEFT, center - spacing / 2);
            const end = Math.min(WIDTH - RIGHT, center + spacing / 2);
            const showLabel =
              index === 0 ||
              index === daily.length - 1 ||
              (index % labelStep === 0 &&
                daily.length - 1 - index >= labelStep / 2);
            return (
              <g key={day.date}>
                {showLabel && (
                  <text
                    x={center}
                    y={HEIGHT - 6}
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
                {(day === selected || daily.length === 1) && (
                  <>
                    <circle cx={center} cy={y(day.created)} r={3} />
                    <circle
                      cx={center}
                      cy={y(day.completed)}
                      r={3}
                      className="fill-primary"
                    />
                  </>
                )}
                <rect
                  x={start}
                  y={TOP}
                  width={end - start}
                  height={plotHeight}
                  className="cursor-crosshair fill-transparent focus-visible:outline-primary"
                  tabIndex={0}
                  role="img"
                  aria-label={`${formatDate(day.date)}: создано ${day.created}, выполнено ${day.completed}`}
                  onFocus={() => setSelectedDate(day.date)}
                  onBlur={() => setSelectedDate(null)}
                  onMouseEnter={() => setSelectedDate(day.date)}
                  onClick={() => setSelectedDate(day.date)}
                />
              </g>
            );
          })}
        </svg>
      </div>
      <p className="mt-3 min-h-5 text-xs text-muted-foreground">
        {selected ? formatDate(selected.date) : "За период"} создано{" "}
        <span className="font-mono">
          {formatNumber(selected?.created ?? created)}
        </span>{" "}
        · выполнено{" "}
        <span className="font-mono">
          {formatNumber(selected?.completed ?? completed)}
        </span>
      </p>
    </section>
  );
}
