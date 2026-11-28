"use client";
import { useEffect, useState } from "react";
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  CircleDot,
  Compass,
  LocateFixed,
  MapPin,
  MoonStar,
  Plus,
  RotateCcw,
  Sun,
} from "lucide-react";
import { Coordinates, Qibla } from "adhan";
import { useCompanion } from "./context";
import { IconTile, PageHeading, ProgressBar } from "./ui";
import { PrayerList } from "./Dashboard";
import { dateKey, prettyDate, shiftDate } from "@/lib/model";
import { prayerDay, prayerInfo, qiblaBearing } from "@/lib/prayers";
type Chapter = {
  id: number;
  name: string;
  arabic: string;
  meaning: string;
  count: number;
};
type Verse = { id: number; ar: string; en: string; ms: string };
function ReadingGoal() {
  const { state, now, update, toast } = useCompanion();
  const d = state.devotion;
  const today = dateKey(now);
  const pages = d.day === today ? d.pages : 0;
  const [editing, setEditing] = useState(false);
  return (
    <section className="panel padded goal-card">
      <IconTile icon={BookOpen} tone="sage" size={22} />
      <div className="eyebrow">DAILY INTENTION</div>
      <h2>Your reading goal</h2>
      <p className="muted">Make a little time for the Quran today.</p>
      <div className="goal-number">
        {pages}
        <small> / {d.goal} pages</small>
      </div>
      <ProgressBar value={(pages / d.goal) * 100} tone="sage" />
      <div className="button-row">
        <button
          className="btn primary"
          onClick={() => {
            update((s) => ({
              ...s,
              devotion: {
                ...s.devotion,
                pages: Math.min(604, pages + 1),
                day: today,
              },
            }));
            toast("Reading progress saved");
          }}
        >
          <Plus size={15} />
          Log a page
        </button>
        <button className="text-button" onClick={() => setEditing((v) => !v)}>
          Edit goal
        </button>
      </div>
      {editing && (
        <form
          className="inline-form"
          onSubmit={(e) => {
            e.preventDefault();
            const n = Number(new FormData(e.currentTarget).get("goal"));
            update((s) => ({ ...s, devotion: { ...s.devotion, goal: n } }));
            setEditing(false);
            toast("Daily goal updated");
          }}
        >
          <label>
            Pages per day
            <input
              name="goal"
              type="number"
              min="1"
              max="100"
              defaultValue={d.goal}
              required
            />
          </label>
          <button className="btn secondary">Save</button>
        </form>
      )}
    </section>
  );
}
function QuranReader() {
  const { state, update } = useCompanion();
  const id = state.devotion.surah;
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [verses, setVerses] = useState<Verse[]>([]);
  const [lang, setLang] = useState<"en" | "ms">("en");
  const [page, setPage] = useState(0);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const c = new AbortController();
    setError(false);
    setVerses([]);
    setPage(0);
    Promise.all([
      fetch("/quran/chapters.json", { signal: c.signal }).then((r) => {
        if (!r.ok) throw Error();
        return r.json();
      }),
      fetch(`/quran/${id}.json`, { signal: c.signal }).then((r) => {
        if (!r.ok) throw Error();
        return r.json();
      }),
    ])
      .then(([cs, vs]) => {
        setChapters(cs);
        setVerses(vs);
      })
      .catch(() => {
        if (!c.signal.aborted) setError(true);
      });
    return () => c.abort();
  }, [id, attempt]);
  const chapter = chapters.find((c) => c.id === id);
  return (
    <div className="module-columns reader-columns">
      <section className="panel reader-panel">
        <div className="reader-toolbar">
          <label>
            Surah
            <select
              value={id}
              onChange={(e) =>
                update((s) => ({
                  ...s,
                  devotion: { ...s.devotion, surah: Number(e.target.value) },
                }))
              }
            >
              {chapters.map((c) => (
                <option value={c.id} key={c.id}>
                  {c.id}. {c.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Translation
            <select
              value={lang}
              onChange={(e) => setLang(e.target.value as "en" | "ms")}
            >
              <option value="en">English</option>
              <option value="ms">Bahasa Melayu</option>
            </select>
          </label>
        </div>
        <div className="surah-title">
          <span className="eyebrow">
            SURAH {id} · {chapter?.count || "…"} VERSES
          </span>
          <h2>{chapter?.name || "Quran reader"}</h2>
          <p>{chapter?.meaning}</p>
        </div>
        {error ? (
          <div className="empty-small">
            This chapter is not available offline yet.{" "}
            <button
              className="text-button"
              onClick={() => setAttempt((v) => v + 1)}
            >
              Try again
            </button>
          </div>
        ) : !verses.length ? (
          <div className="empty-small" role="status">
            Opening your chapter…
          </div>
        ) : (
          <>
            <div className="verses">
              {verses.slice(page * 7, (page + 1) * 7).map((v) => (
                <article className="verse" key={v.id}>
                  <span className="verse-num">
                    {id}:{v.id}
                  </span>
                  <p className="arabic" lang="ar" dir="rtl">
                    {v.ar}
                  </p>
                  <p>{v[lang]}</p>
                </article>
              ))}
            </div>
            <div className="reader-pages">
              <button
                className="icon-button"
                aria-label="Previous verses"
                disabled={page === 0}
                onClick={() => setPage((p) => p - 1)}
              >
                <ChevronLeft size={18} />
              </button>
              <span>
                Verses {page * 7 + 1}–{Math.min((page + 1) * 7, verses.length)}{" "}
                of {verses.length}
              </span>
              <button
                className="icon-button"
                aria-label="Next verses"
                disabled={(page + 1) * 7 >= verses.length}
                onClick={() => setPage((p) => p + 1)}
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </>
        )}
        <p className="source-note">
          Uthmani text ·{" "}
          {lang === "en" ? "Sahih International" : "Abdullah Muhammad Basmeih"}{" "}
          translation · Al Quran Cloud
        </p>
      </section>
      <ReadingGoal />
    </div>
  );
}
function QiblaView() {
  const { state } = useCompanion();
  const [gps, setGps] = useState<number | null>(null);
  const [info, setInfo] = useState("");
  const bearing = gps ?? qiblaBearing(state.profile.city);
  return (
    <section className="panel qibla-card">
      <span className="eyebrow">DIRECTION OF PRAYER</span>
      <h2>Face the Kaaba</h2>
      <p className="muted">
        <MapPin size={14} />
        {gps === null
          ? `${state.profile.city} · city estimate`
          : "Your current location"}
      </p>
      <div className="compass-face">
        <b className="north">N</b>
        <b className="east">E</b>
        <b className="south">S</b>
        <b className="west">W</b>
        <div className="compass-inner" />
        <div
          className="needle-rotor"
          style={{ transform: `rotate(${bearing}deg)` }}
        >
          <i className="needle" />
        </div>
        <span className="compass-pin" />
      </div>
      <h3>{bearing}° from true north</h3>
      <p className="muted">
        Align N with true north. The gold pointer shows the Qibla.
      </p>
      <button
        className="btn primary"
        onClick={() => {
          if (!navigator.geolocation) {
            setInfo("Location is not supported. The city estimate is shown.");
            return;
          }
          setInfo("Finding your location…");
          navigator.geolocation.getCurrentPosition(
            (p) => {
              setGps(
                Math.round(
                  Qibla(new Coordinates(p.coords.latitude, p.coords.longitude)),
                ),
              );
              setInfo("Bearing calculated from your location.");
            },
            () =>
              setInfo(
                "Location unavailable. Allow location access or use the city estimate.",
              ),
            { timeout: 10000 },
          );
        }}
      >
        <LocateFixed size={16} />
        Use my location
      </button>
      {info && (
        <p className="small" role="status">
          {info}
        </p>
      )}
    </section>
  );
}
function TasbihView() {
  const { state, update, toast } = useCompanion();
  const n = state.devotion.tasbih;
  const [reset, setReset] = useState(false);
  const phrase = ["SubhanAllah", "Alhamdulillah", "Allahu Akbar"][
    Math.floor(n / 33) % 3
  ];
  return (
    <section className="panel tasbih-card">
      <span className="eyebrow">A MOMENT OF REMEMBRANCE</span>
      <h2>Tasbih counter</h2>
      <p className="muted">Tap the counter with each remembrance.</p>
      <button
        className="tasbih-counter"
        aria-label="Count one remembrance"
        onClick={() =>
          update((s) => ({
            ...s,
            devotion: {
              ...s.devotion,
              tasbih: Math.min(999999, s.devotion.tasbih + 1),
            },
          }))
        }
      >
        <span>{phrase}</span>
        <strong>{n}</strong>
        <small>TAP TO COUNT</small>
      </button>
      <h3>{n % 33} of 33 in this set</h3>
      <div className="bead-line">
        {Array.from({ length: 33 }, (_, i) => (
          <i key={i} className={i < n % 33 ? "filled" : ""} />
        ))}
      </div>
      <p className="muted">
        {Math.floor(n / 33)} sets completed · Progress saved
      </p>
      {reset ? (
        <div className="button-row centered">
          <span>Reset to zero?</span>
          <button className="btn secondary" onClick={() => setReset(false)}>
            Cancel
          </button>
          <button
            className="btn primary"
            onClick={() => {
              update((s) => ({ ...s, devotion: { ...s.devotion, tasbih: 0 } }));
              setReset(false);
              toast("Counter reset");
            }}
          >
            Reset
          </button>
        </div>
      ) : (
        <button
          className="text-button"
          disabled={!n}
          onClick={() => setReset(true)}
        >
          <RotateCcw size={14} />
          Reset counter
        </button>
      )}
    </section>
  );
}
export default function PrayerHub() {
  const { state, now, tab, go } = useCompanion();
  const today = dateKey(now);
  const [date, setDate] = useState(today);
  const current = ["quran", "qibla", "tasbih"].includes(tab) ? tab : "times";
  const p = prayerInfo(state.profile.city, now);
  return (
    <>
      <PageHeading
        eyebrow="WORSHIP COMPANION"
        title="Prayer & Quran"
        subtitle="Make space for prayer, reflection, and remembrance."
      />
      <div className="tabs" aria-label="Worship tools">
        {[
          { id: "times", title: "Prayer times", icon: Sun },
          { id: "quran", title: "Quran reader", icon: BookOpen },
          { id: "qibla", title: "Qibla", icon: Compass },
          { id: "tasbih", title: "Tasbih", icon: CircleDot },
        ].map((t) => (
          <button
            key={t.id}
            className={current === t.id ? "selected" : ""}
            onClick={() => go("prayer", t.id)}
          >
            <t.icon size={16} />
            {t.title}
          </button>
        ))}
      </div>
      {current === "quran" ? (
        <QuranReader />
      ) : current === "qibla" ? (
        <QiblaView />
      ) : current === "tasbih" ? (
        <TasbihView />
      ) : (
        <>
          <div className="next-prayer-banner">
            <IconTile icon={MoonStar} tone="gold" size={26} />
            <div>
              <span className="eyebrow">
                NEXT PRAYER IN {state.profile.city.toUpperCase()}
              </span>
              <h2>
                {p.next.name} <span>at {p.next.display}</span>
              </h2>
            </div>
            <span className="countdown-chip">In {p.countdown}</span>
          </div>
          <div className="module-columns">
            <section className="panel">
              <div className="panel-header">
                <h2>Prayer timetable</h2>
                <span className="location-label">
                  <MapPin size={12} />
                  {state.profile.city}
                </span>
              </div>
              <div className="date-nav">
                <button
                  className="icon-button"
                  aria-label="Previous day"
                  onClick={() => setDate((d) => shiftDate(d, -1))}
                >
                  <ChevronLeft size={17} />
                </button>
                <b>
                  {prettyDate(date, {
                    day: "numeric",
                    month: "long",
                    weekday: "short",
                  })}
                </b>
                <button
                  className="icon-button"
                  aria-label="Next day"
                  onClick={() => setDate((d) => shiftDate(d, 1))}
                >
                  <ChevronRight size={17} />
                </button>
              </div>
              <PrayerList
                day={prayerDay(state.profile.city, date)}
                city={state.profile.city}
                nextTime={p.next.time}
              />
              <p className="source-note">
                Umm al-Qura calculation · Saudi local time (GMT+3). Confirm
                congregation times with your mosque.
              </p>
            </section>
            <ReadingGoal />
          </div>
        </>
      )}
    </>
  );
}
