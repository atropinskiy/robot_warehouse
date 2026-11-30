import { ChevronLeftIcon, ChevronRightIcon } from "@/shared/icons";
import { formatNumber } from "@/shared/lib/format";
import { Button } from "@/shared/ui";
import { HISTORY_PAGE_SIZE } from "../model/types";

interface Props {
  page: number;
  pageCount: number;
  total: number;
  onChange: (page: number) => void;
}

// Листает историю и показывает диапазон видимых строк.
export function HistoryPagination({ page, pageCount, total, onChange }: Props) {
  const firstRow = (page - 1) * HISTORY_PAGE_SIZE + 1;
  const lastRow = Math.min(page * HISTORY_PAGE_SIZE, total);

  return (
    <div className="mt-4.5 flex items-center justify-between gap-4 text-[12px] text-muted-foreground max-[700px]:flex-wrap">
      <span role="status">
        {formatNumber(firstRow)}–{formatNumber(lastRow)} из{" "}
        {formatNumber(total)}
      </span>
      <div className="flex items-center gap-3">
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Предыдущая страница заданий"
          disabled={page === 1}
          onClick={() => onChange(page - 1)}
        >
          <ChevronLeftIcon />
        </Button>
        <span>
          Страница {page} из {pageCount}
        </span>
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Следующая страница заданий"
          disabled={page === pageCount}
          onClick={() => onChange(page + 1)}
        >
          <ChevronRightIcon />
        </Button>
      </div>
    </div>
  );
}
