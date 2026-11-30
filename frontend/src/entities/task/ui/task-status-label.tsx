import { taskStatusLabels } from "../model/labels";
import type { TaskStatus } from "../model/types";

const statusColors: Record<TaskStatus, string> = {
  queued: "bg-warning",
  in_progress: "bg-info",
  done: "bg-success",
  failed: "bg-destructive",
};

// Показывает статус задания цветом и текстом.
export function TaskStatusLabel({ status }: { status: TaskStatus }) {
  return (
    <span className="inline-flex items-center gap-2 text-[12px]">
      <i
        aria-hidden="true"
        className={`inline-block size-1.75 shrink-0 rounded-full ${statusColors[status]}`}
      />
      {taskStatusLabels[status]}
    </span>
  );
}
