export type Lang = "en" | "ms";

export function tx(lang: Lang, en: string, ms: string): string {
  return lang === "ms" ? ms : en;
}

export const nav = {
  home: { en: "Home", ms: "Utama" },
  journey: { en: "Journey", ms: "Perjalanan" },
  guide: { en: "Umrah", ms: "Umrah" },
  prayer: { en: "Prayer", ms: "Solat" },
  more: { en: "More", ms: "Lagi" },
  raudhah: { en: "Raudhah", ms: "Raudhah" },
  transport: { en: "Move", ms: "Bergerak" },
  hhr: { en: "HHR", ms: "HHR" },
  plan: { en: "Today", ms: "Hari ini" },
  profile: { en: "Profile", ms: "Profil" },
} as const;

export const prayerLabels: Record<string, { en: string; ms: string }> = {
  fajr: { en: "Fajr", ms: "Subuh" },
  sunrise: { en: "Sunrise", ms: "Syuruk" },
  dhuhr: { en: "Dhuhr", ms: "Zohor" },
  asr: { en: "Asr", ms: "Asar" },
  asrLater: { en: "Asr, later", ms: "Asar, lewat" },
  maghrib: { en: "Maghrib", ms: "Maghrib" },
  isha: { en: "Isha", ms: "Isyak" },
};

export function prayerName(key: string, lang: Lang): string {
  return prayerLabels[key]?.[lang] ?? key;
}

export const cityName = {
  makkah: { en: "Makkah", ms: "Makkah" },
  madinah: { en: "Madinah", ms: "Madinah" },
  jeddah: { en: "Jeddah", ms: "Jeddah" },
  transit: { en: "Between cities", ms: "Antara bandar" },
} as const;

export function cityLabel(city: string, lang: Lang): string {
  if (city === "makkah" || city === "madinah" || city === "jeddah" || city === "transit") {
    return cityName[city][lang];
  }
  return city;
}
