"use client";

import { useId, useState, type Ref } from "react";
import { CopyButton } from "@/features/copy-to-clipboard";
import { Button, FeedbackPanel, RequestError } from "@/shared/ui";
import type {
  HistoryFilters,
  HistoryResult,
  HistoryTask,
} from "../model/types";
import { HistoryFiltersBar } from "./history-filters-bar";
import { HistoryPagination } from "./history-pagination";
import { HistoryTable } from "./history-table";
import { TaskDialog } from "./task-dialog";

interface Props {
  id?: string;
  className?: string;
  sectionRef?: Ref<HTMLElement>;
  searchRef?: Ref<HTMLInputElement>;
  scopeKey: string;
  filters: HistoryFilters;
  result: HistoryResult | undefined;
  pending: boolean;
  error: boolean;
  onChange: (filters: HistoryFilters, replace?: boolean) => void;
  onRetry: () => void;
  getCopyText: (tasks: HistoryTask[]) => string;
}

// Собирает историю заданий и управляет диалогом деталей.
export function TaskHistory({
  id,
  className,
  sectionRef,
  searchRef,
  scopeKey,
  filters,
  result,
  pending,
  error,
  onChange,
  onRetry,
  getCopyText,
}: Props) {
  const titleId = useId();
  const [selection, setSelection] = useState<{
    task: HistoryTask;
    context: string;
  } | null>(null);
  // Диалог относится к выборке, из которой открыли задание.
  const context = JSON.stringify([scopeKey, filters]);
  const reset = () =>
    onChange({ search: "", status: "all", reason: null, page: 1 });
  const hasFilters =
    filters.search || filters.status !== "all" || filters.reason;

  return (
    <section
      ref={sectionRef}
      id={id}
      className={className}
      aria-labelledby={titleId}
    >
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2
            id={titleId}
            className="text-[18px]/[1.4] font-semibold tracking-[-0.025em] max-[700px]:text-[17px]"
          >
            История заданий
          </h2>
          <p className="mt-1.75 text-[12px]/[1.6] text-muted-foreground">
            По последнему событию за выбранный период
          </p>
        </div>
        {hasFilters && (
          <button
            className="inline-flex cursor-pointer items-center gap-2 py-1 text-[12px] text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
            onClick={reset}
          >
            Сбросить фильтры
          </button>
        )}
      </div>
      <HistoryFiltersBar
        filters={filters}
        searchRef={searchRef}
        onChange={onChange}
      />
      {error ? (
        <RequestError onRetry={onRetry} />
      ) : pending ? (
        <div role="status" className="grid gap-5 py-2.5">
          <span className="sr-only">Загружаем историю…</span>
          {[0, 1, 2, 3].map((row) => (
            <div
              className="h-[45px] rounded-md bg-muted motion-safe:animate-pulse"
              key={row}
            />
          ))}
        </div>
      ) : result && result.tasks.length ? (
        <>
          <HistoryTable
            tasks={result.tasks}
            onSelect={(task) => setSelection({ task, context })}
          />
          <HistoryPagination
            page={result.page}
            pageCount={result.pageCount}
            total={result.total}
            onChange={(page) => onChange({ ...filters, page })}
          />
          <CopyButton
            label="Скопировать текущую страницу истории"
            getText={() => getCopyText(result.tasks)}
          />
        </>
      ) : (
        <FeedbackPanel
          heading="h3"
          title="Задания не найдены"
          description="Попробуйте изменить запрос, статус или выбранный период."
        >
          {hasFilters && (
            <Button variant="outline" onClick={reset}>
              Сбросить фильтры истории
            </Button>
          )}
        </FeedbackPanel>
      )}
      <TaskDialog
        task={selection?.context === context ? selection.task : null}
        onClose={() => setSelection(null)}
      />
    </section>
  );
}
