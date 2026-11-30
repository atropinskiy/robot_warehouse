// Модель задания, его статусы и причины ошибок.
export type TaskStatus = "queued" | "in_progress" | "done" | "failed";
export type FailureReason = "no_path" | "deadlock" | "robot_broken";

export interface Task {
  id: string;
  warehouseId: string;
  origin: string;
  destination: string;
  robotId: string | null;
  robotName: string | null;
  author: string;
  status: TaskStatus;
  reason: FailureReason | null;
  createdAt: number;
  assignedAt: number | null;
  finishedAt: number | null;
}
