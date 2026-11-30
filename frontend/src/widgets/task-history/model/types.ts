import type { FailureReason, Task, TaskStatus } from "@/entities/task";

// Фильтры, строки и пагинация истории заданий.
export const HISTORY_PAGE_SIZE = 6;

export interface HistoryFilters {
  search: string;
  status: TaskStatus | "all";
  reason: FailureReason | null;
  page: number;
}

export interface HistoryTask extends Task {
  executionMs: number | null;
  queueMs: number | null;
}

export interface HistoryResult {
  tasks: HistoryTask[];
  total: number;
  page: number;
  pageCount: number;
}
