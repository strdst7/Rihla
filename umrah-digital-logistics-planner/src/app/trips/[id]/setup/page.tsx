import Link from "next/link";
import { notFound } from "next/navigation";
import { AppChip, Callout, ProgressBar, SectionHeading } from "@/components/ui";
import { deleteTripAction } from "@/app/actions";
import { toggleTaskAction, updateTripAction } from "@/app/trips/[id]/actions";
import {
  AIRPORT_CITIES,
  APPS,
  CITY_PROFILES,
  GROUP_TYPES,
  PRIORITY_OPTIONS,
  type AppKey,
} from "@/lib/apps";
import { formatMedium } from "@/lib/dates";
import { buildItinerary, TASK_PHASES } from "@/lib/planner";
import { getTrip, getTripTasks, toProfile } from "@/lib/trips";

export const dynamic = "force-dynamic";

export default async function SetupPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const tripId = Number(id);
  const trip = await getTrip(tripId);
  if (!trip) notFound();

  const tasks = await getTripTasks(tripId);
  const profile = toProfile(trip);
  const itinerary = buildItinerary(profile);
  const done = tasks.filter((t) => t.done).length;

  const grouped = TASK_PHASES.map((phase) => ({
    phase,
    tasks: tasks.filter((t) => t.phase === phase),
  })).filter((group) => group.tasks.length > 0);

  const appReadiness = APPS.map((app) => {
    const appTasks = tasks.filter((t) => t.appKey === app.key);
    const appDone = appTasks.filter((t) => t.done).length;
    return { app, total: appTasks.length, done: appDone };
  });

  const departureDate = itinerary.dates.departureDate;

  return (
    <main className="mx-auto max-w-7xl space-y-6 px-5 py-8 sm:px-8">
      <div className="grid gap-5 lg:grid-cols-[1.6fr_1fr]">
        <div className="card p-5 sm:p-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="eyebrow">Output 01</p>
              <h2 className="mt-1 text-2xl text-ink">Pre-departure setup checklist</h2>
              <p className="mt-1 text-[13px] text-ink/60">
                {tasks.length} tasks generated for this trip · install, verify and book before you fly.
              </p>
            </div>
            <div className="min-w-[160px]">
              <div className="flex items-baseline justify-between">
                <span className="text-[11px] font-semibold text-ink/50">Complete</span>
                <span className="text-[13px] font-semibold text-ink">
                  {done}/{tasks.length}
                </span>
              </div>
              <div className="mt-1.5">
                <ProgressBar value={done} total={tasks.length} />
              </div>
            </div>
          </div>

          <div className="mt-4 grid gap-2 sm:grid-cols-3">
            <div className="rounded-xl bg-mist/70 px-3 py-2">
              <p className="text-[9.5px] font-bold uppercase tracking-[0.14em] text-ink/40">Check-in</p>
              <p className="text-[12.5px] font-semibold text-ink">{formatMedium(trip.startDate)}</p>
            </div>
            <div className="rounded-xl bg-mist/70 px-3 py-2">
              <p className="text-[9.5px] font-bold uppercase tracking-[0.14em] text-ink/40">Check-out</p>
              <p className="text-[12.5px] font-semibold text-ink">{formatMedium(departureDate)}</p>
            </div>
            <div className="rounded-xl bg-gold/15 px-3 py-2 ring-1 ring-inset ring-gold/25">
              <p className="text-[9.5px] font-bold uppercase tracking-[0.14em] text-ink/45">
                Raudhah target
              </p>
              <p className="text-[12.5px] font-semibold text-ink">
                {itinerary.dates.madinahStart ? formatMedium(itinerary.dates.madinahStart) : "—"}
              </p>
            </div>
          </div>
        </div>

        <div className="card-ink p-5">
          <p className="eyebrow text-gold-soft/85">App readiness</p>
          <p className="mt-1 text-[15px] font-semibold text-cream">Configuration coverage</p>
          <ul className="mt-3 space-y-2">
            {appReadiness.map(({ app, total, done: appDone }) => (
              <li key={app.key}>
                <div className="flex items-center justify-between text-[11.5px]">
                  <span className="text-cream/80">
                    {app.glyph} {app.name}
                  </span>
                  <span className="text-cream/45">
                    {appDone}/{total}
                  </span>
                </div>
                <div className="mt-1 h-1 w-full overflow-hidden rounded-full bg-cream/15">
                  <div
                    className="h-full rounded-full bg-gold"
                    style={{ width: `${total > 0 ? Math.round((appDone / total) * 100) : 0}%` }}
                  />
                </div>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-[10.5px] leading-relaxed text-cream/45">
            Tasks are generated from your dates, stay order and group profile. Toggle them as you go —
            state is saved to your trip.
          </p>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.55fr_1fr]">
        <div className="space-y-5">
          {grouped.map((group, index) => {
            const groupDone = group.tasks.filter((t) => t.done).length;
            return (
              <section key={group.phase} className="card overflow-hidden">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ink/10 bg-mist/50 px-5 py-3">
                  <div className="flex items-center gap-2.5">
                    <span className="grid h-6 w-6 place-items-center rounded-full bg-ink text-[10.5px] font-bold text-gold-soft">
                      {index + 1}
                    </span>
                    <div>
                      <p className="text-[13.5px] font-semibold text-ink">{group.phase}</p>
                      <p className="text-[10.5px] text-ink/45">
                        {group.phase === "Before you fly"
                          ? `D-30 → D-1 before ${formatMedium(trip.startDate)}`
                          : group.phase === "Arrival day"
                            ? formatMedium(trip.startDate)
                            : group.phase === "Departure day"
                              ? formatMedium(departureDate)
                              : "During your stay"}
                      </p>
                    </div>
                  </div>
                  <span className="chip bg-white text-ink/55 ring-ink/10">
                    {groupDone}/{group.tasks.length} done
                  </span>
                </div>
                <ul className="divide-y divide-ink/10">
                  {group.tasks.map((task) => (
                    <li key={task.id} className={`flex gap-3 px-5 py-3.5 ${task.done ? "bg-fern/[0.04]" : ""}`}>
                      <form action={toggleTaskAction} className="pt-0.5">
                        <input type="hidden" name="taskId" value={task.id} />
                        <button
                          type="submit"
                          aria-label={task.done ? `Mark ${task.title} as not done` : `Mark ${task.title} as done`}
                          className={`grid h-5 w-5 place-items-center rounded-md border text-[11px] transition ${
                            task.done
                              ? "border-fern bg-fern text-cream"
                              : "border-ink/25 text-transparent hover:border-fern hover:bg-fern/10"
                          }`}
                        >
                          ✓
                        </button>
                      </form>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <p
                            className={`text-[13.5px] font-semibold ${
                              task.done ? "text-ink/45 line-through" : "text-ink"
                            }`}
                          >
                            {task.title}
                          </p>
                          <AppChip appKey={task.appKey as AppKey} subtle />
                          <span className="chip bg-gold/15 text-ink/60 ring-gold/30">{task.dueLabel}</span>
                        </div>
                        <p className="mt-1 text-[12px] leading-relaxed text-ink/55">{task.detail}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>

        <div className="space-y-5">
          <Callout title="Why order matters">
            Nusuk permits and HHR seats are released on their own schedule. Lock those two first — the
            rest of the checklist is flexible. Keep every pilgrim&apos;s passport and visa copy in one
            offline folder before you leave home.
          </Callout>

          <div className="card p-5">
            <p className="eyebrow">Trip settings</p>
            <h2 className="mt-1 text-xl text-ink">Edit the plan inputs</h2>
            <p className="mt-1 text-[12px] text-ink/55">
              Changing dates or stay order immediately regenerates the day-by-day plan and booking
              windows. Existing checklist ticks are kept.
            </p>

            <details className="group mt-3">
              <summary className="btn-ghost w-full cursor-pointer list-none text-center">
                Open trip settings
              </summary>
              <form action={updateTripAction} className="mt-4 space-y-3.5">
                <input type="hidden" name="tripId" value={trip.id} />
                <div>
                  <label htmlFor="edit-name" className="field-label">
                    Trip name
                  </label>
                  <input id="edit-name" name="name" defaultValue={trip.name} className="field" required />
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label htmlFor="edit-group" className="field-label">
                      Group type
                    </label>
                    <select id="edit-group" name="groupType" defaultValue={trip.groupType} className="field">
                      {GROUP_TYPES.map((g) => (
                        <option key={g.key} value={g.key}>
                          {g.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="edit-size" className="field-label">
                      Travellers
                    </label>
                    <input
                      id="edit-size"
                      name="groupSize"
                      type="number"
                      min={1}
                      max={40}
                      defaultValue={trip.groupSize}
                      className="field"
                    />
                  </div>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label htmlFor="edit-arrival" className="field-label">
                      Arrival city
                    </label>
                    <select
                      id="edit-arrival"
                      name="arrivalCity"
                      defaultValue={trip.arrivalCity}
                      className="field"
                    >
                      {AIRPORT_CITIES.map((c) => (
                        <option key={c.key} value={c.key}>
                          {c.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="edit-departure" className="field-label">
                      Departure city
                    </label>
                    <select
                      id="edit-departure"
                      name="departureCity"
                      defaultValue={trip.departureCity}
                      className="field"
                    >
                      {AIRPORT_CITIES.map((c) => (
                        <option key={c.key} value={c.key}>
                          {c.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="grid gap-3 sm:grid-cols-3">
                  <div>
                    <label htmlFor="edit-start" className="field-label">
                      Start date
                    </label>
                    <input
                      id="edit-start"
                      name="startDate"
                      type="date"
                      defaultValue={trip.startDate}
                      className="field"
                      required
                    />
                  </div>
                  <div>
                    <label htmlFor="edit-makkah" className="field-label">
                      Makkah nights
                    </label>
                    <input
                      id="edit-makkah"
                      name="nightsMakkah"
                      type="number"
                      min={0}
                      max={20}
                      defaultValue={trip.nightsMakkah}
                      className="field"
                    />
                  </div>
                  <div>
                    <label htmlFor="edit-madinah" className="field-label">
                      Madinah nights
                    </label>
                    <input
                      id="edit-madinah"
                      name="nightsMadinah"
                      type="number"
                      min={0}
                      max={20}
                      defaultValue={trip.nightsMadinah}
                      className="field"
                    />
                  </div>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label htmlFor="edit-makkah-area" className="field-label">
                      Makkah area
                    </label>
                    <input
                      id="edit-makkah-area"
                      name="makkahArea"
                      defaultValue={trip.makkahArea}
                      list="edit-makkah-areas"
                      className="field"
                    />
                    <datalist id="edit-makkah-areas">
                      {CITY_PROFILES.makkah.areas.map((a) => (
                        <option key={a} value={a} />
                      ))}
                    </datalist>
                  </div>
                  <div>
                    <label htmlFor="edit-madinah-area" className="field-label">
                      Madinah area
                    </label>
                    <input
                      id="edit-madinah-area"
                      name="madinahArea"
                      defaultValue={trip.madinahArea}
                      list="edit-madinah-areas"
                      className="field"
                    />
                    <datalist id="edit-madinah-areas">
                      {CITY_PROFILES.madinah.areas.map((a) => (
                        <option key={a} value={a} />
                      ))}
                    </datalist>
                  </div>
                </div>
                <div>
                  <p className="field-label">Priorities</p>
                  <div className="flex flex-wrap gap-1.5">
                    {PRIORITY_OPTIONS.map((p) => (
                      <label
                        key={p}
                        className="cursor-pointer rounded-full border border-ink/15 bg-white px-2.5 py-1 text-[11px] text-ink/70 transition has-[:checked]:border-fern has-[:checked]:bg-fern has-[:checked]:text-cream"
                      >
                        <input
                          type="checkbox"
                          name="priorities"
                          value={p}
                          defaultChecked={trip.priorities.includes(p)}
                          className="sr-only"
                        />
                        {p}
                      </label>
                    ))}
                  </div>
                </div>
                <div>
                  <label htmlFor="edit-notes" className="field-label">
                    Notes
                  </label>
                  <textarea
                    id="edit-notes"
                    name="notes"
                    rows={3}
                    defaultValue={trip.notes}
                    className="field"
                  />
                </div>
                <button type="submit" className="btn-primary w-full">
                  Save & regenerate plan
                </button>
              </form>
            </details>
          </div>

          <div className="card p-5">
            <p className="eyebrow">Housekeeping</p>
            <p className="mt-1 text-[12px] leading-relaxed text-ink/55">
              Delete this trip and every checklist item, rite tick and booking attached to it. This
              cannot be undone.
            </p>
            <form action={deleteTripAction} className="mt-3">
              <input type="hidden" name="tripId" value={trip.id} />
              <button
                type="submit"
                className="btn w-full border border-clay/30 text-clay hover:bg-clay/10"
              >
                Delete this trip
              </button>
            </form>
            <Link href="/" className="mt-3 block text-center text-[11.5px] font-semibold text-fern hover:underline">
              ← Back to the plan console
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}


