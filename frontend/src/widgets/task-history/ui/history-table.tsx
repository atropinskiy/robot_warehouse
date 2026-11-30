import { TaskStatusLabel } from "@/entities/task";
import { formatDuration } from "@/shared/lib/format";
import type { HistoryTask } from "../model/types";

const columns = ["Задание", "Маршрут", "Робот", "Автор", "Время", "Статус"];
const tableCell =
  "border-b border-border py-5.25 pr-4.5 whitespace-nowrap last:pr-0";

interface Props {
  tasks: HistoryTask[];
  onSelect: (task: HistoryTask) => void;
}

// Показывает строки истории и открывает задание по номеру.
export function HistoryTable({ tasks, onSelect }: Props) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[850px] border-collapse text-[13px]">
        <caption className="sr-only">
          История заданий. Откройте номер задания, чтобы посмотреть детали.
        </caption>
        <thead>
          <tr>
            {columns.map((label) => (
              <th
                className="border-b border-border pr-4.5 pb-4 text-left text-[12px] font-normal text-muted-foreground last:pr-0"
                key={label}
                scope="col"
              >
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {tasks.map((task) => (
            <tr className="hover:bg-card/55" key={task.id}>
              <td className={tableCell}>
                <button
                  id={`task-${task.id}`}
                  className="cursor-pointer py-1.25 font-mono text-[12px] text-foreground hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
                  onClick={() => onSelect(task)}
                  aria-label={`Открыть задание ${task.id}`}
                >
                  #{task.id}
                </button>
              </td>
              <td className={tableCell}>
                {task.origin}
                <span className="mx-1.75 text-muted-foreground">→</span>
                {task.destination}
              </td>
              <td className={tableCell}>{task.robotName ?? "—"}</td>
              <td className={tableCell}>{task.author}</td>
              <td className={`${tableCell} font-mono tabular-nums`}>
                {formatDuration(task.executionMs)}
              </td>
              <td className={tableCell}>
                <TaskStatusLabel status={task.status} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
