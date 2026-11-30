import type { StatisticsFilters, TimeInterval } from "../model/types";

export const DAY_MS = 86_400_000;
export const MOSCOW_OFFSET_MS = 3 * 3_600_000;

// Периоды задаются в московских календарных днях, независимо от часового пояса браузера.
export function dayStart(date: string): number {
  return Date.parse(`${date}T00:00:00+03:00`);
}

export function addDays(date: string, days: number): string {
  return new Date(Date.parse(`${date}T12:00:00Z`) + days * DAY_MS)
    .toISOString()
    .slice(0, 10);
}

export function dateKey(timestamp: number): string {
  return new Date(timestamp + MOSCOW_OFFSET_MS).toISOString().slice(0, 10);
}

export function periodBounds(filters: StatisticsFilters): TimeInterval {
  return {
    start: dayStart(filters.from),
    end: dayStart(addDays(filters.to, 1)),
  };
}

export function datesBetween(from: string, to: string): string[] {
  const dates: string[] = [];
  for (let date = from; date <= to; date = addDays(date, 1)) dates.push(date);
  return dates;
}

export function isValidDate(value: string | null): value is string {
  return Boolean(
    value &&
    /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    Number.isFinite(dayStart(value)) &&
    dateKey(dayStart(value)) === value,
  );
}

export function overlapMs(a: TimeInterval, b: TimeInterval): number {
  return Math.max(0, Math.min(a.end, b.end) - Math.max(a.start, b.start));
}

// Паузы могут пересекаться: объединяем их, чтобы не вычесть одну минуту дважды.
export function activeDuration(
  interval: TimeInterval,
  pauses: TimeInterval[],
): number {
  const clipped = pauses
    .filter((pause) => overlapMs(interval, pause) > 0)
    .map((pause) => ({
      start: Math.max(interval.start, pause.start),
      end: Math.min(interval.end, pause.end),
    }))
    .sort((a, b) => a.start - b.start);
  let paused = 0;
  let previousEnd = interval.start;
  for (const pause of clipped) {
    paused += Math.max(0, pause.end - Math.max(previousEnd, pause.start));
    previousEnd = Math.max(previousEnd, pause.end);
  }
  return Math.max(0, interval.end - interval.start - paused);
}
