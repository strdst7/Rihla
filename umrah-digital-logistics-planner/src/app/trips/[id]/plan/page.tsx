import Link from "next/link";
import { notFound } from "next/navigation";
import { AppChip, Callout } from "@/components/ui";
import { CITY_PROFILES } from "@/lib/apps";
import { formatLong, formatMedium } from "@/lib/dates";
import { buildItinerary, type DayKind } from "@/lib/planner";
import { getTrip, toProfile } from "@/lib/trips";

export const dynamic = "force-dynamic";

const KIND_LABEL: Record<DayKind, string> = {
  arrival: "Arrival",
  stay: "Stay day",
  transfer: "Transfer",
  departure: "Departure",
};

const KIND_TONE: Record<DayKind, string> = {
  arrival: "bg-gold/20 text-ink/70 ring-gold/40",
  stay: "bg-mist text-fern ring-ink/10",
  transfer: "bg-fern/10 text-fern ring-fern/25",
  departure: "bg-clay/10 text-clay ring-clay/25",
};

export default async function PlanPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const tripId = Number(id);
  const trip = await getTrip(tripId);
  if (!trip) notFound();

  const itinerary = buildItinerary(toProfile(trip));

  return (
    <main className="mx-auto max-w-7xl space-y-6 px-5 py-8 sm:px-8">
      <div className="card p-5 sm:p-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="eyebrow">Output 02</p>
            <h2 className="mt-1 text-2xl text-ink">Phase-by-phase execution plan</h2>
            <p className="mt-1 max-w-2xl text-[13px] leading-relaxed text-ink/60">
              {itinerary.dates.totalDays} days across {itinerary.dates.stays.length} stay
              {itinerary.dates.stays.length === 1 ? "" : "s"}, generated from your arrival city, dates
              and priorities. Each block names the app to open and what to do in it.
            </p>
          </div>
          <Link href={`/trips/${trip.id}/rites`} className="btn-primary text-[12.5px]">
            Open the Umrah guide →
          </Link>
        </div>

        <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {itinerary.phases.map((phase) => (
            <div key={phase.label} className="rounded-xl border border-ink/10 bg-white/60 px-3 py-2.5">
              <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-ink/40">{phase.when}</p>
              <p className="mt-0.5 text-[12.5px] font-semibold text-ink">{phase.label}</p>
              <p className="mt-0.5 text-[11px] text-ink/50">{phase.city}</p>
              <div className="mt-1.5 flex flex-wrap gap-1">
                {phase.apps.slice(0, 4).map((key) => (
                  <AppChip key={key} appKey={key} subtle />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[0.72fr_1.6fr]">
        <aside className="space-y-4 lg:sticky lg:top-32 lg:self-start">
          <div className="card p-5">
            <p className="eyebrow">Stay sequence</p>
            <ol className="mt-3 space-y-3">
              {itinerary.dates.stays.map((stay) => {
                const start = itinerary.days.find((d) => d.day === stay.startDay);
                const end = itinerary.days.find((d) => d.day === stay.startDay + stay.nights - 1);
                const city = CITY_PROFILES[stay.city];
                return (
                  <li key={stay.city} className="border-l-2 border-gold/50 pl-3">
                    <p className="text-[13.5px] font-semibold text-ink">
                      {city.label} <span className="text-ink/40">{city.arabic}</span>
                    </p>
                    <p className="text-[11px] text-ink/50">
                      {stay.nights} night{stay.nights === 1 ? "" : "s"} ·{" "}
                      {start ? formatMedium(start.dateISO) : ""} → {end ? formatMedium(end.dateISO) : ""}
                    </p>
                    <p className="mt-0.5 text-[11.5px] text-ink/60">
                      {(stay.city === "makkah" ? trip.makkahArea : trip.madinahArea) || "Area not set"}
                    </p>
                  </li>
                );
              })}
            </ol>
            <div className="mt-4 border-t border-ink/10 pt-3">
              <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-ink/40">
                Intercity leg
              </p>
              <p className="mt-1 text-[12px] text-ink/65">
                {itinerary.dates.transferDate
                  ? `HHR · ${formatLong(itinerary.dates.transferDate)}`
                  : "Single-city stay — no intercity transfer needed."}
              </p>
            </div>
          </div>

          <Callout title="How to use this plan">
            Check the day the night before. The fixed appointments are the Raudhah permit and the HHR
            train; everything else moves around prayer times, heat and the group&apos;s energy.
          </Callout>

          <div className="card p-5">
            <p className="eyebrow">Resilience rules</p>
            <ul className="mt-2 space-y-2 text-[12px] leading-relaxed text-ink/65">
              <li>· Keep every ticket screenshot offline — Haram network is busy at peak.</li>
              <li>· Add 30 minutes to any car trip in the last hour before Maghrib.</li>
              <li>· Nominate one &ldquo;apps person&rdquo; per travelling family.</li>
              <li>· If a plan fails, protect the prayer and the permit; move the rest.</li>
            </ul>
          </div>
        </aside>

        <div className="space-y-4">
          {itinerary.days.map((day) => (
            <article key={day.day} className="card overflow-hidden">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-ink/10 bg-mist/40 px-5 py-4">
                <div className="flex items-start gap-3">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-ink font-display text-[15px] font-semibold text-gold-soft">
                    {day.day}
                  </span>
                  <div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className={`chip ring-1 ring-inset ${KIND_TONE[day.kind]}`}>
                        {KIND_LABEL[day.kind]}
                      </span>
                      <span className="chip bg-white text-ink/55 ring-ink/10">
                        {CITY_PROFILES[day.city].label}
                      </span>
                    </div>
                    <h3 className="mt-1 text-[16px] text-ink">{day.title}</h3>
                    <p className="text-[11px] text-ink/45">
                      {formatLong(day.dateISO)} · {day.location}
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-1">
                  {day.apps.map((key) => (
                    <AppChip key={key} appKey={key} subtle />
                  ))}
                </div>
              </div>

              <p className="border-b border-ink/10 px-5 py-2 text-[12px] italic text-ink/55">{day.focus}</p>

              <ol className="divide-y divide-ink/10">
                {day.blocks.map((block) => (
                  <li key={`${day.day}-${block.title}`} className="flex gap-3 px-5 py-3">
                    <div className="w-[86px] shrink-0">
                      <p className="text-[10px] font-bold uppercase tracking-[0.08em] text-ink/40">
                        {block.time}
                      </p>
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <p className="text-[13px] font-semibold text-ink">{block.title}</p>
                        {block.app ? <AppChip appKey={block.app} subtle /> : null}
                      </div>
                      <p className="mt-0.5 text-[12px] leading-relaxed text-ink/60">{block.detail}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </article>
          ))}
        </div>
      </div>
    </main>
  );
}
