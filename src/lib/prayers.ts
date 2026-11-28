import { CalculationMethod, Coordinates, PrayerTimes, Qibla } from "adhan";
import type { City } from "./model";
import { dateKey, shiftDate } from "./dates";
export const locations = {
  Madinah: new Coordinates(24.4672, 39.6112),
  Makkah: new Coordinates(21.4225, 39.8262),
};
export const prayerNames = ["Fajr", "Dhuhr", "Asr", "Maghrib", "Isha"] as const;
export function prayerDay(city: City, date: string) {
  const [y, m, d] = date.split("-").map(Number);
  const localDate = new Date(y, m - 1, d, 12);
  const params = CalculationMethod.UmmAlQura();
  const hijriMonth = Number(
    new Intl.DateTimeFormat("en-US-u-ca-islamic-umalqura", {
      month: "numeric",
      timeZone: "Asia/Riyadh",
    }).format(new Date(`${date}T12:00:00Z`)),
  );
  if (hijriMonth === 9) params.adjustments.isha = 30;
  const p = new PrayerTimes(locations[city], localDate, params);
  return prayerNames.map((name) => {
    const time =
      p[name.toLowerCase() as "fajr" | "dhuhr" | "asr" | "maghrib" | "isha"];
    return {
      name,
      time: time.toISOString(),
      display: time.toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit",
        timeZone: "Asia/Riyadh",
      }),
    };
  });
}
export function prayerInfo(city: City, now: Date) {
  const today = dateKey(now);
  const times = prayerDay(city, today);
  const next =
    times.find((p) => Date.parse(p.time) > now.getTime()) ||
    prayerDay(city, shiftDate(today, 1))[0];
  const mins = Math.max(
    0,
    Math.ceil((Date.parse(next.time) - now.getTime()) / 60000),
  );
  return {
    times,
    next,
    countdown:
      mins >= 60 ? `${Math.floor(mins / 60)}h ${mins % 60}m` : `${mins}m`,
  };
}
export function qiblaBearing(city: City) {
  return Math.round(
    Qibla(
      city === "Makkah" ? new Coordinates(21.4245, 39.8248) : locations[city],
    ),
  );
}
