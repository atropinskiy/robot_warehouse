import { request } from "@/shared/api";
import { mockServerMetrics } from "../model/mocks";
import { serverMetricsSchema, type ServerMetrics } from "../model/schema";

export const serverMetricsKeys = {
  all: ["server-metrics"] as const,
  detail: () => [...serverMetricsKeys.all, "detail"] as const,
};

const USE_LIVE_API =
  process.env.NEXT_PUBLIC_ENABLE_SERVER_METRICS_API === "true";

export async function fetchServerMetrics(
  signal?: AbortSignal,
): Promise<ServerMetrics> {
  if (!USE_LIVE_API) {
    return serverMetricsSchema.parse({
      ...mockServerMetrics,
      updatedAt: new Date().toISOString(),
    });
  }

  const data = await request<unknown>("/metrics/server", { signal });
  return serverMetricsSchema.parse(data);
}
