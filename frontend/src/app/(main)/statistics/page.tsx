import type { Metadata } from "next";
import { Suspense } from "react";
import { StatisticsLoading, StatisticsPage } from "@/_pages/statistics";
import { QueryProvider } from "../../query-client/query-provider";

export const metadata: Metadata = {
  title: "Статистика — Robot Warehouse",
  description: "Выполнение заданий, загрузка роботов и история работы склада",
};

// Подключает экран статистики к маршруту и TanStack Query.
export default function Page() {
  return (
    <QueryProvider>
      <Suspense fallback={<StatisticsLoading />}>
        <StatisticsPage />
      </Suspense>
    </QueryProvider>
  );
}
