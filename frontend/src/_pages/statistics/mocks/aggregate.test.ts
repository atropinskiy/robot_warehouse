import { describe, expect, it } from "vitest";
import { activeDuration, dayStart, periodBounds } from "../lib/dates";
import type { Task } from "@/entities/task";
import type { StatisticsFilters } from "../model/types";
import { aggregateReport, selectHistory, taskDurations } from "./aggregate";
import { getMockDataset, type MockDataset } from "./dataset";

const filters: StatisticsFilters = {
  warehouseId: "central",
  from: "2026-11-19",
  to: "2026-11-25",
};
const allHistory = {
  search: "",
  status: "all" as const,
  reason: null,
  page: 1,
};

function smallDataset(): MockDataset {
  return {
    warehouses: [{ id: "central", name: "Центральный" }],
    robots: [{ id: "r1", name: "Мул", warehouseId: "central" }],
    tasks: [],
    states: [],
    pauses: [],
  };
}

function task(overrides: Partial<Task> = {}): Task {
  return {
    id: "T-1",
    warehouseId: "central",
    origin: "A",
    destination: "B",
    robotId: "r1",
    robotName: "Мул",
    author: "operator",
    status: "done",
    reason: null,
    createdAt: dayStart("2026-11-25"),
    assignedAt: dayStart("2026-11-25") + 10_000,
    finishedAt: dayStart("2026-11-25") + 70_000,
    ...overrides,
  };
}

