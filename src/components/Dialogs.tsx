"use client";
import { useState, type FormEvent } from "react";
import {
  ArrowRight,
  Bell,
  CalendarPlus,
  Check,
  Clock3,
  CloudCheck,
  Info,
  MapPin,
  Pencil,
  TrainFront,
} from "lucide-react";
import { useCompanion } from "./context";
import Account from "./Account";
import { Dialog, downloadCalendar, IconTile, LinkButton, Mosque } from "./ui";
import {
  dateKey,
  mapUrl,
  prettyDate,
  prettyTime,
  relativeDate,
  stateSchema,
  type Activity,
  type City,
  type CompanionState,
} from "@/lib/model";
export default function Dialogs() {
  const {
    state: s,
    modal,
    modalDate,
    open,
    update,
    toast,
    go,
    now,
    sync,
  } = useCompanion();
  const [error, setError] = useState("");
  const [editTrain, setEditTrain] = useState(false);
  const today = dateKey(now);
  const save = (next: CompanionState, message: string) => {
    const parsed = stateSchema.safeParse(next);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || "Please check the form.");
      return;
    }
    update(() => parsed.data);
    open(null);
    toast(message);
  };
  const data = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    const fd = new FormData(e.currentTarget);
    return (key: string) => String(fd.get(key) ?? "").trim();
  };
  const actions = (label = "Save changes") => (
    <>
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      <div className="form-actions">
        <button
          className="btn secondary"
          type="button"
          onClick={() => open(null)}
        >
          Cancel
        </button>
        <button className="btn primary" type="submit">
          <Check size={15} />
          {label}
        </button>
      </div>
    </>
  );
  const cities = (
    <>
      <option>Madinah</option>
      <option>Makkah</option>
    </>
  );
  const groups = (
    <>
      <option>Solo</option>
      <option>Family</option>
      <option>Elderly</option>
      <option>Group</option>
    </>
  );
  if (modal === "profile")
    return (
      <Dialog
        title="Pilgrim profile"
        desc="Personalise your companion and reading preferences."
      >
        <form
          className="editor-form"
          onSubmit={(e) => {
            const f = data(e);
            save(
              {
                ...s,
                profile: {
                  name: f("name"),
                  city: f("city") as City,
                  group: f("group") as CompanionState["profile"]["group"],
                  largeText: f("large") === "on",
                },
              },
              "Profile updated",
            );
          }}
        >
          <label>
            Your name
            <input
              name="name"
              defaultValue={s.profile.name}
              required
              maxLength={60}
              autoComplete="given-name"
            />
          </label>
          <div className="form-two">
            <label>
              Current city
              <select name="city" defaultValue={s.profile.city}>
                {cities}
              </select>
            </label>
            <label>
              Travel group
              <select name="group" defaultValue={s.profile.group}>
                {groups}
              </select>
            </label>
          </div>
          <label className="toggle-row">
            <span>
              <strong>Larger text</strong>
              <small>Increase text size throughout the app</small>
            </span>
            <input
              type="checkbox"
              name="large"
              defaultChecked={s.profile.largeText}
            />
            <i />
          </label>
          <div className="profile-sync">
            <CloudCheck size={18} />
            <div>
              <strong>{sync}</strong>
              <p>
                This private workspace is linked to this browser. No sign-in is
                needed.
              </p>
            </div>
          </div>
          <Account />
          {actions("Save profile")}
        </form>
      </Dialog>
    );
  if (modal === "journey")
    return (
      <Dialog
        title="Edit your journey"
        desc="Your dates and cities shape your suggested itinerary."
      >
        <form
          className="editor-form"
          onSubmit={(e) => {
            const f = data(e);
            if (f("end") < f("start")) {
              setError("Departure cannot be before your arrival.");
              return;
            }
            if (
              (Date.parse(f("end")) - Date.parse(f("start"))) / 86400000 >
              365
            ) {
              setError("Choose a journey of one year or less.");
              return;
            }
            save(
              {
                ...s,
                journey: {
                  start: f("start"),
                  end: f("end"),
                  arrival: f("arrival") as City,
                  departure: f("departure") as City,
                  hotel: f("hotel"),
                  people: Number(f("people")),
                },
                profile: {
                  ...s.profile,
                  group: f("group") as CompanionState["profile"]["group"],
                },
              },
              "Journey saved and itinerary updated",
            );
          }}
        >
          <div className="form-two">
            <label>
              Arrival city
              <select name="arrival" defaultValue={s.journey.arrival}>
                {cities}
              </select>
            </label>
            <label>
              Departure city
              <select name="departure" defaultValue={s.journey.departure}>
                {cities}
              </select>
            </label>
          </div>
          <div className="form-two">
            <label>
              Arrival date
              <input
                type="date"
                name="start"
                defaultValue={s.journey.start}
                required
              />
            </label>
            <label>
              Departure date
              <input
                type="date"
                name="end"
                defaultValue={s.journey.end}
                required
              />
            </label>
          </div>
          <label>
            Current hotel
            <input
              name="hotel"
              required
              defaultValue={s.journey.hotel}
              maxLength={100}
            />
          </label>
          <div className="form-two">
            <label>
              Group type
              <select defaultValue={s.profile.group} name="group">
                {groups}
              </select>
            </label>
            <label>
              Number of pilgrims
              <input
                type="number"
                min="1"
                max="40"
                defaultValue={s.journey.people}
                name="people"
                required
              />
            </label>
          </div>
          <div className="soft-note">
            <Info size={16} />
            <p>
              Saved permit and train details stay unchanged. Update them
              separately if your bookings change.
            </p>
          </div>
          {actions("Save itinerary")}
        </form>
      </Dialog>
    );
  if (modal === "permit")
    return (
      <Dialog
        title="Raudhah visit details"
        desc="Copy the details from your Nusuk permit. This does not request or change an official booking."
      >
        <form
          className="editor-form"
          onSubmit={(e) => {
            const f = data(e);
            const permit = {
              ...s.permit,
              status: f("status") as CompanionState["permit"]["status"],
              date: f("date"),
              time: f("time"),
              leaveMinutes: Number(f("before")),
            };
            const a: Activity = {
              id: "raudhah",
              title: "Raudhah visit",
              location: "Al-Masjid an-Nabawi",
              date: permit.date,
              time: permit.time,
              type: "visit",
              done: false,
            };
            save(
              {
                ...s,
                permit,
                activities: [
                  ...s.activities.filter((a) => a.id !== "raudhah"),
                  ...(permit.status === "Not booked" ? [] : [a]),
                ],
              },
              "Raudhah visit details saved",
            );
          }}
        >
          <label>
            Permit status
            <select name="status" defaultValue={s.permit.status}>
              <option>Confirmed</option>
              <option>Pending</option>
              <option>Not booked</option>
            </select>
          </label>
          <div className="form-two">
            <label>
              Visit date
              <input
                name="date"
                type="date"
                defaultValue={s.permit.date}
                required
              />
            </label>
            <label>
              Visit time (Saudi)
              <input
                name="time"
                type="time"
                defaultValue={s.permit.time}
                required
              />
            </label>
          </div>
          <label>
            Leave hotel before visit
            <select name="before" defaultValue={s.permit.leaveMinutes}>
              {[15, 30, 45, 60, 90, 120, 180].map((i) => (
                <option value={i} key={i}>
                  {i} minutes before
                </option>
              ))}
            </select>
          </label>
          {actions("Save visit details")}
        </form>
      </Dialog>
    );
  if (modal === "activity")
    return (
      <Dialog
        title="Add an activity"
        desc="Make room in your day for what matters to you."
      >
        <form
          className="editor-form"
          onSubmit={(e) => {
            const f = data(e);
            const a: Activity = {
              id: crypto.randomUUID(),
              title: f("title"),
              location: f("location"),
              date: f("date"),
              time: f("time"),
              type: f("type") as Activity["type"],
              done: false,
            };
            save(
              { ...s, activities: [...s.activities, a] },
              `Activity added for ${relativeDate(a.date, today).toLowerCase()}`,
            );
          }}
        >
          <label>
            Activity name
            <input
              name="title"
              placeholder="e.g. Evening Quran reading"
              required
              maxLength={100}
              autoFocus
            />
          </label>
          <label>
            Category
            <select name="type">
              <option value="worship">Worship</option>
              <option value="visit">Visit / Ziarah</option>
              <option value="transport">Transport</option>
              <option value="personal">Personal</option>
            </select>
          </label>
          <div className="form-two">
            <label>
              Date
              <input
                type="date"
                name="date"
                defaultValue={modalDate || today}
                required
              />
            </label>
            <label>
              Time (Saudi)
              <input type="time" name="time" defaultValue="17:00" required />
            </label>
          </div>
          <label>
            Location <span className="optional">optional</span>
            <input
              name="location"
              placeholder="e.g. Hotel prayer room"
              maxLength={150}
            />
          </label>
          {actions("Add activity")}
        </form>
      </Dialog>
    );
  if (modal === "train") {
    const t = s.train;
    const dt = new Date(`${t.date}T${t.time}:00+03:00`);
    const checkin = new Date(+dt - 40 * 60000).toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      timeZone: "Asia/Riyadh",
    });
    return (
      <Dialog
        title={editTrain ? "Edit train details" : "Your train journey"}
        desc="Your personal Haramain railway travel record."
      >
        {editTrain ? (
          <form
            className="editor-form"
            onSubmit={(e) => {
              const f = data(e);
              if (f("from") === f("to")) {
                setError("Choose two different stations.");
                return;
              }
              const train = {
                from: f("from") as City,
                to: f("to") as City,
                date: f("date"),
                time: f("time"),
                seat: f("seat"),
                reference: f("ref"),
              };
              save(
                {
                  ...s,
                  train,
                  activities: [
                    ...s.activities.filter((a) => a.id !== "hhr"),
                    {
                      id: "hhr",
                      title: `HHR to ${train.to}`,
                      location: `${train.from} railway station`,
                      date: train.date,
                      time: train.time,
                      type: "transport",
                      done: false,
                    },
                  ],
                },
                "Train details saved",
              );
            }}
          >
            <div className="form-two">
              <label>
                From
                <select name="from" defaultValue={t.from}>
                  {cities}
                </select>
              </label>
              <label>
                To
                <select name="to" defaultValue={t.to}>
                  {cities}
                </select>
              </label>
            </div>
            <div className="form-two">
              <label>
                Travel date
                <input type="date" name="date" defaultValue={t.date} required />
              </label>
              <label>
                Departure time
                <input type="time" name="time" defaultValue={t.time} required />
              </label>
            </div>
            <label>
              Booking reference <span className="optional">optional</span>
              <input
                name="ref"
                defaultValue={t.reference}
                maxLength={30}
                placeholder="As shown on your ticket"
              />
            </label>
            <label>
              Coach / seat <span className="optional">optional</span>
              <input
                name="seat"
                defaultValue={t.seat}
                maxLength={20}
                placeholder="e.g. Coach 3, seat 24A"
              />
            </label>
            {actions("Save train details")}
          </form>
        ) : (
          <>
            <div className="train-ticket">
              <div className="eyebrow">
                <TrainFront size={15} /> HARAMAIN HIGH-SPEED RAILWAY
              </div>
              <h3>
                {t.from}
                <ArrowRight size={20} />
                {t.to}
              </h3>
              <div className="ticket-line" />
              <div className="ticket-info">
                <div>
                  <small>DEPARTURE</small>
                  <strong>{prettyTime(t.time)}</strong>
                  <span>
                    {prettyDate(t.date, {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </span>
                </div>
                <div>
                  <small>ARRIVE AT STATION</small>
                  <strong>{checkin}</strong>
                  <span>Suggested · 40 min before</span>
                </div>
              </div>
            </div>
            <dl className="record-list">
              <div>
                <dt>Booking reference</dt>
                <dd>{t.reference || "Not added"}</dd>
              </div>
              <div>
                <dt>Coach / seat</dt>
                <dd>{t.seat || "Check your ticket"}</dd>
              </div>
              <div>
                <dt>Platform</dt>
                <dd>Check station displays</dd>
              </div>
            </dl>
            <div className="button-row">
              <button
                className="btn primary"
                onClick={() => setEditTrain(true)}
              >
                <Pencil size={14} />
                Edit details
              </button>
              <LinkButton href="https://sar.hhr.sa">Open HHR</LinkButton>
            </div>
            <div className="secondary-actions">
              <button
                className="text-button"
                onClick={() => {
                  downloadCalendar(
                    `HHR Train: ${t.from} to ${t.to}`,
                    t.date,
                    t.time,
                    `${t.from} railway station`,
                    40,
                  );
                  toast(
                    "Open the downloaded calendar file to add your reminder.",
                  );
                }}
              >
                <CalendarPlus size={14} />
                Calendar reminder
              </button>
              <a
                className="text-button"
                href={mapUrl(
                  t.from + " Haramain railway station",
                  undefined,
                  "driving",
                )}
                target="_blank"
                rel="noreferrer"
              >
                <MapPin size={14} />
                Station directions
              </a>
            </div>
            <p className="source-note">
              Personal planning details only. Your ticket from HHR is required
              for boarding.
            </p>
          </>
        )}
      </Dialog>
    );
  }
  if (modal === "notifications")
    return (
      <Dialog
        title="Journey reminders"
        desc="A quick look at the important moments in your itinerary."
      >
        <div className="notifications-list">
          <button onClick={() => go("prayer")}>
            <IconTile icon={Clock3} tone="gold" />
            <span>
              <strong>Today’s prayer timetable</strong>
              <small>Calculated for {s.profile.city}, Saudi Arabia</small>
            </span>
            <ArrowRight size={15} />
          </button>
          <button onClick={() => go("raudhah")}>
            <IconTile icon={Mosque} tone="sage" />
            <span>
              <strong>Raudhah visit · {s.permit.status}</strong>
              <small>
                {prettyDate(s.permit.date)} at {prettyTime(s.permit.time)} ·
                Leave {s.permit.leaveMinutes} min before
              </small>
            </span>
            <ArrowRight size={15} />
          </button>
          <button onClick={() => open("train")}>
            <IconTile icon={TrainFront} tone="blue" />
            <span>
              <strong>HHR to {s.train.to}</strong>
              <small>
                {prettyDate(s.train.date)} at {prettyTime(s.train.time)}
              </small>
            </span>
            <ArrowRight size={15} />
          </button>
        </div>
        <div className="soft-note">
          <Bell size={16} />
          <p>
            Add a calendar reminder from your visit or train details to receive
            alerts outside the app.
          </p>
        </div>
      </Dialog>
    );
  if (modal === "help")
    return (
      <Dialog
        title="About your companion"
        desc="A calmer workspace for your sacred journey."
      >
        <div className="help-content">
          <h3>Your personal workspace</h3>
          <p>
            Start in My Journey to set your travel dates, hotel, and group. Your
            dashboard, checklist, and daily plan stay together in this browser.
          </p>
          <h3>Official bookings stay official</h3>
          <p>
            Umrah Companion helps you plan. It does not issue Nusuk permits or
            sell train tickets. Always verify your details with the official
            provider.
          </p>
          <h3>Keep it close</h3>
          <p>
            Use your browser’s “Install app” or “Add to Home Screen” option.
            Previously opened Quran chapters and saved progress remain available
            on this device.
          </p>
          <div className="source-note">
            Photography by Tarik Sami and Yasir Gürbüz via Pexels. Prayer
            calculations by Adhan. Quran text and translations from Al Quran
            Cloud.
          </div>
        </div>
        <button className="btn primary full" onClick={() => open(null)}>
          Back to my journey
        </button>
      </Dialog>
    );
  return null;
}
