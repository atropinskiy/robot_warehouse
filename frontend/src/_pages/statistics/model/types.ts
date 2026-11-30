import type { FailureReason } from "@/entities/task";

// Параметры и агрегированные данные отчёта.
export type RobotState = "busy" | "waiting" | "idle" | "broken";

export interface StatisticsFilters {
  warehouseId: string;
  from: string;
  to: string;
}

export interface WarehouseOption {
  id: string;
  name: string;
}

export interface TimeInterval {
  start: number;
  end: number;
}

export interface DailyActivity {
  date: string;
  created: number;
  completed: number;
}

export interface RobotActivity {
  id: string;
  name: string;
  completed: number;
  durations: Record<RobotState, number>;
  utilization: number | null;
}

export interface StatisticsReport {
  completed: number;
  created: number;
  previousCompleted: number;
  completionChange: number | null;
  averageExecutionMs: number | null;
  averageQueueMs: number | null;
  utilization: number | null;
  failed: number;
  failureRate: number | null;
  daily: DailyActivity[];
  robots: RobotActivity[];
  failures: { reason: FailureReason; count: number }[];
  users: { name: string; created: number }[];
}

export type DemoScenario = "default" | "empty" | "loading" | "error";
