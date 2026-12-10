"use client";

import { useServerMetrics } from "@/entities/server-metric";
import { ServerHealthView } from "./server-health-view";

export function ServerHealth() {
  const { data, isLoading, isError, isFetching, refetch } = useServerMetrics();

  return (
    <ServerHealthView
      metrics={data}
      isLoading={isLoading}
      isError={isError}
      isFetching={isFetching}
      onRetry={() => {
        void refetch();
      }}
    />
  );
}
