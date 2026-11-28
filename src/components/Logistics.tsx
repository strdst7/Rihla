"use client";
import { useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Bell,
  CalendarDays,
  CalendarPlus,
  CarFront,
  Footprints,
  Info,
  LocateFixed,
  Luggage,
  MapPin,
  Pencil,
  Route,
  Ticket,
  TrainFront,
  TramFront,
  UsersRound,
  Waypoints,
} from "lucide-react";
import { useCompanion } from "./context";
import {
  CheckRow,
  downloadCalendar,
  IconTile,
  LinkButton,
  Mosque,
  PageHeading,
} from "./ui";
import { mapUrl, prettyDate, prettyTime, type City } from "@/lib/model";
const permitPrep = [
  [
    "Save your official permit",
    "Keep your Nusuk permit available on your phone.",
  ],
  [
    "Prepare your identification",
    "Carry the identification linked to your permit.",
  ],
  [
    "Check your meeting point",
    "Use the entrance shown on your official permit.",
  ],
  [
    "Plan the journey from your hotel",
    "Allow time for crowds and security checks.",
  ],
];
export function Raudhah() {
  const { state: s, now, update, open, toast, go } = useCompanion();
  const p = s.permit;
  const visit = new Date(`${p.date}T${p.time}:00+03:00`);
  const left = Math.ceil((+visit - +now) / 60000);
  const departure = new Date(+visit - p.leaveMinutes * 60000);
  const leaveAt = departure.toLocaleTimeString("en-US", {
    timeZone: "Asia/Riyadh",
    hour: "numeric",
    minute: "2-digit",
  });
  const duration =
    left > 1440
      ? `${Math.floor(left / 1440)}d ${Math.floor((left % 1440) / 60)}h`
      : left > 60
        ? `${Math.floor(left / 60)}h ${left % 60}m`
        : `${left}m`;
  return (
    <>
      <PageHeading
        eyebrow="VISIT COMPANION"
        title="Raudhah assistant"
        subtitle="Keep your visit details together, and arrive with peace of mind."
      >
        <button className="btn secondary" onClick={() => open("permit")}>
          <Pencil size={15} />
          Edit visit
        </button>
      </PageHeading>
      <section className="permit-banner">
        <div className="permit-photo" />
        <div className="permit-content">
          <span className="hero-kicker">
            <Mosque size={16} /> YOUR RAUDHAH VISIT
          </span>
          <h2>A moment in the Rawdah</h2>
          <p>
            <MapPin size={15} />
            Al-Masjid an-Nabawi, Madinah
          </p>
          <span className="light-badge">
            <span className="green-dot" />
            {p.status} · Personal record
          </span>
        </div>
      </section>
      <div className="module-columns">
        <div className="stack">
          <section className="panel">
            <div className="panel-header">
              <h2>
                <Ticket size={18} />
                Visit details
              </h2>
              <span className="badge sage">{p.status}</span>
            </div>
            <div className="detail-grid">
              <div>
                <small>VISIT DATE</small>
                <strong>
                  {prettyDate(p.date, {
                    weekday: "short",
                    day: "numeric",
                    month: "short",
                  })}
                </strong>
              </div>
              <div>
                <small>PERMIT TIME</small>
                <strong>{prettyTime(p.time)}</strong>
              </div>
              <div>
                <small>LEAVE HOTEL</small>
                <strong>{leaveAt}</strong>
              </div>
              <div>
                <small>COUNTDOWN</small>
                <strong>
                  {p.status === "Not booked"
                    ? "Not scheduled"
                    : left > 0
                      ? duration
                      : "Visit time passed"}
                </strong>
              </div>
            </div>
            <p className="source-note">
              This is your saved plan, not an official permit. Check your
              confirmed slot and entrance in Nusuk.
            </p>
            <div className="panel-actions">
              <LinkButton href="https://www.nusuk.sa" variant="primary">
                Open Nusuk
              </LinkButton>
              <button
                className="btn secondary"
                disabled={p.status === "Not booked"}
                onClick={() => {
                  downloadCalendar(
                    "Raudhah visit",
                    p.date,
                    p.time,
                    "Al-Masjid an-Nabawi, Madinah",
                    p.leaveMinutes,
                  );
                  toast(
                    "Calendar file downloaded. Open it to add your reminder.",
                  );
                }}
              >
                <CalendarPlus size={15} />
                Add to calendar
              </button>
            </div>
          </section>
          <section className="panel padded">
            <div className="inner-title">
              <h2>Preparation checklist</h2>
              <span className="badge neutral">
                {p.prepared.filter(Boolean).length} / 4
              </span>
            </div>
            <div className="checklist">
              {permitPrep.map(([title, detail], i) => (
                <CheckRow
                  key={title}
                  title={title}
                  detail={detail}
                  checked={p.prepared[i]}
                  onClick={() =>
                    update((s) => ({
                      ...s,
                      permit: {
                        ...s.permit,
                        prepared: s.permit.prepared.map((v, k) =>
                          k === i ? !v : v,
                        ),
                      },
                    }))
                  }
                />
              ))}
            </div>
          </section>
        </div>
        <aside className="stack">
          <section className="panel padded">
            <IconTile icon={Bell} tone="gold" />
            <h2 className="card-title">Departure reminder</h2>
            <p>
              Plan to leave {p.leaveMinutes} minutes before your visit, at{" "}
              <strong>{leaveAt}</strong> (Saudi time).
            </p>
            <label className="toggle-row">
              <span>In-app reminder</span>
              <input
                type="checkbox"
                checked={p.reminder}
                onChange={(e) => {
                  const on = e.target.checked;
                  update((s) => ({
                    ...s,
                    permit: { ...s.permit, reminder: on },
                  }));
                  toast(
                    on
                      ? "Departure reminder enabled while the app is open"
                      : "Departure reminder turned off",
                  );
                }}
              />
              <i />
            </label>
            <p className="small muted">
              For a reminder when the app is closed, add your visit to your
              calendar.
            </p>
          </section>
          <section className="panel padded">
            <IconTile icon={Route} tone="blue" />
            <h2 className="card-title">Getting there</h2>
            <p>
              Plan your route from {s.journey.hotel} to the Prophet’s Mosque.
            </p>
            <button className="text-button" onClick={() => go("mobility")}>
              Open mobility hub <ArrowRight size={14} />
            </button>
          </section>
        </aside>
      </div>
    </>
  );
}
type Place = { name: string; lat: number; lng: number };
const places: Record<City, Place[]> = {
  Madinah: [
    { name: "Taiba Madinah Hotel", lat: 24.4642, lng: 39.6071 },
    { name: "Al-Masjid an-Nabawi", lat: 24.4672, lng: 39.6112 },
    { name: "Quba Mosque", lat: 24.4392, lng: 39.6173 },
    { name: "Madinah railway station", lat: 24.4731, lng: 39.6996 },
    { name: "Madinah airport", lat: 24.5534, lng: 39.7051 },
    { name: "Makkah railway station", lat: 21.4173, lng: 39.7884 },
  ],
  Makkah: [
    { name: "Swissôtel Makkah", lat: 21.4176, lng: 39.8272 },
    { name: "Masjid al-Haram", lat: 21.4225, lng: 39.8262 },
    { name: "Makkah railway station", lat: 21.4173, lng: 39.7884 },
    { name: "Jabal al-Nour", lat: 21.4575, lng: 39.8593 },
    { name: "Madinah railway station", lat: 24.4731, lng: 39.6996 },
  ],
};
const rad = (n: number) => (n * Math.PI) / 180;
function distance(a: Place, b: Place) {
  return (
    6371 *
    2 *
    Math.asin(
      Math.sqrt(
        Math.sin(rad(b.lat - a.lat) / 2) ** 2 +
          Math.cos(rad(a.lat)) *
            Math.cos(rad(b.lat)) *
            Math.sin(rad(b.lng - a.lng) / 2) ** 2,
      ),
    ) *
    1.3
  );
}
export function Mobility() {
  const { state: s, update, toast, open } = useCompanion();
  const localPlaces = places[s.profile.city];
  const [gps, setGps] = useState<Place | null>(null);
  const [geoInfo, setGeoInfo] = useState("");
  const hotel = s.journey.hotel;
  const list: Place[] = [
    ...(localPlaces.some((p) => p.name === hotel)
      ? []
      : [{ name: hotel, lat: NaN, lng: NaN }]),
    ...localPlaces,
    ...(gps ? [gps] : []),
  ];
  const saved = s.savedRoute;
  const initial =
    saved &&
    list.some((p) => p.name === saved.from) &&
    list.some((p) => p.name === saved.to)
      ? saved
      : null;
  const [from, setFrom] = useState(initial?.from || list[0].name);
  const [to, setTo] = useState(initial?.to || localPlaces[1].name);
  const [people, setPeople] = useState(initial?.people || s.journey.people);
  const [bags, setBags] = useState(initial?.bags || 0);
  const [easy, setEasy] = useState(
    initial?.reducedWalking ?? s.profile.group === "Elderly",
  );
  const [result, setResult] = useState(initial);
  const [error, setError] = useState("");
  const a = list.find((p) => p.name === result?.from);
  const b = list.find((p) => p.name === result?.to);
  const km = a && b ? distance(a, b) : 0;
  const kind =
    km > 150
      ? "rail"
      : result && km < 1.8 && !result.reducedWalking && result.bags < 2
        ? "walk"
        : "ride";
  const Icon =
    kind === "rail" ? TrainFront : kind === "walk" ? Footprints : CarFront;
  const routeOrigin =
    a && gps && a.name === gps.name
      ? `${a.lat},${a.lng}`
      : (result?.from || "") + ", " + s.profile.city;
  return (
    <>
      <PageHeading
        eyebrow="TRAVEL COMPANION"
        title="Mobility hub"
        subtitle="A simpler way to get from your hotel to your next destination."
      />
      <div className="module-columns">
        <section className="panel">
          <div className="panel-header">
            <h2>
              <Waypoints size={19} />
              Plan a route
            </h2>
            <span className="location-label">
              <MapPin size={12} />
              {s.profile.city}
            </span>
          </div>
          <form
            className="route-form"
            onSubmit={(e) => {
              e.preventDefault();
              if (from === to) {
                setError(
                  "Choose a destination different from your starting point.",
                );
                return;
              }
              setError("");
              const r = { from, to, people, bags, reducedWalking: easy };
              setResult(r);
              update((s) => ({ ...s, savedRoute: r }));
              toast("Your route recommendation is ready");
            }}
          >
            <div className="gps-action">
              <button
                type="button"
                className="text-button"
                onClick={() => {
                  if (!navigator.geolocation) {
                    setGeoInfo(
                      "Location is not supported. Choose your starting point below.",
                    );
                    return;
                  }
                  setGeoInfo("Finding your location…");
                  navigator.geolocation.getCurrentPosition(
                    (pos) => {
                      setGps({
                        name: "My current location",
                        lat: pos.coords.latitude,
                        lng: pos.coords.longitude,
                      });
                      setFrom("My current location");
                      setGeoInfo("Your current location is selected.");
                    },
                    () =>
                      setGeoInfo(
                        "Location unavailable. Select your hotel or another starting point.",
                      ),
                    { timeout: 10000 },
                  );
                }}
              >
                <LocateFixed size={14} />
                Use my location
              </button>
              {geoInfo && <small role="status">{geoInfo}</small>}
            </div>
            <div className="route-points">
              <label>
                <span className="field-label">
                  <i className="point start" />
                  Starting point
                </span>
                <select value={from} onChange={(e) => setFrom(e.target.value)}>
                  {list.map((p) => (
                    <option key={p.name}>{p.name}</option>
                  ))}
                </select>
              </label>
              <label>
                <span className="field-label">
                  <i className="point end" />
                  Destination
                </span>
                <select value={to} onChange={(e) => setTo(e.target.value)}>
                  {list.map((p) => (
                    <option key={p.name}>{p.name}</option>
                  ))}
                </select>
              </label>
            </div>
            <div className="form-two">
              <label>
                <span className="field-label">
                  <UsersRound size={14} />
                  Pilgrims
                </span>
                <input
                  type="number"
                  min="1"
                  max="40"
                  value={people}
                  onChange={(e) => setPeople(Number(e.target.value))}
                  required
                />
              </label>
              <label>
                <span className="field-label">
                  <Luggage size={14} />
                  Bags
                </span>
                <input
                  type="number"
                  min="0"
                  max="40"
                  value={bags}
                  onChange={(e) => setBags(Number(e.target.value))}
                  required
                />
              </label>
            </div>
            <label className="toggle-row">
              <span>
                <strong>Prefer less walking</strong>
                <small>Helpful for families and elderly pilgrims</small>
              </span>
              <input
                type="checkbox"
                checked={easy}
                onChange={(e) => setEasy(e.target.checked)}
              />
              <i />
            </label>
            {error && (
              <p className="form-error" role="alert">
                {error}
              </p>
            )}
            <button className="btn primary full" type="submit">
              <Route size={16} />
              Find recommended route
              <ArrowRight size={15} />
            </button>
          </form>
        </section>
        <aside className="stack">
          <section className="panel hhr-mini padded">
            <IconTile icon={TrainFront} tone="blue" />
            <div className="eyebrow">INTER-CITY TRAVEL</div>
            <h2>
              {s.train.from} <ArrowRight size={19} /> {s.train.to}
            </h2>
            <p>Haramain high-speed railway</p>
            <div className="rail-date">
              <CalendarDays size={15} />
              {prettyDate(s.train.date)}
              <span>·</span>
              {prettyTime(s.train.time)}
            </div>
            <button className="text-button" onClick={() => open("train")}>
              Manage train details <ArrowRight size={14} />
            </button>
          </section>
          <div className="soft-note">
            <Info size={18} />
            <p>
              Recommendations are planning estimates, not live schedules or
              fares. Confirm availability with your transport provider.
            </p>
          </div>
        </aside>
      </div>
      {result && a && b && (
        <section className="panel route-result">
          <div className="eyebrow">
            <span className="green-dot" /> YOUR RECOMMENDATION
          </div>
          <div className="result-heading">
            <IconTile icon={Icon} tone="sage" size={27} />
            <div>
              <h2>
                {kind === "rail"
                  ? "Take the Haramain train"
                  : kind === "walk"
                    ? "Walk to your destination"
                    : result.people > 4 || result.bags > 2
                      ? "Book a larger ride"
                      : "Book a ride"}
              </h2>
              <p>
                {result.from} <ArrowRight size={13} /> {result.to}
              </p>
            </div>
          </div>
          <p>
            {kind === "rail"
              ? "A high-speed rail connection is the most practical option between the holy cities. Allow extra time to reach the departure station."
              : kind === "walk"
                ? `Approximately ${Math.max(3, Math.ceil(km * 15))} minutes on foot (${km.toFixed(1)} km estimated). A short route for your group with light luggage.`
                : `A ride reduces walking for your group of ${result.people}. ${result.people > 6 ? "Arrange multiple vehicles or a group van." : result.people > 4 || result.bags > 2 ? "Select a larger vehicle and confirm luggage capacity." : "Compare the current pickup times and prices in the provider app."}`}
          </p>
          <div className="button-row">
            {kind === "rail" ? (
              <LinkButton href="https://sar.hhr.sa" variant="primary">
                Open HHR
              </LinkButton>
            ) : kind === "walk" ? (
              <LinkButton
                href={mapUrl(result.to + ", " + s.profile.city, routeOrigin)}
                variant="primary"
              >
                Walking directions
              </LinkButton>
            ) : (
              <>
                <LinkButton
                  href="https://www.careem.com/en-AE/rides/"
                  variant="primary"
                >
                  Open Careem
                </LinkButton>
                <LinkButton href="https://bolt.eu/en-sa/">Open Bolt</LinkButton>
              </>
            )}
            <LinkButton
              href={mapUrl(
                result.to,
                routeOrigin,
                kind === "walk" ? "walking" : "driving",
              )}
            >
              View on map
            </LinkButton>
          </div>
        </section>
      )}
      <section className="providers">
        <div className="section-title">
          <h2>Transport connections</h2>
          <span>Official provider links</span>
        </div>
        <div className="provider-grid">
          {[
            {
              name: "HHR Train",
              text: "Inter-city railway",
              icon: TrainFront,
              tone: "blue",
              url: "https://sar.hhr.sa",
            },
            {
              name: "Careem",
              text: "Book a local ride",
              icon: CarFront,
              tone: "sage",
              url: "https://www.careem.com/en-AE/rides/",
            },
            {
              name: "Bolt",
              text: "On-demand rides",
              icon: CarFront,
              tone: "gold",
              url: "https://bolt.eu/en-sa/",
            },
            {
              name: s.profile.city === "Madinah" ? "Madinah Bus" : "Makkah Bus",
              text: "Public transport",
              icon: TramFront,
              tone: "lilac",
              url:
                s.profile.city === "Madinah"
                  ? "https://madinahbus.mda.gov.sa"
                  : "https://www.makkahtransit.sa",
            },
          ].map((c) => (
            <a
              className="quick-card"
              key={c.name}
              href={c.url}
              target="_blank"
              rel="noreferrer"
            >
              <IconTile icon={c.icon} tone={c.tone} />
              <span>
                <strong>{c.name}</strong>
                <small>{c.text}</small>
              </span>
              <ArrowUpRight size={15} />
            </a>
          ))}
        </div>
      </section>
    </>
  );
}
