import {
  DEMO_FROM,
  dayStart,
  dateKey,
  datesBetween,
  periodBounds,
  type FailureReason,
  type HistoryFilters,
  type StatisticsFilters,
} from "../model/filters";
import type { MockDataset, RobotState, Task, TimeInterval } from "./dataset";

const HISTORY_PAGE_SIZE = 6;

export interface HistoryTask extends Task {
  executionMs: number | null;
  queueMs: number | null;
}

export interface DailyActivity {
  date: string;
  created: number;
  completed: number;
}

interface RobotActivity {
  id: string;
  name: string;
  completed: number;
  durations: Record<RobotState, number>;
  utilization: number | null;
}

// Считаем длительность по рабочему времени, исключая паузы.
function activeDuration(interval: TimeInterval, pauses: TimeInterval[]) {
  const overlap = pauses
    .map(({ start, end }) => ({
      start: Math.max(interval.start, start),
      end: Math.min(interval.end, end),
    }))
    .filter(({ start, end }) => end > start)
    .sort((a, b) => a.start - b.start);

  let paused = 0;
  let previousEnd = interval.start;
  for (const { start, end } of overlap) {
    paused += Math.max(0, end - Math.max(previousEnd, start));
    previousEnd = Math.max(previousEnd, end);
  }
  return Math.max(0, interval.end - interval.start - paused);
}

const average = (values: number[]) =>
  values.length
    ? values.reduce((sum, value) => sum + value, 0) / values.length
    : null;

// Рассчитывает время в очереди и в работе без пауз симуляции.
function taskDurations(task: Task, data: MockDataset): HistoryTask {
  const pauses = data.pauses.filter(
    (pause) => pause.warehouseId === task.warehouseId,
  );
  return {
    ...task,
    executionMs:
      task.assignedAt !== null && task.finishedAt !== null
        ? activeDuration(
            { start: task.assignedAt, end: task.finishedAt },
            pauses,
          )
        : null,
    queueMs:
      task.assignedAt !== null
        ? activeDuration(
            { start: task.createdAt, end: task.assignedAt },
            pauses,
          )
        : null,
  };
}

