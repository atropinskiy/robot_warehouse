import { addDays } from "../lib/dates";
import { DEMO_FROM, DEMO_TO } from "../model/constants";
import type { StatisticsFilters, WarehouseOption } from "../model/types";
import { filterControl, focusOutline } from "./statistics-classes";

const fieldLabel = "grid gap-1.75 text-[12px] text-muted-foreground";
const dateInput = `${filterControl} ${focusOutline} w-[151px] max-[700px]:w-full max-[700px]:min-w-0`;

interface Props {
  filters: StatisticsFilters;
  warehouses: WarehouseOption[];
  loading: boolean;
  onChange: (filters: StatisticsFilters) => void;
}

// Позволяет выбрать склад и период отчёта.
export function FiltersToolbar({
  filters,
  warehouses,
  loading,
  onChange,
}: Props) {
  return (
    <div
      className="mt-9 flex flex-wrap items-end gap-8 max-[1000px]:gap-6 max-[700px]:mt-7 max-[700px]:gap-y-4.5"
      aria-label="Период и склад"
    >
      <label
        className={`${fieldLabel} max-[700px]:min-w-[170px] max-[700px]:flex-1`}
      >
        Склад
        <select
          className={`${filterControl} ${focusOutline} min-w-[220px] max-[700px]:w-full max-[700px]:min-w-0`}
          disabled={loading}
          value={filters.warehouseId}
          onChange={(event) =>
            onChange({ ...filters, warehouseId: event.target.value })
          }
        >
          <option value="all">Все склады</option>
          {!warehouses.some(
            (warehouse) => warehouse.id === filters.warehouseId,
          ) &&
            filters.warehouseId !== "all" && (
              <option value={filters.warehouseId}>
                {loading ? "Загрузка складов…" : "Склад недоступен"}
              </option>
            )}
          {warehouses.map((warehouse) => (
            <option key={warehouse.id} value={warehouse.id}>
              {warehouse.name}
            </option>
          ))}
        </select>
      </label>
      <div
        className="flex h-10 items-center gap-5.5"
        aria-label="Быстрый выбор периода"
      >
        {[
          { label: "Неделя", days: 7 },
          { label: "Месяц", days: 30 },
        ].map(({ label, days }) => (
          <button
            key={days}
            className={`${focusOutline} cursor-pointer border-b-2 border-transparent px-0.5 py-2.75 text-[13px] text-muted-foreground aria-pressed:border-primary aria-pressed:text-foreground`}
            aria-pressed={filters.from === addDays(filters.to, 1 - days)}
            onClick={() =>
              onChange({ ...filters, from: addDays(filters.to, 1 - days) })
            }
          >
            {label}
          </button>
        ))}
      </div>
      <div className="ml-auto flex items-end gap-3 max-[1000px]:ml-0 max-[700px]:w-full">
        <label className={`${fieldLabel} max-[700px]:flex-1`}>
          С даты
          <input
            className={dateInput}
            type="date"
            value={filters.from}
            min={DEMO_FROM}
            max={filters.to}
            onChange={(event) => {
              if (event.target.validity.valid && event.target.value)
                onChange({ ...filters, from: event.target.value });
            }}
          />
        </label>
        <label className={`${fieldLabel} max-[700px]:flex-1`}>
          По дату
          <input
            className={dateInput}
            type="date"
            value={filters.to}
            min={filters.from}
            max={DEMO_TO}
            onChange={(event) => {
              if (event.target.validity.valid && event.target.value)
                onChange({ ...filters, to: event.target.value });
            }}
          />
        </label>
      </div>
    </div>
  );
}
