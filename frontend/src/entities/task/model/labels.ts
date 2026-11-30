import type { FailureReason, TaskStatus } from "./types";

// Подписи для статусов заданий и причин ошибок.
export const taskStatusLabels: Record<TaskStatus, string> = {
  queued: "В очереди",
  in_progress: "В работе",
  done: "Выполнено",
  failed: "Ошибка",
};

export const failureLabels: Record<FailureReason, string> = {
  no_path: "Маршрут не найден",
  deadlock: "Взаимная блокировка",
  robot_broken: "Робот неисправен",
};
