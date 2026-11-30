import { Dialog } from "radix-ui";
import { useRef } from "react";
import { failureLabels, TaskStatusLabel } from "@/entities/task";
import { Button } from "@/shared/ui";
import { CloseIcon } from "@/shared/icons";
import { formatDuration, formatTimestamp } from "@/shared/lib/format";
import type { HistoryTask } from "../model/types";

// Показывает маршрут, статус и время выбранного задания.
export function TaskDialog({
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
        <Dialog.Overlay className="fixed inset-0 z-40 bg-[#05090dbb]" />
        <Dialog.Content
          className="fixed top-1/2 left-1/2 z-50 max-h-[calc(100dvh-48px)] w-[calc(100vw-32px)] max-w-[560px] -translate-1/2 overflow-y-auto rounded-[14px] border border-border bg-card p-8 max-[700px]:p-6"
          onOpenAutoFocus={() => {
            returnFocus.current =
              document.activeElement instanceof HTMLElement
                ? document.activeElement
                : null;
          }}
          onCloseAutoFocus={(event) => {
            // Диалог открывается из таблицы, без Dialog.Trigger. Возвращаем фокус в ту же строку.
            event.preventDefault();
            returnFocus.current?.focus();
          }}
        >
          <Dialog.Title className="mb-1.5 font-mono text-[21px] font-medium tabular-nums">
            #{task?.id}
          </Dialog.Title>
          <Dialog.Description className="mr-8 mb-7 text-[13px] text-muted-foreground">
            {task?.origin} → {task?.destination}
          </Dialog.Description>
          <Dialog.Close asChild>
            <Button
              className="absolute top-5 right-5"
              variant="ghost"
              size="icon"
              aria-label="Закрыть детали задания"
            >
              <CloseIcon />
            </Button>
          </Dialog.Close>
          {task && (
            <>
              <TaskStatusLabel status={task.status} />
              <dl className="mt-6">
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
                    className="flex justify-between gap-6 border-b border-border py-3 text-[13px]"
                    key={label}
                  >
                    <dt className="text-muted-foreground">{label}</dt>
                    <dd className="text-right">{value}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-1.75 text-[12px]/[1.6] text-muted-foreground">
                Длительности без пауз симуляции. Время по Москве.
              </p>
            </>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
