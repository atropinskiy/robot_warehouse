import type { Ref } from "react";
import {
  failureLabels,
  taskStatusLabels,
  type TaskStatus,
} from "@/entities/task";
import { CloseIcon, SearchIcon } from "@/shared/icons";
import { Button, Input } from "@/shared/ui";
import type { HistoryFilters } from "../model/types";

interface Props {
  filters: HistoryFilters;
  searchRef?: Ref<HTMLInputElement>;
  onChange: (filters: HistoryFilters, replace?: boolean) => void;
}

// Меняет поиск, статус и выбранную причину ошибки.
export function HistoryFiltersBar({ filters, searchRef, onChange }: Props) {
  return (
    <div className="mb-5.5 flex flex-wrap items-center gap-4 max-[700px]:gap-3">
      <div className="relative w-[310px] max-w-full max-[700px]:w-full">
        <SearchIcon
          className="absolute top-2.75 left-3 size-4 text-muted-foreground"
          aria-hidden="true"
        />
        <Input
          ref={searchRef}
          className="h-[39px] border-border pl-9 text-[13px] md:text-[13px]"
          aria-label="Поиск заданий"
          placeholder="Задание, маршрут или автор"
          maxLength={200}
          value={filters.search}
          onChange={(event) =>
            onChange({ ...filters, search: event.target.value, page: 1 }, true)
          }
        />
      </div>
      <select
        className="h-10 min-w-[170px] rounded-[8px] border border-border bg-background px-3 text-[13px] text-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary max-[700px]:flex-1"
        aria-label="Статус задания"
        value={filters.status}
        onChange={(event) =>
          onChange({
            ...filters,
            status: event.target.value as TaskStatus | "all",
            reason: null,
            page: 1,
          })
        }
      >
        <option value="all">Все статусы</option>
        {Object.entries(taskStatusLabels).map(([value, label]) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </select>
      {filters.reason && (
        <span className="flex items-center gap-2 text-[12px] text-muted-foreground">
          {failureLabels[filters.reason]}
          <Button
            size="icon-xs"
            variant="ghost"
            aria-label="Сбросить причину ошибки"
            onClick={() => onChange({ ...filters, reason: null, page: 1 })}
          >
            <CloseIcon />
          </Button>
        </span>
      )}
    </div>
  );
}
