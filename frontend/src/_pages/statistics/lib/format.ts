// Форматирует значения отчёта, включая местное время склада по Москве.
const integerFormatter = new Intl.NumberFormat("ru-RU");
const percentFormatter = new Intl.NumberFormat("ru-RU", {
  maximumFractionDigits: 1,
});
const shortDateFormatter = new Intl.DateTimeFormat("ru-RU", {
  day: "numeric",
  month: "short",
  timeZone: "Europe/Moscow",
});
const timestampFormatter = new Intl.DateTimeFormat("ru-RU", {
  day: "numeric",
  month: "long",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Europe/Moscow",
});

export const formatNumber = (value: number) => integerFormatter.format(value);
export const formatPercent = (value: number | null) =>
  value === null ? "—" : `${percentFormatter.format(value)}%`;
export const formatDate = (date: string) =>
  shortDateFormatter
    .format(new Date(`${date}T12:00:00+03:00`))
    .replace(".", "");
export const formatTimestamp = (value: number | null) =>
  value === null ? "—" : timestampFormatter.format(value);

export function formatDuration(milliseconds: number | null): string {
  if (milliseconds === null) return "—";
  const seconds = Math.round(milliseconds / 1_000);
  const minutes = Math.floor(seconds / 60);
  if (minutes >= 60) return `${Math.floor(minutes / 60)}ч ${minutes % 60}м`;
  return minutes
    ? `${minutes}м ${String(seconds % 60).padStart(2, "0")}с`
    : `${seconds}с`;
}
