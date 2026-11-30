import type { StatisticsSource } from "../api/statistics-source";
import type { DemoScenario } from "../model/types";
import {
  aggregateReport,
  selectHistory,
  selectHistoryForExport,
} from "./aggregate";
import { demoWarehouses, getMockDataset } from "./dataset";

function delay(milliseconds: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(signal.reason);
      return;
    }
    const abort = () => {
      clearTimeout(timer);
      reject(
        signal?.reason ?? new DOMException("Запрос отменён", "AbortError"),
      );
    };
    const timer = setTimeout(() => {
      signal?.removeEventListener("abort", abort);
      resolve();
    }, milliseconds);
    signal?.addEventListener("abort", abort, { once: true });
  });
}

// Имитирует запросы, задержку и ошибки сервера.
export function createMockSource(
  scenario: DemoScenario = "default",
): StatisticsSource {
  async function prepare(signal?: AbortSignal) {
    await delay(scenario === "loading" ? 3_600_000 : 250, signal);
    if (scenario === "error")
      throw new Error("Не удалось загрузить статистику");
    const data = getMockDataset();
    return scenario === "empty"
      ? { ...data, tasks: [], states: [], robots: [] }
      : data;
  }
  return {
    async getWarehouses(signal) {
      await delay(80, signal);
      return demoWarehouses;
    },
    async getReport(filters, signal) {
      return aggregateReport(await prepare(signal), filters);
    },
    async getHistory(filters, history, signal) {
      return selectHistory(await prepare(signal), filters, history);
    },
    async getHistoryForExport(filters, signal) {
      return selectHistoryForExport(await prepare(signal), filters);
    },
  };
}
