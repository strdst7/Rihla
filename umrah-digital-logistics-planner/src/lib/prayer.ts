/**
 * Small, dependency-free solar calculation for prayer times + Qibla bearing.
 * Convention: Umm al-Qura (Fajr 18.5°, Isha = Maghrib + 90 min), which is what
 * is used in Makkah and Madinah. Times are always shown for Asia/Riyadh (UTC+3).
 *
 * These are planning estimates. Always confirm the live times in ikhlas.com,
 * which follows the official local schedule.
 */

const DEG = Math.PI / 180;
const RIYADH_TZ = 3;

const sin = (deg: number) => Math.sin(deg * DEG);
const cos = (deg: number) => Math.cos(deg * DEG);
const tan = (deg: number) => Math.tan(deg * DEG);
const arcsin = (x: number) => Math.asin(x) / DEG;
const arccos = (x: number) => Math.acos(x) / DEG;
const arctan2 = (y: number, x: number) => Math.atan2(y, x) / DEG;

const fixAngle = (a: number) => ((a % 360) + 360) % 360;
const fixHour = (h: number) => ((h % 24) + 24) % 24;

function julianDate(year: number, month: number, day: number): number {
  let y = year;
  let m = month;
  if (m <= 2) {
    y -= 1;
    m += 12;
  }
  const a = Math.floor(y / 100);
  const b = 2 - a + Math.floor(a / 4);
  return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + day + b - 1524.5;
}

function sunPosition(jd: number) {
  const d = jd - 2451545.0;
  const g = fixAngle(357.529 + 0.98560028 * d);
  const q = fixAngle(280.459 + 0.98564736 * d);
  const l = fixAngle(q + 1.915 * sin(g) + 0.02 * sin(2 * g));
  const e = 23.439 - 0.00000036 * d;
  const ra = arctan2(cos(e) * sin(l), cos(l)) / 15;
  return {
    declination: arcsin(sin(e) * sin(l)),
    equation: q / 15 - fixHour(ra),
  };
}

function toClock(hours: number): string {
  const total = Math.round(fixHour(hours) * 60);
  const h = Math.floor(total / 60) % 24;
  const m = total % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

export type PrayerTimes = {
  fajr: string;
  sunrise: string;
  dhuhr: string;
  asr: string;
  maghrib: string;
  isha: string;
};

export type PrayerName = keyof PrayerTimes;

export const PRAYER_ORDER: PrayerName[] = [
  "fajr",
  "sunrise",
  "dhuhr",
  "asr",
  "maghrib",
  "isha",
];

export const PRAYER_LABELS: Record<PrayerName, string> = {
  fajr: "Fajr",
  sunrise: "Syuruk",
  dhuhr: "Dhuhr",
  asr: "Asr",
  maghrib: "Maghrib",
  isha: "Isha",
};

export function prayerTimes(isoDate: string, lat: number, lng: number): PrayerTimes {
  const [y, m, d] = isoDate.split("-").map(Number);
  const jd = julianDate(y, m, d) - lng / (15 * 24);
  const { declination, equation } = sunPosition(jd);
  const midDay = fixHour(12 - equation + RIYADH_TZ - lng / 15);

  const timeAtAltitude = (altitude: number, beforeNoon: boolean) => {
    const t = arccos((-sin(altitude) - sin(declination) * sin(lat)) / (cos(declination) * cos(lat))) / 15;
    return midDay + (beforeNoon ? -t : t);
  };

  const asrAltitude = Math.atan(1 / (1 + tan(Math.abs(lat - declination)))) / DEG;
  const maghrib = timeAtAltitude(0.833, false);
  const fajr = timeAtAltitude(18.5, true);

  return {
    fajr: toClock(fajr),
    sunrise: toClock(timeAtAltitude(0.833, true)),
    dhuhr: toClock(midDay + 1 / 60),
    asr: toClock(midDay + (arccos((sin(asrAltitude) - sin(declination) * sin(lat)) / (cos(declination) * cos(lat))) / 15)),
    maghrib: toClock(maghrib),
    isha: toClock(maghrib + 1.5),
  };
}

const KAABA = { lat: 21.4224779, lng: 39.8251832 };

/** Great-circle initial bearing from a point to the Kaaba, in degrees from true north. */
export function qiblaBearing(lat: number, lng: number): number {
  const dLng = KAABA.lng - lng;
  const y = sin(dLng) * cos(KAABA.lat);
  const x = cos(lat) * sin(KAABA.lat) - sin(lat) * cos(KAABA.lat) * cos(dLng);
  return fixAngle(arctan2(y, x));
}

/** Haversine distance in km. */
export function distanceKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const r = 6371;
  const dLat = (lat2 - lat1) * DEG;
  const dLng = (lng2 - lng1) * DEG;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1 * DEG) * Math.cos(lat2 * DEG) * Math.sin(dLng / 2) ** 2;
  return 2 * r * Math.asin(Math.sqrt(a));
}

export function compassLabel(bearing: number): string {
  const dirs = ["N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE", "S", "SSW", "SW", "WSW", "W", "WNW", "NW", "NNW"];
  return dirs[Math.round(bearing / 22.5) % 16];
}
