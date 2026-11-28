"use client";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CalendarDays,
  Check,
  ChevronRight,
  Clock3,
  Compass,
  ListChecks,
  MapPin,
  MoonStar,
  Plus,
  Route,
  Sun,
  SunDim,
  Sunrise,
  Sunset,
  TrainFront,
  UsersRound,
} from "lucide-react";
import { useCompanion } from "./context";
import { IconTile, Kaaba, Mosque, ProgressBar } from "./ui";
import {
  dateKey,
  prettyDate,
  prettyTime,
  relativeDate,
  tripDays,
} from "@/lib/model";
import { prayerInfo } from "@/lib/prayers";
export const prayerIcons = [Sunrise, Sun, SunDim, Sunset, MoonStar];
export function JourneyBanner() {
  const { state: s, now, go } = useCompanion();
  const { day, total, status } = tripDays(s, dateKey(now));
  return (
    <section className="journey-banner" aria-label="Your Umrah journey">
      <div className="journey-photo" />
      <div className="hero-wash" />
      <div className="hero-geometry" />
      <div className="hero-content">
        <div className="hero-kicker">
          <span className="little-line" /> YOUR UMRAH JOURNEY
        </div>
        <h2>
          {s.journey.arrival}
          <ArrowRight />
          {s.journey.departure}
        </h2>
        <div className="hero-details">
          <span>
            <CalendarDays />
            {prettyDate(s.journey.start)} –{" "}
            {prettyDate(s.journey.end, {
              day: "numeric",
              month: "short",
              year: "numeric",
            })}
          </span>
          <i />
          <span>
            <UsersRound />
            {s.profile.group} trip
          </span>
        </div>
        <button className="hero-button" onClick={() => go("journey")}>
          View journey <ArrowRight size={14} />
        </button>
      </div>
      <div className="hero-status">
        <i />
        {status === "Journey in progress" ? `Day ${day} of ${total}` : status}
      </div>
      <span className="photo-caption">
        <MapPin size={11} /> Al-Masjid an-Nabawi, Madinah
      </span>
    </section>
  );
}
export function PrayerList({
  compact = false,
  day,
  city,
  nextTime,
}: {
  compact?: boolean;
  day: ReturnType<typeof prayerInfo>["times"];
  city: string;
  nextTime?: string;
}) {
  return (
    <div
      className={`prayer-list ${compact ? "compact" : ""}`}
      aria-label={`Prayer times in ${city}`}
    >
      {day.map((p, i) => {
        const Icon = prayerIcons[i];
        const overnight =
          nextTime &&
          nextTime > day[4].time &&
          Date.parse(nextTime) - Date.parse(day[4].time) < 18 * 3600000;
        const current = Boolean(overnight && i === 4);
        const active = p.time === nextTime || current;
        return (
          <div
            key={p.name}
            className={`prayer-row ${active ? "next-prayer" : ""}`}
          >
            <Icon className="prayer-icon" size={18} />
            <span className="prayer-name">{p.name}</span>
            {active && (
              <span className="next-tag">
                {current ? "Current prayer" : "Up next"}
              </span>
            )}
            <strong>{p.display}</strong>
          </div>
        );
      })}
    </div>
  );
}
function TodayTimeline() {
  const { state, now, update, go, open } = useCompanion();
  const list = state.activities
    .filter((a) => a.date === dateKey(now))
    .sort((a, b) => a.time.localeCompare(b.time));
  const first = list.find(
    (a) => !a.done && Date.parse(`${a.date}T${a.time}:00+03:00`) >= +now,
  )?.id;
  return (
    <section className="panel timeline-panel">
      <div className="panel-header">
        <h2>
          <CalendarDays size={19} />
          Today’s plan
        </h2>
        <button className="text-button" onClick={() => go("plan")}>
          View plan <ArrowRight size={13} />
        </button>
      </div>
      <div className="timeline-list">
        {list.slice(0, 4).map((a) => (
          <button
            key={a.id}
            className={`timeline-item ${a.done ? "done" : ""} ${first === a.id ? "upcoming" : ""}`}
            onClick={() =>
              update((s) => ({
                ...s,
                activities: s.activities.map((i) =>
                  i.id === a.id ? { ...i, done: !i.done } : i,
                ),
              }))
            }
            aria-label={`${a.done ? "Mark incomplete" : "Complete"}: ${a.title}`}
          >
            <span className="timeline-dot">
              {a.done && <Check size={10} strokeWidth={3} />}
            </span>
            <div className="tl-content">
              <span className="tl-time">{prettyTime(a.time)}</span>
              <strong>
                {a.title}
                {first === a.id && <em>Up next</em>}
              </strong>
            </div>
            {a.id === "raudhah" && <Mosque size={19} />}
          </button>
        ))}
        {!list.length && (
          <div className="empty-small">
            A little space in your day. Add an activity below.
          </div>
        )}
      </div>
      <button className="panel-bottom action" onClick={() => open("activity")}>
        <Plus size={14} />
        Add an activity
      </button>
    </section>
  );
}
export default function Dashboard() {
  const { state: s, now, go, open } = useCompanion();
  const today = dateKey(now);
  const p = prayerInfo(s.profile.city, now);
  const done = s.guide.preparation.filter(Boolean).length;
  const hijri = new Intl.DateTimeFormat("en-GB-u-ca-islamic-umalqura", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Riyadh",
  }).format(now);
  const NextIcon =
    prayerIcons[p.times.findIndex((x) => x.name === p.next.name)] || Sun;
  return (
    <div className="dashboard">
      <div className="welcome">
        <div>
          <div className="welcome-kicker">
            <span /> PILGRIM WORKSPACE
          </div>
          <h1>
            Assalamualaikum, {s.profile.name.split(" ")[0]}
            <span className="greeting-dot">.</span>
          </h1>
          <p>Here’s your sacred journey at a glance.</p>
        </div>
        <div className="date-display">
          <CalendarDays size={17} />
          <div>
            <strong>
              {prettyDate(today, {
                weekday: "short",
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </strong>
            <span>{hijri}</span>
          </div>
        </div>
      </div>
      <JourneyBanner />
      <div className="stats-grid">
        <button className="stat-card" onClick={() => go("prayer")}>
          <div className="stat-top">
            <IconTile icon={NextIcon} tone="gold" />
            <span>Next prayer</span>
            <ArrowUpRight size={14} />
          </div>
          <div className="stat-value">
            {p.next.name}
            <span className="stat-time">{p.next.display}</span>
          </div>
          <div className="stat-meta">
            <Clock3 size={12} />
            In {p.countdown}
          </div>
        </button>
        <button className="stat-card" onClick={() => go("raudhah")}>
          <div className="stat-top">
            <IconTile icon={Mosque} tone="sage" />
            <span>Raudhah permit</span>
            <ArrowUpRight size={14} />
          </div>
          <div className="stat-value">
            <span
              className={`status-dot ${s.permit.status === "Confirmed" ? "" : "pending"}`}
            />
            {s.permit.status}
          </div>
          <div className="stat-meta">
            <CalendarDays size={12} />
            {relativeDate(s.permit.date, today)} <b>·</b>{" "}
            {prettyTime(s.permit.time)}
          </div>
        </button>
        <button className="stat-card" onClick={() => open("train")}>
          <div className="stat-top">
            <IconTile icon={TrainFront} tone="blue" />
            <span>Next transport</span>
            <ArrowUpRight size={14} />
          </div>
          <div className="stat-value">HHR Train</div>
          <div className="stat-meta">
            <Clock3 size={12} />
            {relativeDate(s.train.date, today)} <b>·</b>{" "}
            {prettyTime(s.train.time)}
          </div>
        </button>
        <button className="stat-card" onClick={() => go("guide")}>
          <div className="stat-top">
            <IconTile icon={ListChecks} tone="lilac" />
            <span>Umrah checklist</span>
            <ArrowUpRight size={14} />
          </div>
          <div className="stat-value">
            {done}
            <small>/ 4</small>
            <span className="prep-label">preparations</span>
          </div>
          <ProgressBar value={done * 25} tone="lilac" />
        </button>
      </div>
      <div className="dashboard-panels">
        <section className="panel prayers-panel">
          <div className="panel-header">
            <h2>
              <Sun size={20} />
              Prayer times
            </h2>
            <span className="location-label">
              <MapPin size={12} />
              {s.profile.city}
            </span>
          </div>
          <PrayerList
            compact
            day={p.times}
            city={s.profile.city}
            nextTime={p.next.time}
          />
          <button className="panel-bottom action" onClick={() => go("prayer")}>
            Prayer & Quran hub <ArrowRight size={13} />
          </button>
        </section>
        <TodayTimeline />
      </div>
      <section className="quick-section">
        <div className="section-title">
          <h2>Quick access</h2>
          <span>Your everyday essentials</span>
        </div>
        <div className="quick-grid">
          {[
            {
              label: "Umrah guide",
              sub: "Step-by-step rituals",
              icon: Kaaba,
              tone: "sand",
              fn: () => go("guide"),
            },
            {
              label: "Read Quran",
              sub: "Continue your reading",
              icon: BookOpen,
              tone: "sage",
              fn: () => go("prayer", "quran"),
            },
            {
              label: "Qibla direction",
              sub: "Find your direction",
              icon: Compass,
              tone: "lilac",
              fn: () => go("prayer", "qibla"),
            },
            {
              label: "Find a ride",
              sub: "Explore transport",
              icon: Route,
              tone: "blue",
              fn: () => go("mobility"),
            },
          ].map((a) => (
            <button className="quick-card" onClick={a.fn} key={a.label}>
              <IconTile icon={a.icon} tone={a.tone} size={21} />
              <span>
                <strong>{a.label}</strong>
                <small>{a.sub}</small>
              </span>
              <ChevronRight size={14} />
            </button>
          ))}
        </div>
      </section>
      <div className="dashboard-foot">
        <span>
          <span className="green-dot" />
          Your companion, wherever you go
        </span>
        <span>All times in Saudi Arabia (GMT+3)</span>
      </div>
    </div>
  );
}
