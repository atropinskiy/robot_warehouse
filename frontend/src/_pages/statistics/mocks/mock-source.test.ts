import { afterEach, describe, expect, it, vi } from "vitest";
import { createMockSource } from "./mock-source";

afterEach(() => vi.useRealTimers());

describe("mock API", () => {
  const filters = {
    warehouseId: "central",
    from: "2026-11-19",
    to: "2026-11-25",
  };
  it("cancels obsolete requests without completing their calculation", async () => {
    const controller = new AbortController();
    const request = createMockSource().getReport(filters, controller.signal);
    const rejection = expect(request).rejects.toMatchObject({
      name: "AbortError",
    });
    controller.abort();
    await rejection;
  });
  it("provides a reproducible error state", async () => {
    vi.useFakeTimers();
    const request = createMockSource("error").getReport(filters);
    const rejection = expect(request).rejects.toThrow(
      "Не удалось загрузить статистику",
    );
    await vi.runAllTimersAsync();
    await rejection;
  });
  it("provides empty reports for component previews", async () => {
    vi.useFakeTimers();
    const request = createMockSource("empty").getReport(filters);
    await vi.runAllTimersAsync();
    const report = await request;
    expect(report.completed).toBe(0);
    expect(report.robots).toEqual([]);
  });

  it("exports the full warehouse history for the period in table order", async () => {
    vi.useFakeTimers();
    const source = createMockSource();
    const exportRequest = source.getHistoryForExport(filters);
    const firstPageRequest = source.getHistory(filters, {
      search: "",
      status: "all",
      reason: null,
      page: 1,
    });
    await vi.runAllTimersAsync();

    const [tasks, firstPage] = await Promise.all([
      exportRequest,
      firstPageRequest,
    ]);
    expect(firstPage.pageCount).toBeGreaterThan(1);
    expect(tasks).toHaveLength(firstPage.total);
    expect(tasks.slice(0, firstPage.tasks.length)).toEqual(firstPage.tasks);
    expect(
      tasks.every((task) => task.warehouseId === filters.warehouseId),
    ).toBe(true);
  });
});
