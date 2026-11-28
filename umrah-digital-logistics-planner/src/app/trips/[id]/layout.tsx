import type { ReactNode } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { TripTabs } from "@/components/trip-tabs";
import { getTrip, toProfile } from "@/lib/trips";
import { GROUP_TYPES, type StayCity } from "@/lib/apps";
import { countdownLabel, diffDays, formatMedium, todayISO } from "@/lib/dates";
import { tripDates } from "@/lib/planner";

export const dynamic = "force-dynamic";

export default async function TripLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const tripId = Number(id);
  if (!Number.isFinite(tripId)) notFound();
  const trip = await getTrip(tripId);
  if (!trip) notFound();

  const profile = toProfile(trip);
  const dates = tripDates(profile);
  const group = GROUP_TYPES.find((g) => g.key === trip.groupType)?.label ?? "Group";
  const sequence = dates.stays
    .map((stay) => `${stay.city === "makkah" ? "Makkah" : "Madinah"} ${stay.nights}n`)
    .join(" → ");
  const phase = diffDays(todayISO(), trip.startDate);
  const inTrip = phase <= 0 && diffDays(todayISO(), dates.departureDate) >= 0;

  return (
    <div className="min-h-screen">
      <div className="border-b border-ink/10 bg-mist/50">
        <div className="mx-auto flex max-w-7xl flex-wrap items-end justify-between gap-4 px-5 pb-5 pt-8 sm:px-8">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Link href="/" className="text-[11px] font-semibold text-fern hover:underline">
                ← Plan console
              </Link>
              <span className="text-ink/25">/</span>
              <span className="chip bg-white text-ink/60 ring-ink/10">{group}</span>
              <span className="chip bg-white text-ink/60 ring-ink/10">
                {trip.groupSize} traveller{trip.groupSize === 1 ? "" : "s"}
              </span>
              {inTrip ? (
                <span className="chip bg-fern text-cream ring-fern">Travelling now</span>
              ) : (
                <span className="chip bg-gold/20 text-ink/70 ring-gold/30">
                  {countdownLabel(trip.startDate)}
                </span>
              )}
            </div>
            <h1 className="mt-2 text-[clamp(1.6rem,3vw,2.25rem)] leading-tight text-ink">
              {trip.name}
            </h1>
            <p className="mt-1 text-[12.5px] text-ink/55">
              {formatMedium(trip.startDate)} → {formatMedium(dates.departureDate)} · {sequence} ·{" "}
              arrive {trip.arrivalCity} / depart {trip.departureCity}
            </p>
          </div>
          <div className="flex flex-wrap gap-2 text-[12px]">
            {(["makkah", "madinah"] as StayCity[]).map((city) => (
              <div
                key={city}
                className="rounded-xl border border-ink/10 bg-white/70 px-3 py-2 text-[11.5px] text-ink/65"
              >
                <span className="block text-[9.5px] font-bold uppercase tracking-[0.14em] text-ink/40">
                  {city === "makkah" ? "Makkah base" : "Madinah base"}
                </span>
                {(city === "makkah" ? trip.makkahArea : trip.madinahArea) || "Area not set"}
              </div>
            ))}
          </div>
        </div>
      </div>

      <TripTabs tripId={trip.id} />
      {children}
    </div>
  );
}
