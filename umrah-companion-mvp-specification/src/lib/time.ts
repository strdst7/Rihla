export const RIYADH = "Asia/Riyadh";

export function riyadhToday(now = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: RIYADH,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

export function riyadhParts(now = new Date()) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: RIYADH,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    weekday: "short",
  }).formatToParts(now);
  const get = (type: string) => parts.find((part) => part.type === type)?.value ?? "";
  return {
    year: Number(get("year")),
    month: Number(get("month")),
    day: Number(get("day")),
    hour: Number(get("hour")),
    minute: Number(get("minute")),
    weekday: get("weekday"),
    ymd: `${get("year")}-${get("month")}-${get("day")}`,
  };
}

export function addDays(ymd: string, days: number): string {
  const [year, month, day] = ymd.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day + days));
  return date.toISOString().slice(0, 10);
}

export function eachDate(start: string, end: string): string[] {
  const dates: string[] = [];
  let cursor = start;
  while (cursor <= end && dates.length < 48) {
    dates.push(cursor);
    cursor = addDays(cursor, 1);
  }
  return dates;
}

export function nightsBetween(start: string, end: string): number {
  return Math.max(0, eachDate(start, end).length - 1);
}

export function atRiyadh(ymd: string, time: string): Date {
  const safe = time.length === 5 ? `${time}:00` : time;
  return new Date(`${ymd}T${safe}+03:00`);
}

export function riyadhCalendarDate(ymd: string): Date {
  const [year, month, day] = ymd.split("-").map(Number);
  return new Date(year, month - 1, day, 12, 0, 0, 0);
}

export function formatTime(value: Date | string, lang: "en" | "ms" = "en"): string {
  return new Intl.DateTimeFormat(lang === "ms" ? "ms-MY" : "en-GB", {
    timeZone: RIYADH,
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(new Date(value));
}

export function formatDay(value: Date | string, lang: "en" | "ms" = "en"): string {
  return new Intl.DateTimeFormat(lang === "ms" ? "ms-MY" : "en-GB", {
    timeZone: RIYADH,
    weekday: "short",
    day: "numeric",
    month: "short",
  }).format(new Date(value));
}

export function formatLongDay(ymd: string, lang: "en" | "ms" = "en"): string {
  return formatDay(atRiyadh(ymd, "12:00"), lang);
}

export function hijriLabel(ymd: string, lang: "en" | "ms" = "en"): string {
  try {
    return new Intl.DateTimeFormat(lang === "ms" ? "ms-MY" : "en-GB", {
      calendar: "islamic-umalqura",
      timeZone: RIYADH,
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(atRiyadh(ymd, "12:00"));
  } catch {
    return "";
  }
}

export function minutesBetween(from: Date, to: Date): number {
  return Math.round((to.getTime() - from.getTime()) / 60000);
}

export function addMinutes(date: Date, minutes: number): Date {
  return new Date(date.getTime() + minutes * 60000);
}

export function toDatetimeLocal(iso: string): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: RIYADH,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).formatToParts(new Date(iso));
  const get = (type: string) => parts.find((part) => part.type === type)?.value ?? "00";
  return `${get("year")}-${get("month")}-${get("day")}T${get("hour")}:${get("minute")}`;
}
