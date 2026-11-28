import { CalculationMethod, Coordinates, Madhab, PrayerTimes, Qibla } from "adhan";
import { addDays, riyadhCalendarDate, riyadhToday } from "./time";

export const MAKKAH = { lat: 21.422487, lng: 39.826206 };
export const MADINAH = { lat: 24.46721, lng: 39.611122 };

export type PrayerKey = "fajr" | "sunrise" | "dhuhr" | "asr" | "asrLater" | "maghrib" | "isha";

export type PrayerClock = {
  fajr: string;
  sunrise: string;
  dhuhr: string;
  asr: string;
  asrLater: string;
  maghrib: string;
  isha: string;
};

const salahOrder = ["fajr", "dhuhr", "asr", "maghrib", "isha"] as const;

export function prayerTimesFor(city: "makkah" | "madinah", ymd: string): PrayerClock {
  const coords = city === "makkah" ? MAKKAH : MADINAH;
  const date = riyadhCalendarDate(ymd);
  const parameters = CalculationMethod.UmmAlQura();
  parameters.madhab = Madhab.Shafi;
  const shafi = new PrayerTimes(new Coordinates(coords.lat, coords.lng), date, parameters);
  const laterParams = CalculationMethod.UmmAlQura();
  laterParams.madhab = Madhab.Hanafi;
  const later = new PrayerTimes(new Coordinates(coords.lat, coords.lng), date, laterParams);
  return {
    fajr: shafi.fajr.toISOString(),
    sunrise: shafi.sunrise.toISOString(),
    dhuhr: shafi.dhuhr.toISOString(),
    asr: shafi.asr.toISOString(),
    asrLater: later.asr.toISOString(),
    maghrib: shafi.maghrib.toISOString(),
    isha: shafi.isha.toISOString(),
  };
}

export function nextPrayer(city: "makkah" | "madinah", now = new Date()) {
  const today = riyadhToday(now);
  const clock = prayerTimesFor(city, today);
  for (const key of salahOrder) {
    if (new Date(clock[key]).getTime() > now.getTime()) {
      return { key, at: clock[key], tomorrow: false };
    }
  }
  const tomorrow = prayerTimesFor(city, addDays(today, 1));
  return { key: "fajr" as const, at: tomorrow.fajr, tomorrow: true };
}

export function qiblaBearing(lat: number, lng: number): number {
  const distance = haversineKm(lat, lng, MAKKAH.lat, MAKKAH.lng);
  if (distance < 0.35) return Number.NaN;
  return Qibla(new Coordinates(lat, lng));
}

export function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const toRad = (value: number) => (value * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}