describe("statistics aggregation", () => {
  it("keeps overview, daily series, robot totals and filtered history consistent", () => {
    const data = getMockDataset();
    const report = aggregateReport(data, filters);
    expect(report.completed).toBeGreaterThan(0);
    expect(report.daily.reduce((sum, day) => sum + day.completed, 0)).toBe(
      report.completed,
    );
    expect(report.daily.reduce((sum, day) => sum + day.created, 0)).toBe(
      report.created,
    );
    expect(report.users.reduce((sum, user) => sum + user.created, 0)).toBe(
      report.created,
    );
    expect(report.robots.reduce((sum, robot) => sum + robot.completed, 0)).toBe(
      report.completed,
    );
    expect(report.failures.reduce((sum, reason) => sum + reason.count, 0)).toBe(
      report.failed,
    );
    expect(
      selectHistory(data, filters, { ...allHistory, status: "done" }).total,
    ).toBe(report.completed);
    expect(
      selectHistory(data, filters, { ...allHistory, status: "failed" }).total,
    ).toBe(report.failed);
    expect(report.failureRate).toBeCloseTo(
      (report.failed / (report.completed + report.failed)) * 100,
    );
  });

  it("partitions all robot shift time exactly once and excludes daily pauses", () => {
    const report = aggregateReport(getMockDataset(), filters);
    for (const robot of report.robots) {
      const total = Object.values(robot.durations).reduce(
        (sum, duration) => sum + duration,
        0,
      );
      expect(total).toBeCloseTo(7 * (8 * 60 - 15) * 60_000, 1);
      expect(robot.utilization).toBeGreaterThan(0);
      expect(robot.utilization).toBeLessThan(100);
    }
  });

  it("counts completed tasks by completion, created tasks by creation, with exclusive period end", () => {
    const data = smallDataset();
    const start = dayStart("2026-11-25");
    data.tasks = [
      task({
        createdAt: start - 60_000,
        assignedAt: start - 30_000,
        finishedAt: start,
      }),
      task({
        id: "T-2",
        createdAt: start + 1,
        finishedAt: dayStart("2026-11-26"),
      }),
    ];
    const report = aggregateReport(data, { ...filters, from: "2026-11-25" });
    expect(report.completed).toBe(1);
    expect(report.created).toBe(1);
    expect(report.daily).toEqual([
      { date: "2026-11-25", created: 1, completed: 1 },
    ]);
  });

  it("excludes pauses from execution and queue time, and failures from mean successful duration", () => {
    const data = smallDataset();
    const start = dayStart("2026-11-25");
    data.tasks = [
      task({
        createdAt: start,
        assignedAt: start + 100_000,
        finishedAt: start + 500_000,
      }),
      task({
        id: "T-2",
        status: "failed",
        reason: "no_path",
        finishedAt: start + 10_000,
      }),
    ];
    data.pauses = [
      { warehouseId: "central", start: start + 20_000, end: start + 60_000 },
      { warehouseId: "central", start: start + 200_000, end: start + 300_000 },
    ];
    expect(taskDurations(data.tasks[0], data).queueMs).toBe(60_000);
    expect(taskDurations(data.tasks[0], data).executionMs).toBe(300_000);
    expect(aggregateReport(data, filters).averageExecutionMs).toBe(300_000);
  });

  it("weights fleet utilization by observed robot time", () => {
    const data = smallDataset();
    const start = dayStart("2026-11-25");
    data.robots.push({ id: "r2", name: "Сборщик", warehouseId: "central" });
    data.states = [
      {
        robotId: "r1",
        warehouseId: "central",
        state: "busy",
        start,
        end: start + 900_000,
      },
      {
        robotId: "r2",
        warehouseId: "central",
        state: "idle",
        start,
        end: start + 100_000,
      },
    ];
    expect(aggregateReport(data, filters).utilization).toBe(90);
  });

  it("returns null for unavailable averages and rates rather than fabricated zeroes", () => {
    const report = aggregateReport(getMockDataset(), {
      ...filters,
      warehouseId: "empty",
    });
    expect(report.completed).toBe(0);
    expect(report.averageExecutionMs).toBeNull();
    expect(report.averageQueueMs).toBeNull();
    expect(report.utilization).toBeNull();
    expect(report.failureRate).toBeNull();
    expect(report.completionChange).toBeNull();
    expect(report.daily).toHaveLength(7);
  });

  it("compares with an equal preceding period", () => {
    const data = smallDataset();
    data.tasks = [
      task(),
      task({ id: "T-2" }),
      task({ id: "T-3", finishedAt: dayStart("2026-11-18") + 1 }),
    ];
    const report = aggregateReport(data, filters);
    expect(report.previousCompleted).toBe(1);
    expect(report.completionChange).toBe(100);
  });

  it("combines warehouses without leaking into a single warehouse selection", () => {
    const data = getMockDataset();
    const central = aggregateReport(data, filters);
    const north = aggregateReport(data, { ...filters, warehouseId: "north" });
    const all = aggregateReport(data, { ...filters, warehouseId: "all" });
    expect(all.completed).toBe(central.completed + north.completed);
    expect(all.created).toBe(central.created + north.created);
    expect(all.robots).toHaveLength(7);
  });

  it("filters errors, searches IDs, clamps pagination and never changes the report", () => {
    const data = getMockDataset();
    const result = selectHistory(data, filters, {
      ...allHistory,
      status: "failed",
      reason: "no_path",
      page: 999_999,
    });
    expect(result.tasks.length).toBeGreaterThan(0);
    expect(result.page).toBe(result.pageCount);
    expect(
      result.tasks.every(
        (entry) => entry.status === "failed" && entry.reason === "no_path",
      ),
    ).toBe(true);
    const found = selectHistory(data, filters, {
      ...allHistory,
      search: `#${result.tasks[0].id.toLowerCase()}`,
    });
    expect(found.total).toBe(1);
    expect(
      selectHistory(data, filters, {
        ...allHistory,
        search: "нет-такого-задания",
      }).total,
    ).toBe(0);
  });
});

describe("simulation time", () => {
  it("does not compare a full period with a partially available previous period", () => {
    const report = aggregateReport(getMockDataset(), {
      ...filters,
      from: "2026-09-05",
      to: "2026-09-11",
    });
    expect(report.previousCompleted).toBeGreaterThan(0);
    expect(report.completionChange).toBeNull();
  });
  it("merges overlapping pauses and clips them to the measured interval", () => {
    expect(
      activeDuration({ start: 100, end: 500 }, [
        { start: 0, end: 150 },
        { start: 120, end: 250 },
        { start: 450, end: 900 },
      ]),
    ).toBe(200);
  });
  it("uses Moscow midnight irrespective of local timezone", () => {
    expect(periodBounds({ ...filters, from: "2026-11-25" })).toEqual({
      start: Date.parse("2026-11-24T21:00:00Z"),
      end: Date.parse("2026-11-25T21:00:00Z"),
    });
  });
});
