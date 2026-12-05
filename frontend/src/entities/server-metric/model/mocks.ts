import type { ServerMetrics } from "./schema";

// Временные данные до подключения эндпоинта GET /metrics/server на бэкенде.
export const mockServerMetrics: ServerMetrics = {
  cpuUsagePercent: 38,
  memoryUsagePercent: 64,
  memoryUsedGb: 10.2,
  memoryTotalGb: 16,
  activeUsers: 12,
  updatedAt: new Date().toISOString(),
};
