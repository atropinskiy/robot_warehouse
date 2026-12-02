import { z } from "zod";

export const serverMetricsSchema = z.object({
  cpuUsagePercent: z.number().min(0).max(100),
  memoryUsagePercent: z.number().min(0).max(100),
  memoryUsedGb: z.number().nonnegative().optional(),
  memoryTotalGb: z.number().positive().optional(),
  activeUsers: z.number().int().nonnegative(),
  updatedAt: z.string(),
});

export type ServerMetrics = z.infer<typeof serverMetricsSchema>;
