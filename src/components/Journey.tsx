"use client";
import { useState } from "react";
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Hotel,
  MapPin,
  Pencil,
  PlaneLanding,
  Plus,
  Route,
  TrainFront,
  Trash2,
  UsersRound,
} from "lucide-react";
import { useCompanion } from "./context";
import { IconTile, Kaaba, Mosque, PageHeading, ProgressBar } from "./ui";
import {
  dateKey,
  prettyDate,
  prettyTime,
  shiftDate,
  tripDays,
} from "@/lib/model";
export function Journey() {
  const { state: s, now, open, go } = useCompanion();
  const today = dateKey(now);
  const { day, total, status } = tripDays(s, today);
  const trainDay = Math.round(
    (Date.parse(s.train.date) - Date.parse(s.journey.start)) / 86400000,
  );
  const transfer =
    s.train.from === s.journey.arrival &&
    s.train.to === s.journey.departure &&
    trainDay >= 0 &&
    trainDay < total
      ? trainDay
      : Math.min(total - 1, Math.max(1, Math.floor(total * 0.35)));
  const visitsMakkah =
    s.journey.arrival === "Makkah" || s.journey.departure === "Makkah";
  const stops = [
    {
      d: 0,
      title: `Arrive in ${s.journey.arrival}`,
      text: `Hotel check-in · ${s.journey.hotel}`,
      icon: PlaneLanding,
      tone: "blue",
    },
    {
      d: Math.min(1, total - 1),
      title:
        s.journey.arrival === "Madinah"
          ? "Visit Al-Masjid an-Nabawi"
          : "Prepare for Umrah",
      text: "Settle in and make time for worship",
      icon: Mosque,
      tone: "sage",
    },
    ...(s.journey.arrival !== s.journey.departure
      ? [
          {
            d: transfer,
            title: `Travel to ${s.journey.departure}`,
            text: "Haramain high-speed railway · confirm your booking",
            icon: TrainFront,
            tone: "blue",
          },
        ]
      : []),
    {
      d: Math.min(total - 1, s.journey.arrival === "Makkah" ? 1 : transfer + 1),
      title: visitsMakkah ? "Perform Umrah" : "Worship and reflection",
      text: visitsMakkah
        ? "Ihram, Tawaf, Sa’i, and Tahallul"
        : "Make time for prayer at Al-Masjid an-Nabawi",
      icon: Kaaba,
      tone: "gold",
    },
    {
      d: Math.max(0, total - 3),
      title: `${s.journey.departure} ziarah`,
      text: "A day for visiting local places and reflection",
      icon: MapPin,
      tone: "lilac",
    },
    {
      d: total - 1,
      title: "Departure day",
      text: `Check out and depart from ${s.journey.departure}`,
      icon: Route,
      tone: "blue",
    },
  ].sort((a, b) => a.d - b.d);
  return (
    <>
      <PageHeading
        eyebrow="YOUR PILGRIMAGE"
        title="My journey"
        subtitle="Your itinerary, travel details, and the days ahead."
      >
        <button className="btn secondary" onClick={() => open("journey")}>
          <Pencil size={15} />
          Edit journey
        </button>
      </PageHeading>
      <section className="trip-summary">
        <span className="hero-kicker">MY UMRAH ITINERARY</span>
        <h2>
          {s.journey.arrival} <ArrowRight size={28} /> {s.journey.departure}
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
            {s.profile.group} · {s.journey.people} pilgrim
            {s.journey.people > 1 ? "s" : ""}
          </span>
        </div>
        <div className="trip-progress">
          <span>
            {status === "Journey in progress"
              ? `Day ${day} of ${total}`
              : status}
          </span>
          <ProgressBar
            value={status === "Upcoming journey" ? 0 : (day / total) * 100}
          />
        </div>
      </section>
      <div className="module-columns">
        <section className="panel">
          <div className="panel-header">
            <h2>
              <CalendarDays size={18} />
              Journey itinerary
            </h2>
            <span className="badge neutral">{total} days</span>
          </div>
          <div className="journey-stops">
            {stops.map((a, i) => (
              <div className="journey-stop" key={i}>
                <IconTile icon={a.icon} tone={a.tone} />
                <div>
                  <small>
                    DAY {a.d + 1} ·{" "}
                    {prettyDate(shiftDate(s.journey.start, a.d)).toUpperCase()}
                  </small>
                  <h3>{a.title}</h3>
                  <p>{a.text}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
        <aside className="stack">
          <section className="panel padded">
            <IconTile icon={Hotel} tone="sand" />
            <div className="eyebrow">YOUR STAY</div>
            <h2>{s.journey.hotel}</h2>
            <p>
              <MapPin size={14} />
              {s.profile.city}, Saudi Arabia
            </p>
            <button className="text-button" onClick={() => open("journey")}>
              Update hotel <ArrowRight size={14} />
            </button>
          </section>
          <section className="panel padded">
            <IconTile icon={ClipboardList} tone="lilac" />
            <h2 className="card-title">Make it your own</h2>
            <p>
              Your workspace begins with a sample journey. Edit your dates and
              cities to personalise this suggested itinerary.
            </p>
            <button className="text-button" onClick={() => go("plan")}>
              Open daily plan <ArrowRight size={14} />
            </button>
          </section>
        </aside>
      </div>
    </>
  );
}
export function DailyPlan() {
  const { state, now, update, open, toast } = useCompanion();
  const today = dateKey(now);
  const [day, setDay] = useState(today);
  const [filter, setFilter] = useState("All activities");
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const all = state.activities
    .filter((a) => a.date === day)
    .sort((a, b) => a.time.localeCompare(b.time));
  const shown = all.filter(
    (a) =>
      filter === "All activities" ||
      (filter === "Completed" ? a.done : !a.done),
  );
  const icons = {
    worship: BookOpen,
    visit: Mosque,
    transport: TrainFront,
    personal: CalendarDays,
  };
  return (
    <>
      <PageHeading
        eyebrow="DAILY COMPANION"
        title="Daily plan"
        subtitle="A gentle rhythm for your worship, visits, and travel."
      >
        <button className="btn primary" onClick={() => open("activity", day)}>
          <Plus size={16} />
          Add activity
        </button>
      </PageHeading>
      <div className="plan-date-strip">
        <button
          className="icon-button"
          aria-label="Previous day"
          onClick={() => setDay((d) => shiftDate(d, -1))}
        >
          <ChevronLeft size={18} />
        </button>
        <div>
          <small>{day === today ? "TODAY" : "YOUR DAILY ITINERARY"}</small>
          <h2>
            {prettyDate(day, {
              weekday: "long",
              day: "numeric",
              month: "long",
            })}
          </h2>
        </div>
        <button
          className="icon-button"
          aria-label="Next day"
          onClick={() => setDay((d) => shiftDate(d, 1))}
        >
          <ChevronRight size={18} />
        </button>
        {day !== today && (
          <button className="text-button" onClick={() => setDay(today)}>
            Today
          </button>
        )}
        <span className="badge sage">
          {all.filter((a) => a.done).length} / {all.length} complete
        </span>
      </div>
      <section className="panel">
        <div className="plan-filters">
          {["All activities", "Upcoming", "Completed"].map((x) => (
            <button
              className={`filter-chip ${filter === x ? "active" : ""}`}
              onClick={() => setFilter(x)}
              key={x}
            >
              {x}
            </button>
          ))}
        </div>
        <div className="activity-list">
          {shown.map((a) => (
            <div
              className={`daily-activity ${a.done ? "done" : ""}`}
              key={a.id}
            >
              <button
                aria-label={`${a.done ? "Mark incomplete" : "Complete"} ${a.title}`}
                className={`checkbox ${a.done ? "checked" : ""}`}
                onClick={() =>
                  update((s) => ({
                    ...s,
                    activities: s.activities.map((v) =>
                      v.id === a.id ? { ...v, done: !v.done } : v,
                    ),
                  }))
                }
              >
                {a.done && <Check size={14} />}
              </button>
              <IconTile
                icon={icons[a.type]}
                tone={
                  a.type === "transport"
                    ? "blue"
                    : a.type === "visit"
                      ? "gold"
                      : "sage"
                }
              />
              <div className="activity-main">
                <span>{prettyTime(a.time)}</span>
                <h3>{a.title}</h3>
                <small>
                  <MapPin size={12} />
                  {a.location || "No location added"}
                </small>
              </div>
              <span className={`badge ${a.done ? "sage" : "neutral"}`}>
                {a.done ? "Completed" : "Planned"}
              </span>
              {deleteId === a.id ? (
                <div className="delete-confirm">
                  <button
                    className="text-button danger"
                    onClick={() => {
                      update((s) => ({
                        ...s,
                        activities: s.activities.filter((v) => v.id !== a.id),
                      }));
                      setDeleteId(null);
                      toast("Activity removed");
                    }}
                  >
                    Remove
                  </button>
                  <button
                    className="text-button"
                    onClick={() => setDeleteId(null)}
                  >
                    Keep
                  </button>
                </div>
              ) : (
                <button
                  className="icon-button delete-action"
                  aria-label={`Remove ${a.title}`}
                  onClick={() => setDeleteId(a.id)}
                >
                  <Trash2 size={14} />
                </button>
              )}
            </div>
          ))}
          {shown.length === 0 && (
            <div className="empty-state">
              <IconTile icon={CalendarDays} tone="gold" />
              <h3>
                {all.length
                  ? "No matching activities"
                  : "A fresh page for your day"}
              </h3>
              <p>
                {all.length
                  ? "Try another filter to see your plan."
                  : "Add a prayer, visit, or journey to begin your daily plan."}
              </p>
              <button
                className="btn secondary"
                onClick={() =>
                  all.length
                    ? setFilter("All activities")
                    : open("activity", day)
                }
              >
                {all.length ? "Show all activities" : "Add an activity"}
              </button>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
