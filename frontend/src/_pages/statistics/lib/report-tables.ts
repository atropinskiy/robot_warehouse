import { failureLabels, taskStatusLabels } from "@/entities/task";
import type { ReportSheet } from "@/features/export-report";
import type { HistoryTask } from "@/widgets/task-history";
import type {
  DailyActivity,
  RobotActivity,
  StatisticsFilters,
  StatisticsReport,
  WarehouseOption,
} from "../model/types";
import { MOSCOW_OFFSET_MS } from "./dates";

// Хранит дату отчёта как дату Excel без сдвига часового пояса.
function excelDate(date: string): Date {
  return new Date(`${date}T00:00:00Z`);
}

function excelTimestamp(timestamp: number | null): Date | null {
  // Excel хранит время без часового пояса. Записываем часы по Москве,
  // чтобы в книге и на экране у задания было одинаковое время.
  return timestamp === null ? null : new Date(timestamp + MOSCOW_OFFSET_MS);
}

function seconds(milliseconds: number | null): number | null {
  return milliseconds === null ? null : milliseconds / 1_000;
}

export function summarySheet(report: StatisticsReport): ReportSheet {
  return {
    name: "Сводка",
    columns: [
      { label: "Показатель", width: 42 },
      { label: "Значение", width: 28 },
      { label: "Единица", width: 14 },
    ],
    rows: [
      ["Создано заданий", report.created, null],
      ["Выполнено заданий", report.completed, null],
      [
        "Выполнено в предыдущем периоде",
        report.completionChange === null ? null : report.previousCompleted,
        null,
      ],
      ["Изменение к предыдущему периоду", report.completionChange, "%"],
      ["Среднее время выполнения", seconds(report.averageExecutionMs), "с"],
      ["Загрузка роботов", report.utilization, "%"],
      ["Задания с ошибкой", report.failed, null],
      ["Доля ошибок", report.failureRate, "%"],
      ["Среднее ожидание в очереди", seconds(report.averageQueueMs), "с"],
    ],
  };
}

export function dailySheet(daily: DailyActivity[]): ReportSheet {
  return {
    name: "Динамика",
    columns: [
      { label: "Дата", width: 15, format: "date" },
      { label: "Создано", width: 14 },
      { label: "Выполнено", width: 14 },
    ],
    rows: daily.map(({ date, created, completed }) => [
      excelDate(date),
      created,
      completed,
    ]),
  };
}

export function robotsSheet(robots: RobotActivity[]): ReportSheet {
  return {
    name: "Роботы",
    columns: [
      { label: "ID робота", width: 18 },
      { label: "Робот", width: 22 },
      { label: "Загрузка, %", width: 16, format: "decimal" },
      { label: "Выполнено заданий", width: 22 },
      { label: "Работа, с", width: 16 },
      { label: "Ожидание, с", width: 16 },
      { label: "Свободен, с", width: 16 },
      { label: "Неисправен, с", width: 18 },
    ],
    rows: robots.map(({ id, name, utilization, completed, durations }) => [
      id,
      name,
      utilization,
      completed,
      seconds(durations.busy),
      seconds(durations.waiting),
      seconds(durations.idle),
      seconds(durations.broken),
    ]),
  };
}

export function failuresSheet(
  failures: StatisticsReport["failures"],
): ReportSheet {
  return {
    name: "Ошибки",
    columns: [
      { label: "Причина", width: 30 },
      { label: "Количество", width: 16 },
    ],
    rows: failures.map(({ reason, count }) => [failureLabels[reason], count]),
  };
}

export function historySheet(
  tasks: HistoryTask[],
  warehouses: WarehouseOption[],
): ReportSheet {
  const names = new Map(warehouses.map(({ id, name }) => [id, name]));
  return {
    name: "История",
    columns: [
      { label: "Задание", width: 14 },
      { label: "Склад", width: 24 },
      { label: "Откуда", width: 21 },
      { label: "Куда", width: 21 },
      { label: "Робот", width: 20 },
      { label: "Автор", width: 20 },
      { label: "Статус", width: 18 },
      { label: "Причина ошибки", width: 28 },
      { label: "Создано (МСК)", width: 24, format: "dateTime" },
      { label: "Назначено (МСК)", width: 24, format: "dateTime" },
      { label: "Завершено (МСК)", width: 24, format: "dateTime" },
      { label: "В очереди, с", width: 17 },
      { label: "Выполнение, с", width: 17 },
    ],
    rows: tasks.map((task) => [
      task.id,
      names.get(task.warehouseId) ?? task.warehouseId,
      task.origin,
      task.destination,
      task.robotName,
      task.author,
      taskStatusLabels[task.status],
      task.reason ? failureLabels[task.reason] : null,
      excelTimestamp(task.createdAt),
      excelTimestamp(task.assignedAt),
      excelTimestamp(task.finishedAt),
      seconds(task.queueMs),
      seconds(task.executionMs),
    ]),
  };
}

export function usersSheet(users: StatisticsReport["users"]): ReportSheet {
  return {
    name: "Пользователи",
    columns: [
      { label: "Пользователь", width: 26 },
      { label: "Создано заданий", width: 20 },
    ],
    rows: users.map(({ name, created }) => [name, created]),
  };
}

// Собирает все таблицы выбранного склада и периода в одну книгу.
export function statisticsWorkbook(
  report: StatisticsReport,
  filters: StatisticsFilters,
  warehouses: WarehouseOption[],
  tasks: HistoryTask[],
): ReportSheet[] {
  const warehouseName =
    filters.warehouseId === "all"
      ? "Все склады"
      : (warehouses.find(({ id }) => id === filters.warehouseId)?.name ??
        filters.warehouseId);
  const summary = summarySheet(report);

  return [
    {
      ...summary,
      rows: [
        ["Склад", warehouseName, null],
        ["Начало периода", excelDate(filters.from), null],
        ["Конец периода (включительно)", excelDate(filters.to), null],
        ["Часовой пояс", "Москва (UTC+3)", null],
        ...summary.rows,
      ],
    },
    dailySheet(report.daily),
    robotsSheet(report.robots),
    failuresSheet(report.failures),
    historySheet(tasks, warehouses),
    usersSheet(report.users),
  ];
}