// Рассчитывает показатели отчёта по складу и периоду.
export function aggregateReport(data: MockDataset, filters: StatisticsFilters) {
  const bounds = periodBounds(filters);
  const inPeriod = (time: number | null) =>
    time !== null && time >= bounds.start && time < bounds.end;
  const selectedWarehouse = (warehouseId: string) =>
    filters.warehouseId === "all" || warehouseId === filters.warehouseId;
  const tasks = data.tasks.filter((task) =>
    selectedWarehouse(task.warehouseId),
  );
  const completed = tasks.filter(
    (task) => task.status === "done" && inPeriod(task.finishedAt),
  );
  const failed = tasks.filter(
    (task) => task.status === "failed" && inPeriod(task.finishedAt),
  );
  const created = tasks.filter((task) => inPeriod(task.createdAt));
  const assigned = tasks.filter((task) => inPeriod(task.assignedAt));
  const previousStart = bounds.start - (bounds.end - bounds.start);
  const previousCompleted = tasks.filter(
    (task) =>
      task.status === "done" &&
      task.finishedAt !== null &&
      task.finishedAt >= previousStart &&
      task.finishedAt < bounds.start,
  ).length;

  const daily = new Map<string, DailyActivity>(
    datesBetween(filters.from, filters.to).map((date) => [
      date,
      { date, created: 0, completed: 0 },
    ]),
  );
  for (const task of created) daily.get(dateKey(task.createdAt))!.created++;
  for (const task of completed)
    daily.get(dateKey(task.finishedAt!))!.completed++;

  const robots = new Map<string, RobotActivity>(
    data.robots
      .filter((robot) => selectedWarehouse(robot.warehouseId))
      .map((robot) => [
        robot.id,
        {
          id: robot.id,
          name: robot.name,
          completed: 0,
          durations: { busy: 0, waiting: 0, idle: 0, broken: 0 },
          utilization: null,
        },
      ]),
  );
  const pausesByWarehouse = new Map(
    data.warehouses.map((warehouse) => [
      warehouse.id,
      data.pauses.filter((pause) => pause.warehouseId === warehouse.id),
    ]),
  );
  for (const interval of data.states) {
    const robot = robots.get(interval.robotId);
    if (!robot || interval.end <= bounds.start || interval.start >= bounds.end)
      continue;
    robot.durations[interval.state] += activeDuration(
      {
        start: Math.max(bounds.start, interval.start),
        end: Math.min(bounds.end, interval.end),
      },
      pausesByWarehouse.get(interval.warehouseId) ?? [],
    );
  }
  for (const task of completed) {
    const robot = task.robotId ? robots.get(task.robotId) : undefined;
    if (robot) robot.completed++;
  }

  let totalTime = 0;
  let busyTime = 0;
  for (const robot of robots.values()) {
    const time = Object.values(robot.durations).reduce(
      (sum, duration) => sum + duration,
      0,
    );
    robot.utilization = time ? (robot.durations.busy / time) * 100 : null;
    totalTime += time;
    busyTime += robot.durations.busy;
  }

  const users = new Map<string, number>();
  for (const task of created)
    users.set(task.author, (users.get(task.author) ?? 0) + 1);
  const failures = new Map<FailureReason, number>();
  for (const task of failed) {
    if (task.reason)
      failures.set(task.reason, (failures.get(task.reason) ?? 0) + 1);
  }

  return {
    completed: completed.length,
    created: created.length,
    completionChange:
      previousCompleted && previousStart >= dayStart(DEMO_FROM)
        ? ((completed.length - previousCompleted) / previousCompleted) * 100
        : null,
    averageExecutionMs: average(
      completed.map((task) => taskDurations(task, data).executionMs!),
    ),
    averageQueueMs: average(
      assigned.map((task) => taskDurations(task, data).queueMs!),
    ),
    // Средняя загрузка взвешена по времени: робот с короткой сменой не равен роботу с полной.
    utilization: totalTime ? (busyTime / totalTime) * 100 : null,
    failed: failed.length,
    failureRate:
      completed.length + failed.length
        ? (failed.length / (completed.length + failed.length)) * 100
        : null,
    daily: [...daily.values()],
    robots: [...robots.values()].sort(
      (a, b) => (b.utilization ?? -1) - (a.utilization ?? -1),
    ),
    failures: [...failures]
      .map(([reason, count]) => ({ reason, count }))
      .sort((a, b) => b.count - a.count),
    users: [...users]
      .map(([name, count]) => ({ name, created: count }))
      .sort((a, b) => b.created - a.created),
  };
}

export type StatisticsReport = ReturnType<typeof aggregateReport>;

// Возвращает одну страницу истории с учётом фильтров.
export function selectHistory(
  data: MockDataset,
  filters: StatisticsFilters,
  history: HistoryFilters,
) {
  const { start, end } = periodBounds(filters);
  const search = history.search
    .trim()
    .toLocaleLowerCase("ru")
    .replace(/^#/, "");
  const activityAt = (task: Task) =>
    task.finishedAt ?? task.assignedAt ?? task.createdAt;
  const tasks = data.tasks
    .filter((task) => {
      const activity = activityAt(task);
      return (
        (filters.warehouseId === "all" ||
          task.warehouseId === filters.warehouseId) &&
        activity >= start &&
        activity < end &&
        (history.status === "all" || task.status === history.status) &&
        (!history.reason || task.reason === history.reason) &&
        (!search ||
          [
            task.id,
            task.origin,
            task.destination,
            task.robotName ?? "",
            task.author,
          ]
            .join(" ")
            .toLocaleLowerCase("ru")
            .includes(search))
      );
    })
    .sort((a, b) => activityAt(b) - activityAt(a) || b.id.localeCompare(a.id));
  const pageCount = Math.max(1, Math.ceil(tasks.length / HISTORY_PAGE_SIZE));
  const page = Math.min(Math.max(1, history.page), pageCount);
  return {
    total: tasks.length,
    page,
    pageCount,
    pageSize: HISTORY_PAGE_SIZE,
    tasks: tasks
      .slice((page - 1) * HISTORY_PAGE_SIZE, page * HISTORY_PAGE_SIZE)
      .map((task) => taskDurations(task, data)),
  };
}

export type HistoryResult = ReturnType<typeof selectHistory>;
