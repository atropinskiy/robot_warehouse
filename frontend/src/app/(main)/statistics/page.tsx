import type { Metadata } from "next";
import { Suspense } from "react";
import { StatisticsPage } from "@/_pages/statistics";

export const metadata: Metadata = {
  title: "Статистика — Robot Warehouse",
  description: "Выполнение заданий, загрузка роботов и история работы склада",
};

// Подключает экран статистики к маршруту Next.js.
export default function Page() {
  return (
    <Suspense
      fallback={<p className="text-muted-foreground">Загружаем статистику…</p>}
    >
      <StatisticsPage />
    </Suspense>
  );
}
