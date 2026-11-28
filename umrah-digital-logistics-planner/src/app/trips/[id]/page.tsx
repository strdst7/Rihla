import Link from "next/link";
import { notFound } from "next/navigation";
import { AppChip, ProgressBar, SectionHeading, Stat } from "@/components/ui";
import { PrayerPanel } from "@/components/spiritual";
import { toggleTaskAction } from "@/app/trips/[id]/actions";
import { CITY_PROFILES, GROUP_TYPES, type AppKey } from "@/lib/apps";
import {
  countdownLabel,
  diffDays,
  formatLong,
  formatMedium,
  formatShort,
  todayISO,
} from "@/lib/dates";
import { buildItinerary, RITE_STEPS, TASK_PHASES } from "@/lib/planner";
import { qiblaBearing, prayerTimes } from "@/lib/prayer";
import { getRiteProgress, getTrip, getTripBookings, getTripTasks, toProfile } from "@/lib/trips";

export const dynamic = "force-dynamic";

const QUICK_LINKS = [
  { href: "setup", label: "Pre-departure checklist", note: "Install, verify, book" },
  { href: "plan", label: "Day-by-day plan", note: "Phase by phase" },
  { href: "rites", label: "Umrah guide", note: "Niat → tahallul" },
  { href: "mobility", label: "Mobility matrix", note: "5 modes ranked" },
  { href: "routine", label: "Daily routine", note: "Fajr → Isha" },
];

