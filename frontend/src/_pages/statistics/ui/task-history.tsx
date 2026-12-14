import { Dialog } from "radix-ui";
import { useRef, useState, type Ref } from "react";
import { ChevronLeftIcon, ChevronRightIcon, CloseIcon } from "@/shared/icons";
import { Button, Input } from "@/shared/ui";
import { formatDuration, formatNumber, formatTimestamp } from "../lib/format";
import type { HistoryResult, HistoryTask } from "../mocks/aggregate";
import {
  defaultHistory,
  failureLabels,
  taskStatusLabels,
  type HistoryFilters,
} from "../model/filters";

const columns = ["Задание", "Маршрут", "Робот", "Автор", "Время", "Статус"];
const cell = "border-b border-border py-3 pr-4 whitespace-nowrap";

interface Props {
  filters: HistoryFilters;
  result: HistoryResult;
  searchRef: Ref<HTMLInputElement>;
  onChange: (filters: HistoryFilters, replace?: boolean) => void;
}

// Показывает историю, фильтры, страницы и детали задания.
export function TaskHistory({ filters, result, searchRef, onChange }: Props) {
  const [selection, setSelection] = useState<{
    task: HistoryTask;
    result: HistoryResult;
  } | null>(null);
  const activeTask = selection?.result === result ? selection.task : null;
  const hasFilters =
    filters.search || filters.status !== "all" || filters.reason;
  const { tasks, page, pageSize, pageCount, total } = result;

  return (
    <section
      id="task-history"
      className="mt-16 max-[700px]:mt-11"
      aria-labelledby="history-title"
    >
      <header className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 id="history-title" className="text-lg font-semibold">
            История заданий
          </h2>
          <p className="mt-1.5 text-xs text-muted-foreground">
            По последнему событию за выбранный период
          </p>
        </div>
        {hasFilters && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => onChange(defaultHistory)}
          >
            Сбросить фильтры
          </Button>
        )}
      </header>
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <Input
          ref={searchRef}
          className="max-w-[310px] max-[700px]:max-w-full"
          placeholder="Задание, маршрут или автор"
          aria-label="Поиск заданий"
          maxLength={200}
          value={filters.search}
          onChange={(event) =>
            onChange({ ...filters, search: event.target.value, page: 1 }, true)
          }
        />
        <select
          className="h-9 min-w-[170px] rounded-lg border border-border bg-background px-3 text-sm max-[700px]:flex-1"
          aria-label="Статус задания"
          value={filters.status}
          onChange={(event) =>
            onChange({
              ...filters,
              status: event.target.value as HistoryFilters["status"],
              reason: null,
              page: 1,
            })
          }
        >
          <option value="all">Все статусы</option>
          {Object.entries(taskStatusLabels).map(([status, label]) => (
            <option key={status} value={status}>
              {label}
            </option>
          ))}
        </select>
        {filters.reason && (
          <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
            {failureLabels[filters.reason]}
            <Button
              type="button"
              size="icon-xs"
              variant="ghost"
              aria-label="Сбросить причину ошибки"
              onClick={() => onChange({ ...filters, reason: null, page: 1 })}
            >
              <CloseIcon aria-hidden="true" />
            </Button>
          </span>
        )}
      </div>
      {tasks.length ? (
        <>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] border-collapse text-[13px]">
              <caption className="sr-only">
                История заданий. Номер открывает детали.
              </caption>
              <thead>
                <tr>
                  {columns.map((label) => (
                    <th
                      key={label}
                      scope="col"
                      className="border-b border-border pr-4 pb-3 text-left text-xs font-normal text-muted-foreground"
                    >
                      {label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {tasks.map((task) => (
                  <tr key={task.id} className="hover:bg-muted/50">
                    <td className={cell}>
                      <Button
                        type="button"
                        size="xs"
                        variant="ghost"
                        className="-ml-2 font-mono hover:text-primary"
                        aria-label={`Открыть задание ${task.id}`}
                        onClick={() => setSelection({ task, result })}
                      >
                        #{task.id}
                      </Button>
                    </td>
                    <td className={cell}>
                      {task.origin} → {task.destination}
                    </td>
                    <td className={cell}>{task.robotName ?? "—"}</td>
                    <td className={cell}>{task.author}</td>
                    <td className={`${cell} font-mono`}>
                      {formatDuration(task.executionMs)}
                    </td>
                    <td className={cell}>
                      <StatusLabel status={task.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-muted-foreground">
            <span role="status">
              {(page - 1) * pageSize + 1}–{Math.min(page * pageSize, total)} из{" "}
              {formatNumber(total)}
            </span>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                size="icon-sm"
                variant="ghost"
                aria-label="Предыдущая страница заданий"
                disabled={page === 1}
                onClick={() => onChange({ ...filters, page: page - 1 })}
              >
                <ChevronLeftIcon aria-hidden="true" />
              </Button>
              <span>
                Страница {page} из {pageCount}
              </span>
              <Button
                type="button"
                size="icon-sm"
                variant="ghost"
                aria-label="Следующая страница заданий"
                disabled={page === pageCount}
                onClick={() => onChange({ ...filters, page: page + 1 })}
              >
                <ChevronRightIcon aria-hidden="true" />
              </Button>
            </div>
          </div>
        </>
      ) : (
        <p className="rounded-lg border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
          Задания не найдены. Попробуйте изменить фильтры.
        </p>
      )}
      <TaskDialog task={activeTask} onClose={() => setSelection(null)} />
    </section>
  );
}

const statusColors = {
  queued: "bg-warning",
  in_progress: "bg-info",
  done: "bg-success",
  failed: "bg-destructive",
};

// Показывает статус задания цветом и текстом.
function StatusLabel({ status }: { status: HistoryTask["status"] }) {
  return (
    <span className="inline-flex items-center gap-2 text-xs">
      <i
        aria-hidden="true"
        className={`size-1.75 rounded-full ${statusColors[status]}`}
      />
      {taskStatusLabels[status]}
    </span>
  );
}

// Открывает маршрут, время и статус выбранного задания.
function TaskDialog({
  task,
  onClose,
}: {
  task: HistoryTask | null;
  onClose: () => void;
}) {
  const returnFocus = useRef<HTMLElement | null>(null);
  return (
    <Dialog.Root
      open={task !== null}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-black/70" />
        <Dialog.Content
          className="fixed top-1/2 left-1/2 z-50 max-h-[calc(100dvh-48px)] w-[calc(100vw-32px)] max-w-[560px] -translate-1/2 overflow-y-auto rounded-xl border border-border bg-card p-6 sm:p-8"
          onOpenAutoFocus={() => {
            returnFocus.current =
              document.activeElement instanceof HTMLElement
                ? document.activeElement
                : null;
          }}
          onCloseAutoFocus={(event) => {
            // Возвращаем фокус на кнопку в той же строке таблицы.
            if (returnFocus.current?.isConnected) {
              event.preventDefault();
              returnFocus.current.focus();
            }
          }}
        >
          <Dialog.Title className="mb-1.5 font-mono text-xl font-medium">
            #{task?.id}
          </Dialog.Title>
          <Dialog.Description className="mr-8 mb-4 text-sm text-muted-foreground">
            {task?.origin} → {task?.destination}
          </Dialog.Description>
          <Dialog.Close asChild>
            <Button
              type="button"
              className="absolute top-4 right-4"
              variant="ghost"
              size="icon"
              aria-label="Закрыть детали задания"
            >
              <CloseIcon aria-hidden="true" />
            </Button>
          </Dialog.Close>
          {task && (
            <>
              <StatusLabel status={task.status} />
              <dl className="mt-4 divide-y divide-border text-sm">
                {[
                  ["Робот", task.robotName ?? "Ещё не назначен"],
                  ["Автор", task.author],
                  ["Создано", formatTimestamp(task.createdAt)],
                  ["Назначено", formatTimestamp(task.assignedAt)],
                  ["Завершено", formatTimestamp(task.finishedAt)],
                  ["В очереди", formatDuration(task.queueMs)],
                  ["Выполнение", formatDuration(task.executionMs)],
                  ...(task.reason
                    ? [["Причина ошибки", failureLabels[task.reason]]]
                    : []),
                ].map(([label, value]) => (
                  <div
                    className="flex justify-between gap-4 py-2.5"
                    key={label}
                  >
                    <dt className="text-muted-foreground">{label}</dt>
                    <dd className="text-right">{value}</dd>
                  </div>
                ))}
              </dl>
            </>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
