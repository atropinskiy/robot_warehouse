import { Button, FeedbackPanel } from "@/shared/ui";
import { sectionSpacing } from "./statistics-classes";

const loadingSkeleton = "rounded-md bg-muted motion-safe:animate-pulse";

// Показывает заглушки во время загрузки отчёта.
export function StatisticsLoading() {
  return (
    <div
      className="grid gap-5 py-2.5"
      role="status"
      aria-label="Загрузка статистики"
    >
      <span className="sr-only">Загружаем статистику…</span>
      <div className={`${loadingSkeleton} h-26`} />
      <div className={`${loadingSkeleton} mt-6 h-75`} />
    </div>
  );
}

// Сообщает о пустом отчёте и предлагает демо-период.
export function EmptyReport({ onReset }: { onReset: () => void }) {
  return (
    <FeedbackPanel
      className={sectionSpacing}
      title="За этот период пока нет данных"
      description="Выберите другой склад или период. Демонстрационные данные доступны с 1 сентября по 25 ноября 2026 года."
    >
      <Button variant="outline" onClick={onReset}>
        Показать пример
      </Button>
    </FeedbackPanel>
  );
}
