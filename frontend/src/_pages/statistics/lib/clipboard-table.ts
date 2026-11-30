import type { ReportCell, ReportSheet } from "@/features/export-report";

const numberFormat = new Intl.NumberFormat("ru-RU", {
  useGrouping: false,
  maximumFractionDigits: 3,
});

function clipboardCell(value: ReportCell, dateTime: boolean): string {
  if (value === null) return "";
  if (typeof value === "number") return numberFormat.format(value);
  if (value instanceof Date) {
    const iso = value.toISOString();
    return dateTime ? iso.slice(0, 19).replace("T", " ") : iso.slice(0, 10);
  }

  const text = value.replace(/[\t\r\n]+/g, " ");
  // При вставке в таблицу текстовые значения должны оставаться текстом.
  return /^\s*[=+@-]/.test(text) ? `'${text}` : text;
}

// Превращает таблицу отчёта в текст для вставки по колонкам.
export function clipboardTable({ columns, rows }: ReportSheet): string {
  return [
    columns.map(({ label }) => label).join("\t"),
    ...rows.map((row) =>
      row
        .map((value, index) =>
          clipboardCell(value, columns[index].format === "dateTime"),
        )
        .join("\t"),
    ),
  ].join("\n");
}
