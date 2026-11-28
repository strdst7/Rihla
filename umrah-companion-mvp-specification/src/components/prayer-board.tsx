"use client";

import { useEffect, useRef, useState } from "react";
import { saveQuran, saveTasbih } from "@/lib/actions";
import { surahs } from "@/lib/content";
import { prayerName, tx, type Lang } from "@/lib/i18n";
import { formatTime } from "@/lib/time";
import { Countdown } from "./widgets";

type Tasbih = {
  id: string;
  arabic: string;
  label: string;
  labelMs: string;
  count: number;
  target: number;
};

const keys = ["fajr", "dhuhr", "asr", "maghrib", "isha"] as const;

export function PrayerBoard({
  lang,
  city,
  prayers,
  nextKey,
  nextAt,
  qibla,
  qiblaPlace,
  quran,
  tasbih,
}: {
  lang: Lang;
  city: string;
  prayers: Record<string, string>;
  nextKey: string;
  nextAt: string;
  qibla: number | null;
  qiblaPlace: string;
  quran: { pagesRead: number; targetPages: number };
  tasbih: Tasbih[];
}) {
  const [phraseId, setPhraseId] = useState(tasbih[0]?.id ?? "subhanallah");
  const [counts, setCounts] = useState<Record<string, number>>(Object.fromEntries(tasbih.map((item) => [item.id, item.count])));
  const [pages, setPages] = useState(quran.pagesRead);
  const [target, setTarget] = useState(quran.targetPages);
  const [surahId, setSurahId] = useState(1);
  const [heading, setHeading] = useState<number | null>(null);
  const [compassNote, setCompassNote] = useState("");
  const dirtyTasbih = useRef(false);
  const dirtyQuran = useRef(false);
  const phrase = tasbih.find((item) => item.id === phraseId) ?? tasbih[0];
  const count = counts[phraseId] ?? 0;
  const surah = surahs.find((item) => item.id === surahId) ?? surahs[0];

  useEffect(() => {
    if (!dirtyTasbih.current) return;
    const timer = window.setTimeout(() => {
      void saveTasbih(phraseId, counts[phraseId] ?? 0);
    }, 450);
    return () => window.clearTimeout(timer);
  }, [counts, phraseId]);

  useEffect(() => {
    if (!dirtyQuran.current) return;
    const timer = window.setTimeout(() => {
      void saveQuran(pages, target);
    }, 500);
    return () => window.clearTimeout(timer);
  }, [pages, target]);

  async function enableCompass() {
    const orientation = DeviceOrientationEvent as unknown as { requestPermission?: () => Promise<string> };
    try {
      if (orientation.requestPermission) {
        const result = await orientation.requestPermission();
        if (result !== "granted") {
          setCompassNote(tx(lang, "Compass permission was not granted.", "Kebenaran kompas tidak diberi."));
          return;
        }
      }
      window.addEventListener("deviceorientation", (event) => {
        const webkit = (event as DeviceOrientationEvent & { webkitCompassHeading?: number }).webkitCompassHeading;
        if (typeof webkit === "number") setHeading(webkit);
        else if (event.alpha != null) setHeading((360 - event.alpha + 360) % 360);
      });
      setCompassNote(tx(lang, "Hold the phone flat.", "Pegang telefon rata."));
    } catch {
      setCompassNote(tx(lang, "This browser did not share a heading. The bearing is still below.", "Pelayar ini tidak berkongsi arah. Bearing masih di bawah."));
    }
  }

  const rotation = qibla == null ? 0 : heading == null ? qibla : heading - qibla;

  return (
    <div className="stack">
      <section className="panel-dark panel">
        <p className="kicker">{city}</p>
        <h1 className="display m-0 mt-1 text-4xl font-medium">{tx(lang, "Prayer, then the page.", "Solat, kemudian muka surat.")}</h1>
        <div className="mt-4">
          <Countdown at={nextAt} lang={lang} label={`${prayerName(nextKey, lang)} · ${formatTime(nextAt, lang)} ·`} />
        </div>
        <div className="prayer-strip mt-4">
          {keys.map((key) => (
            <div key={key} className={`prayer-pill ${key === nextKey ? "next" : ""}`}>
              <strong>{prayerName(key, lang)}</strong>
              <em>{formatTime(prayers[key], lang)}</em>
            </div>
          ))}
        </div>
        <p className="soft mt-3 text-sm">
          {tx(
            lang,
            `Sunrise ${formatTime(prayers.sunrise, lang)}. Asr above is the earlier Shafi'i time. The later congregation time is about ${formatTime(prayers.asrLater, lang)}. Calculated with Umm al-Qura — confirm the screens inside the mosque.`,
            `Syuruk ${formatTime(prayers.sunrise, lang)}. Asar di atas ialah waktu Syafie yang lebih awal. Waktu jemaah yang lewat kira-kira ${formatTime(prayers.asrLater, lang)}. Dikira dengan Umm al-Qura — sahkan skrin di dalam masjid.`,
          )}
        </p>
      </section>

      <section className="grid-2">
        <article className="panel stack">
          <p className="kicker">{tx(lang, "Qibla", "Kiblat")}</p>
          <div className="compass" aria-hidden="true">
            <i style={{ transform: `translateX(-50%) rotate(${rotation}deg)` }} />
          </div>
          <p className="m-0 text-center">
            {qibla == null
              ? tx(lang, "You are at the Haram. Face the Kaaba, not a compass.", "Anda di Haram. Hadap Kaabah, bukan kompas.")
              : tx(lang, `${Math.round(qibla)}° from north, from ${qiblaPlace}.`, `${Math.round(qibla)}° dari utara, dari ${qiblaPlace}.`)}
          </p>
          <button className="btn btn-ghost" type="button" onClick={enableCompass}>
            {tx(lang, "Use the phone compass", "Guna kompas telefon")}
          </button>
          {compassNote ? <p className="muted m-0 text-sm">{compassNote}</p> : null}
        </article>

        <article className="panel stack">
          <p className="kicker">{tx(lang, "Today's pages", "Muka surat hari ini")}</p>
          <div className="flex items-end justify-between">
            <b className="display text-5xl font-medium">
              {pages}
              <span className="text-2xl text-muted">/{target}</span>
            </b>
            <span className="muted text-sm">{tx(lang, "20 pages is about a juz.", "20 muka surat kira-kira satu juzuk.")}</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-sand-deep">
            <div className="h-full bg-emerald" style={{ width: `${Math.min(100, (pages / target) * 100)}%` }} />
          </div>
          <div className="flex gap-2">
            <button
              className="btn btn-ghost"
              type="button"
              onClick={() => {
                dirtyQuran.current = true;
                setPages((value) => Math.max(0, value - 1));
              }}
            >
              −
            </button>
            <button
              className="btn btn-primary"
              type="button"
              onClick={() => {
                dirtyQuran.current = true;
                setPages((value) => value + 1);
              }}
            >
              {tx(lang, "Add a page", "Tambah muka")}
            </button>
            <button
              className="btn btn-ghost"
              type="button"
              onClick={() => {
                dirtyQuran.current = true;
                setTarget((value) => (value >= 20 ? 8 : value + 4));
              }}
            >
              {tx(lang, "Goal", "Sasaran")} {target}
            </button>
          </div>
          <p className="muted m-0 text-sm">{tx(lang, "Saved on this journey, quietly.", "Disimpan pada perjalanan ini, dengan senyap.")}</p>
        </article>
      </section>

      <section className="panel stack items-center text-center">
        <p className="kicker">{tx(lang, "Silent tasbih", "Tasbih senyap")}</p>
        <div className="chip-row justify-center">
          {tasbih.map((item) => (
            <button key={item.id} className={`chip ${item.id === phraseId ? "on" : "quiet"}`} type="button" onClick={() => setPhraseId(item.id)}>
              {lang === "ms" ? item.labelMs : item.label}
            </button>
          ))}
        </div>
        <button
          className="tasbih-btn"
          type="button"
          onClick={() => {
            dirtyTasbih.current = true;
            setCounts((current) => ({ ...current, [phraseId]: (current[phraseId] ?? 0) + 1 }));
          }}
          aria-label={tx(lang, "Count", "Kira")}
        >
          <span className="arabic block text-2xl">{phrase?.arabic}</span>
          <span className="display mt-2 block text-5xl">{count}</span>
          <span className="block text-sm text-[#f6f1e7]/70">/ {phrase?.target}</span>
        </button>
        <button
          className="btn btn-ghost btn-sm"
          type="button"
          onClick={() => {
            dirtyTasbih.current = true;
            setCounts((current) => ({ ...current, [phraseId]: 0 }));
          }}
        >
          {tx(lang, "Reset this phrase", "Set semula zikir ini")}
        </button>
        <p className="muted m-0 text-sm">{tx(lang, "No sound. Safe to use inside the mosque.", "Tiada bunyi. Selamat digunakan di dalam masjid.")}</p>
      </section>

      <section className="panel stack">
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="kicker">{tx(lang, "On this phone", "Dalam telefon ini")}</p>
            <h2 className="display m-0 text-3xl font-medium">{surah.name}</h2>
          </div>
          <span className="arabic text-3xl">{surah.arabicName}</span>
        </div>
        <div className="chip-row">
          {surahs.map((item) => (
            <button key={item.id} className={`chip ${item.id === surah.id ? "on" : "quiet"}`} type="button" onClick={() => setSurahId(item.id)}>
              {item.name}
            </button>
          ))}
        </div>
        <div className="stack">
          {surah.verses.map((verse) => (
            <p key={verse} className="arabic m-0 text-right text-2xl leading-loose">
              {verse}
            </p>
          ))}
        </div>
        <p className="m-0 leading-relaxed">{lang === "ms" ? surah.meaningMs : surah.meaning}</p>
        <p className="muted m-0 text-sm">
          {tx(
            lang,
            "Short surahs are saved here so a weak signal in the basement of the mosque does not empty your prayer. For a full mushaf, open a Quran app you already trust.",
            "Surah pendek disimpan di sini supaya isyarat lemah di tingkat bawah masjid tidak mengosongkan solat anda. Untuk mushaf penuh, buka aplikasi Quran yang anda sudah percayai.",
          )}
        </p>
      </section>
    </div>
  );
}
