import { useId } from "react";
import { CopyButton } from "@/features/copy-to-clipboard";
import { formatDuration, formatPercent } from "@/shared/lib/format";

const states = ["busy", "waiting", "idle", "broken"] as const;
const stateStyles = {
  busy: { label: "Работа", color: "bg-info" },
  waiting: { label: "Ожидание", color: "bg-warning" },
  idle: { label: "Свободен", color: "bg-[#435161]" },
  broken: { label: "Неисправен", color: "bg-destructive" },
};

interface Props {
  robots: {
    id: string;
    name: string;
    completed: number;
    durations: Record<(typeof states)[number], number>;
    utilization: number | null;
  }[];
  averageQueueMs: number | null;
  getCopyText: () => string;
}

// Показывает загрузку роботов и среднее ожидание в очереди.
export function RobotsLoadChart({
  robots,
  averageQueueMs,
  getCopyText,
}: Props) {
  const titleId = useId();
  const visibleStates = states.filter(
    (state) =>
      state !== "broken" || robots.some((robot) => robot.durations.broken > 0),
  );
  return (
    <section aria-labelledby={titleId}>
      <div className="mb-6">
        <h2
          id={titleId}
          className="text-[18px]/[1.4] font-semibold tracking-[-0.025em] max-[700px]:text-[17px]"
        >
          Загрузка роботов
        </h2>
      </div>
      <div className="flex flex-wrap items-center gap-5 text-[12px] text-muted-foreground">
        {visibleStates.map((state) => (
          <span className="inline-flex items-center gap-2" key={state}>
            <i
              className={`inline-block size-1.75 shrink-0 rounded-full ${stateStyles[state].color}`}
            />
            {stateStyles[state].label}
          </span>
        ))}
      </div>
      <div className="mt-7.5 grid gap-6.25">
        {robots.map((robot) => {
          const total = Object.values(robot.durations).reduce(
            (sum, value) => sum + value,
            0,
          );
          const description = states
            .map(
              (state) =>
                `${stateStyles[state].label}: ${formatDuration(robot.durations[state])}`,
            )
            .join(", ");
          return (
            <div
              className="grid grid-cols-[126px_minmax(60px,1fr)_48px] items-center gap-4.5 text-[13px] max-[1000px]:grid-cols-[108px_minmax(50px,1fr)_44px] max-[1000px]:gap-3"
              key={robot.id}
            >
              <span>{robot.name}</span>
              <div
                className="flex h-2.5 overflow-hidden rounded-[3px] bg-muted"
                role="img"
                aria-label={`${robot.name}. ${description}. Выполнено заданий: ${robot.completed}`}
                title={description}
              >
                {states.map((state) => (
                  <span
                    key={state}
                    className={`h-full ${stateStyles[state].color}`}
                    style={{
                      width: `${total ? (robot.durations[state] / total) * 100 : 0}%`,
                    }}
                  />
                ))}
              </div>
              <span className="text-right font-mono text-[12px] tabular-nums">
                {formatPercent(robot.utilization)}
              </span>
            </div>
          );
        })}
      </div>
      {!robots.length && (
        <p className="mt-1.75 text-[12px]/[1.6] text-muted-foreground">
          Нет данных о работе роботов за этот период.
        </p>
      )}
      <div className="mt-7.5 flex justify-between gap-5 border-t border-border pt-5 text-[12px] text-muted-foreground">
        <span>Среднее ожидание задания в очереди</span>
        <strong className="font-mono font-medium text-foreground tabular-nums">
          {formatDuration(averageQueueMs)}
        </strong>
      </div>
      {robots.length > 0 && (
        <CopyButton
          label="Скопировать загрузку роботов"
          getText={getCopyText}
        />
      )}
    </section>
  );
}