export default async function TripOverviewPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const tripId = Number(id);
  const trip = await getTrip(tripId);
  if (!trip) notFound();

  const [tasks, bookings, rites] = await Promise.all([
    getTripTasks(tripId),
    getTripBookings(tripId),
    getRiteProgress(tripId),
  ]);

  const profile = toProfile(trip);
  const itinerary = buildItinerary(profile);
  const today = todayISO();
  const phaseIndex = TASK_PHASES;
  const group = GROUP_TYPES.find((g) => g.key === trip.groupType)?.label ?? "Group";

  const doneTasks = tasks.filter((t) => t.done).length;
  const doneRites = rites.filter((r) => r.done).length;
  const confirmed = bookings.filter((b) => b.status === "booked" || b.status === "confirmed" || b.status === "done").length;

  const currentDay =
    itinerary.days.find((d) => d.dateISO === today) ??
    itinerary.days.find((d) => d.dateISO >= today) ??
    itinerary.days[0];
  const focusCity = currentDay?.city ?? itinerary.dates.stays[0].city;
  const focusProfile = CITY_PROFILES[focusCity];
  const times = prayerTimes(currentDay?.dateISO ?? today, focusProfile.lat, focusProfile.lng);
  const qibla = qiblaBearing(focusProfile.lat, focusProfile.lng);

  const nextActions = tasks
    .filter((t) => !t.done)
    .sort(
      (a, b) =>
        phaseIndex.indexOf(a.phase as (typeof phaseIndex)[number]) -
          phaseIndex.indexOf(b.phase as (typeof phaseIndex)[number]) || a.sortOrder - b.sortOrder,
    )
    .slice(0, 4);

  const upcomingDays = itinerary.days.filter((d) => d.dateISO >= today).slice(0, 3);
  const previewDays = upcomingDays.length > 0 ? upcomingDays : itinerary.days.slice(0, 3);

  const windowStatus = (dateISO: string) => {
    const delta = diffDays(today, dateISO);
    if (delta < 0) return { label: "Window open", tone: "bg-fern/10 text-fern ring-fern/20" };
    if (delta === 0) return { label: "Today", tone: "bg-gold/20 text-ink ring-gold/40" };
    return { label: `in ${delta}d`, tone: "bg-mist text-ink/60 ring-ink/10" };
  };

  return (
    <main className="mx-auto max-w-7xl space-y-6 px-5 py-8 sm:px-8">
      {/* Summary + prayer */}
      <section className="grid gap-5 lg:grid-cols-[1.5fr_1fr]">
        <div className="card-ink relative overflow-hidden p-6 sm:p-7">
          <div className="pattern-geo-dark absolute inset-0 opacity-60" aria-hidden="true" />
          <div className="relative">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="eyebrow text-gold-soft/85">Trip overview</p>
              <span className="chip border border-gold/40 bg-gold/15 text-gold-soft">
                {countdownLabel(trip.startDate)}
              </span>
            </div>
            <h2 className="mt-2 text-2xl text-cream">
              {formatLong(trip.startDate)} → {formatLong(itinerary.dates.departureDate)}
            </h2>
            <div className="mt-4 grid grid-cols-2 gap-4 border-y border-cream/10 py-4 sm:grid-cols-4">
              <Stat dark label="Duration" value={`${itinerary.dates.totalDays} days`} hint={`${itinerary.dates.totalNights} nights`} />
              <Stat dark label="Group" value={group} hint={`${trip.groupSize} traveller${trip.groupSize === 1 ? "" : "s"}`} />
              <Stat dark label="Nights" value={`${trip.nightsMakkah} / ${trip.nightsMadinah}`} hint="Makkah / Madinah" />
              <Stat
                dark
                label="Intercity"
                value={itinerary.dates.transferDate ? "HHR" : "None"}
                hint={itinerary.dates.transferDate ? formatShort(itinerary.dates.transferDate) : "Single city"}
              />
            </div>

            <div className="mt-4 space-y-3">
              {itinerary.dates.stays.map((stay) => {
                const cityProfile = CITY_PROFILES[stay.city];
                const start = itinerary.days.find((d) => d.day === stay.startDay)?.dateISO;
                const end = itinerary.days.find((d) => d.day === stay.startDay + stay.nights - 1)?.dateISO;
                return (
                  <div key={stay.city} className="flex items-start gap-3">
                    <span className="mt-1 grid h-6 w-6 shrink-0 place-items-center rounded-full border border-gold/40 text-[10px] font-bold text-gold-soft">
                      {stay.nights}
                    </span>
                    <div className="min-w-0">
                      <p className="text-[13px] font-semibold text-cream">
                        {cityProfile.label}{" "}
                        <span className="font-normal text-cream/45">
                          · {start ? formatShort(start) : ""} → {end ? formatShort(end) : ""}
                        </span>
                      </p>
                      <p className="truncate text-[11.5px] text-cream/55">
                        {(stay.city === "makkah" ? trip.makkahArea : trip.madinahArea) || "Accommodation area not set"}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            {trip.priorities.length > 0 ? (
              <div className="mt-4 flex flex-wrap gap-1.5 border-t border-cream/10 pt-3">
                <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-cream/40">
                  Priorities
                </span>
                {trip.priorities.map((p) => (
                  <span key={p} className="rounded-full bg-cream/10 px-2 py-0.5 text-[10.5px] text-cream/70">
                    {p}
                  </span>
                ))}
              </div>
            ) : null}
          </div>
        </div>

        <PrayerPanel
          cityLabel={focusProfile.label}
          dateISO={formatMedium(currentDay?.dateISO ?? today)}
          times={times}
          bearing={qibla}
        />
      </section>

      {/* Progress + next actions */}
      <section className="grid gap-5 lg:grid-cols-[0.85fr_1.4fr]">
        <div className="card p-5">
          <p className="eyebrow">Readiness</p>
          <h2 className="mt-1 text-xl text-ink">Where you stand</h2>
          <div className="mt-4 space-y-4">
            {[
              { label: "Setup checklist", value: doneTasks, total: tasks.length, tone: "forest" as const },
              { label: "Umrah rites", value: doneRites, total: RITE_STEPS.length, tone: "gold" as const },
              { label: "Logistics logged", value: confirmed, total: Math.max(bookings.length, 3), tone: "forest" as const },
            ].map((row) => (
              <div key={row.label}>
                <div className="flex items-baseline justify-between">
                  <p className="text-[12px] font-semibold text-ink/75">{row.label}</p>
                  <p className="text-[11.5px] text-ink/50">
                    {row.value}/{row.total}
                  </p>
                </div>
                <div className="mt-1.5">
                  <ProgressBar value={row.value} total={row.total} tone={row.tone} />
                </div>
              </div>
            ))}
          </div>
          <div className="mt-5 rounded-xl bg-mist/70 p-3.5">
            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-fern/70">
              Next fixed appointment
            </p>
            <p className="mt-1 text-[13px] font-semibold text-ink">
              {itinerary.dates.madinahStart
                ? `Raudhah permit · target ${formatShort(itinerary.dates.madinahStart)}`
                : "Umrah rites · first day in Makkah"}
            </p>
            <p className="mt-1 text-[11.5px] leading-relaxed text-ink/55">
              {itinerary.dates.madinahStart
                ? "Book on Nusuk 10 days out and keep the QR permit offline."
                : "Read the ikhlas.com guide end to end before departure."}
            </p>
          </div>
        </div>

        <div className="card p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="eyebrow">Do next</p>
              <h2 className="mt-1 text-xl text-ink">Your shortest path to a smooth trip</h2>
            </div>
            <Link href={`/trips/${trip.id}/setup`} className="btn-ghost text-[12px]">
              Full checklist
            </Link>
          </div>
          <ul className="mt-4 divide-y divide-ink/10">
            {nextActions.length === 0 ? (
              <li className="py-6 text-center text-[13px] text-ink/55">
                Every checklist item is complete. Re-read the rites guide and enjoy the journey.
              </li>
            ) : (
              nextActions.map((task) => (
                <li key={task.id} className="flex items-start gap-3 py-3 first:pt-0">
                  <form action={toggleTaskAction}>
                    <input type="hidden" name="taskId" value={task.id} />
                    <button
                      type="submit"
                      aria-label={`Mark ${task.title} as done`}
                      className="mt-0.5 grid h-5 w-5 place-items-center rounded-md border border-ink/25 text-transparent transition hover:border-fern hover:bg-fern/10"
                    >
                      ✓
                    </button>
                  </form>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <p className="text-[13.5px] font-semibold text-ink">{task.title}</p>
                      <AppChip appKey={task.appKey as AppKey} subtle />
                      <span className="chip bg-gold/15 text-ink/60 ring-gold/30">{task.dueLabel}</span>
                    </div>
                    <p className="mt-0.5 text-[12px] leading-relaxed text-ink/55">{task.detail}</p>
                  </div>
                </li>
              ))
            )}
          </ul>
        </div>
      </section>

      {/* Windows + next days */}
      <section className="grid gap-5 lg:grid-cols-[0.9fr_1.25fr]">
        <div className="card p-5">
          <p className="eyebrow">Booking windows</p>
          <h2 className="mt-1 text-xl text-ink">Dates that decide the trip</h2>
          <ul className="mt-4 space-y-3">
            {itinerary.windows.map((win) => {
              const state = windowStatus(win.dateISO);
              return (
                <li key={win.key} className="border-b border-ink/10 pb-3 last:border-0 last:pb-0">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-[13px] font-semibold text-ink">{win.label}</p>
                      <p className="text-[11px] text-ink/45">
                        {formatMedium(win.dateISO)} · {win.lead}
                      </p>
                    </div>
                    <span className={`chip ring-1 ring-inset ${state.tone}`}>{state.label}</span>
                  </div>
                  <p className="mt-1 text-[11.5px] leading-relaxed text-ink/55">{win.detail}</p>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="space-y-4">
          <SectionHeading
            eyebrow="Coming up"
            title="The next few days"
            right={
              <Link href={`/trips/${trip.id}/plan`} className="btn-ghost text-[12px]">
                Full day-by-day plan
              </Link>
            }
          />
          {previewDays.map((day) => (
            <article key={day.day} className="card p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="grid h-9 w-9 place-items-center rounded-full bg-ink text-[12px] font-bold text-gold-soft">
                    {day.day}
                  </span>
                  <div>
                    <p className="text-[14px] font-semibold text-ink">{day.title}</p>
                    <p className="text-[11px] text-ink/45">
                      {formatMedium(day.dateISO)} · {CITY_PROFILES[day.city].label} · {day.location}
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-1">
                  {day.apps.slice(0, 4).map((key) => (
                    <AppChip key={key} appKey={key} subtle />
                  ))}
                </div>
              </div>
              <p className="mt-2 text-[12px] leading-relaxed text-ink/55">{day.focus}</p>
              <div className="mt-3 grid gap-1.5 sm:grid-cols-2">
                {day.blocks.slice(0, 4).map((block) => (
                  <div key={block.title} className="rounded-lg bg-mist/60 px-2.5 py-1.5">
                    <p className="text-[10px] font-bold uppercase tracking-[0.08em] text-ink/40">
                      {block.time}
                    </p>
                    <p className="text-[11.5px] leading-snug text-ink/70">{block.title}</p>
                  </div>
                ))}
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Bookings + quick links */}
      <section className="grid gap-5 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="card p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="eyebrow">Logistics log</p>
              <h2 className="mt-1 text-xl text-ink">Tickets, permits & transfers</h2>
            </div>
            <Link href={`/trips/${trip.id}/mobility`} className="btn-ghost text-[12px]">
              Manage
            </Link>
          </div>
          {bookings.length === 0 ? (
            <p className="mt-4 text-[12.5px] text-ink/55">
              Nothing logged yet. Add your HHR ticket and Nusuk Raudhah permit in the Mobility tab.
            </p>
          ) : (
            <ul className="mt-4 grid gap-2 sm:grid-cols-2">
              {bookings.slice(0, 4).map((booking) => (
                <li key={booking.id} className="rounded-xl border border-ink/10 bg-white/70 p-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="chip bg-mist text-fern ring-ink/5">{booking.kind.toUpperCase()}</span>
                    <span
                      className={`chip ring-1 ring-inset ${
                        booking.status === "planned"
                          ? "bg-gold/15 text-ink/60 ring-gold/30"
                          : "bg-fern/10 text-fern ring-fern/20"
                      }`}
                    >
                      {booking.status}
                    </span>
                  </div>
                  <p className="mt-1.5 text-[12.5px] font-semibold text-ink">{booking.title}</p>
                  <p className="text-[11px] text-ink/50">
                    {booking.whenText || "Time not set"}
                    {booking.fromPlace ? ` · ${booking.fromPlace}` : ""}
                  </p>
                  {booking.reference ? (
                    <p className="mt-1 font-mono text-[10.5px] text-ink/45">Ref {booking.reference}</p>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="card p-5">
          <p className="eyebrow">Sections</p>
          <h2 className="mt-1 text-xl text-ink">Jump to the plan</h2>
          <ul className="mt-3 divide-y divide-ink/10">
            {QUICK_LINKS.map((link) => (
              <li key={link.href}>
                <Link
                  href={`/trips/${trip.id}/${link.href}`}
                  className="group flex items-center justify-between py-2.5"
                >
                  <span className="text-[13px] font-semibold text-ink group-hover:text-fern">
                    {link.label}
                  </span>
                  <span className="text-[11px] text-ink/40">{link.note} →</span>
                </Link>
              </li>
            ))}
          </ul>
          {trip.notes ? (
            <div className="mt-3 rounded-xl bg-gold/10 p-3 text-[11.5px] leading-relaxed text-ink/70 ring-1 ring-inset ring-gold/25">
              <span className="block text-[9.5px] font-bold uppercase tracking-[0.14em] text-ink/45">
                Your notes
              </span>
              {trip.notes}
            </div>
          ) : null}
        </div>
      </section>
    </main>
  );
}
