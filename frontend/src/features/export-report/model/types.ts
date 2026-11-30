export type ReportCell = string | number | Date | null;

export interface ReportSheet {
  name: string;
  columns: {
    label: string;
    width: number;
    format?: "date" | "dateTime" | "decimal";
  }[];
  rows: ReportCell[][];
}
