import type { Cell } from "write-excel-file/universal";
import type { ReportCell, ReportSheet } from "../model/types";

function toExcelCell(
  value: ReportCell,
  format: ReportSheet["columns"][number]["format"],
): Cell {
  if (value instanceof Date) {
    return {
      value,
      format: format === "dateTime" ? "dd.mm.yyyy hh:mm:ss" : "dd.mm.yyyy",
    };
  }

  if (typeof value === "number" && format === "decimal") {
    return { value, format: "0.00" };
  }

  return value;
}

export async function writeWorkbook(sheets: ReportSheet[]): Promise<Blob> {
  // Подгружаем библиотеку только при экспорте: для просмотра отчёта она не нужна.
  const { default: writeExcelFile } =
    await import("write-excel-file/universal");

  return writeExcelFile(
    sheets.map(({ name, columns, rows }) => ({
      sheet: name,
      columns: columns.map(({ width }) => ({ width })),
      stickyRowsCount: 1,
      data: [
        columns.map<Cell>(({ label }) => ({
          value: label,
          fontWeight: "bold",
          backgroundColor: "#EAF0F6",
        })),
        ...rows.map((row) =>
          row.map((value, index) => toExcelCell(value, columns[index].format)),
        ),
      ],
    })),
  ).toBlob();
}

export async function downloadWorkbook(
  filename: string,
  sheets: ReportSheet[],
): Promise<void> {
  const url = URL.createObjectURL(await writeWorkbook(sheets));
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.append(link);
  try {
    link.click();
  } finally {
    link.remove();
    // Браузеру нужно время, чтобы начать скачивание по временной ссылке.
    window.setTimeout(() => URL.revokeObjectURL(url), 10_000);
  }
}
