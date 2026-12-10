import { useQuery } from "@tanstack/react-query";
import { fetchServerMetrics, serverMetricsKeys } from "./server-metrics-api";

const REFETCH_INTERVAL_MS = 15_000;
const STALE_TIME_MS = 10_000;

export function useServerMetrics() {
  return useQuery({
    queryKey: serverMetricsKeys.detail(),
    queryFn: ({ signal }) => fetchServerMetrics(signal),
    refetchInterval: REFETCH_INTERVAL_MS,
    staleTime: STALE_TIME_MS,
  });
}
