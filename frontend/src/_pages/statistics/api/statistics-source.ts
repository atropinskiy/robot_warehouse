import type {
  HistoryFilters,
  HistoryResult,
  HistoryTask,
} from "@/widgets/task-history";
import type {
  StatisticsFilters,
  StatisticsReport,
  WarehouseOption,
} from "../model/types";

// Описывает, какие данные страница запрашивает у источника.
export interface StatisticsSource {
  getWarehouses(signal?: AbortSignal): Promise<WarehouseOption[]>;
  getReport(
    filters: StatisticsFilters,
    signal?: AbortSignal,
  ): Promise<StatisticsReport>;
  getHistory(
    filters: StatisticsFilters,
    history: HistoryFilters,
    signal?: AbortSignal,
  ): Promise<HistoryResult>;
  getHistoryForExport(
    filters: StatisticsFilters,
    signal?: AbortSignal,
  ): Promise<HistoryTask[]>;
}
