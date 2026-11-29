/**
 * Event times are shown in Vietnam time (UTC+7, no DST) for every viewer,
 * so a 18:00 party in Hanoi reads 18:00 everywhere and SSR matches the browser.
 */
const OFFSET_MS = 7 * 3600 * 1000;

export interface VnParts {
  year: number;
  month: number; // 1-12
  day: number;
  hour: number;
  minute: number;
  dow: number; // 0 = Sunday
}

export function vnParts(value: string | Date): VnParts {
  const d = new Date(new Date(value).getTime() + OFFSET_MS);
  return {
    year: d.getUTCFullYear(),
    month: d.getUTCMonth() + 1,
    day: d.getUTCDate(),
    hour: d.getUTCHours(),
    minute: d.getUTCMinutes(),
    dow: d.getUTCDay(),
  };
}

export const pad2 = (n: number) => String(n).padStart(2, "0");

const WEEKDAYS: Record<string, string[]> = {
  vi: ["Chủ nhật", "Thứ hai", "Thứ ba", "Thứ tư", "Thứ năm", "Thứ sáu", "Thứ bảy"],
  en: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
};

export const weekdayName = (p: VnParts, locale: string) => (WEEKDAYS[locale] ?? WEEKDAYS.vi)[p.dow];

export const formatTime = (p: VnParts) => `${pad2(p.hour)}:${pad2(p.minute)}`;

export const formatDate = (p: VnParts) => `${pad2(p.day)}.${pad2(p.month)}.${p.year}`;

/** ISO -> value for <input type="datetime-local"> (Vietnam time). */
export function toInputValue(iso: string | null): string {
  if (!iso) return "";
  const p = vnParts(iso);
  return `${p.year}-${pad2(p.month)}-${pad2(p.day)}T${formatTime(p)}`;
}

/** <input type="datetime-local"> value (Vietnam time) -> ISO UTC. */
export function fromInputValue(v: string): string | null {
  return v ? new Date(`${v}:00+07:00`).toISOString() : null;
}

/** ISO date for "N days from now at HH:00 Vietnam time". */
export function vnFuture(days: number, hour: number): string {
  const p = vnParts(new Date(Date.now() + days * 86400000));
  return fromInputValue(`${p.year}-${pad2(p.month)}-${pad2(p.day)}T${pad2(hour)}:00`)!;
}
