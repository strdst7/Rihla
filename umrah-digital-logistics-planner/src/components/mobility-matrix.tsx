"use client";

import { useState } from "react";
import { useFormStatus } from "react-dom";
import { addBookingAction } from "@/app/trips/[id]/actions";
import { APP_BY_KEY, type AppKey } from "@/lib/apps";
import {
  CITY_LABELS,
  MODE_META,
  PURPOSE_LABELS,
  rankMobility,
  type MobilityCity,
  type MobilityPurpose,
} from "@/lib/mobility";

const PURPOSES: MobilityPurpose[] = ["haram", "ziarah", "shopping", "dining", "airport", "station", "city"];

function SaveLegButton() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className="btn-gold w-full text-[12px] sm:w-auto" disabled={pending}>
      {pending ? "Saving…" : "Save this leg to the trip log"}
    </button>
  );
}

function appLink(app: AppKey | null) {
  if (!app) return null;
  const info = APP_BY_KEY[app];
  return { label: info.name, url: info.url };
}

export function MobilityMatrix({ tripId }: { tripId: number }) {
  const [city, setCity] = useState<MobilityCity>("makkah");
  const [distanceKm, setDistanceKm] = useState(4);
  const [travellers, setTravellers] = useState(5);
  const [luggage, setLuggage] = useState(0);
  const [purpose, setPurpose] = useState<MobilityPurpose>("haram");
  const [mobilityLimited, setMobilityLimited] = useState(true);
  const [peak, setPeak] = useState(true);
  const [when, setWhen] = useState("Next leg");

  const result = rankMobility({ city, distanceKm, travellers, luggage, purpose, mobilityLimited, peak });
  const best = result.recommendation;
  const link = appLink(best.app);

  return (
    <div className="grid gap-5 lg:grid-cols-[0.92fr_1.28fr]">
      <div className="card p-5">
        <p className="eyebrow">Decision inputs</p>
        <h2 className="mt-1 text-xl text-ink">Describe the leg</h2>
        <p className="mt-1 text-[12px] leading-relaxed text-ink/55">
          The matrix scores all five modes instantly and updates the verdict as you change a field.
        </p>

        <div className="mt-4 space-y-3.5">
          <div>
            <label htmlFor="mx-city" className="field-label">
              Corridor
            </label>
            <select
              id="mx-city"
              className="field"
              value={city}
              onChange={(e) => setCity(e.target.value as MobilityCity)}
            >
              {(Object.keys(CITY_LABELS) as MobilityCity[]).map((key) => (
                <option key={key} value={key}>
                  {CITY_LABELS[key]}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="mx-purpose" className="field-label">
              Destination type
            </label>
            <select
              id="mx-purpose"
              className="field"
              value={purpose}
              onChange={(e) => setPurpose(e.target.value as MobilityPurpose)}
            >
              {PURPOSES.map((key) => (
                <option key={key} value={key}>
                  {PURPOSE_LABELS[key]}
                </option>
              ))}
            </select>
          </div>

          <div>
            <div className="flex items-baseline justify-between">
              <label htmlFor="mx-distance" className="field-label mb-0">
                Distance
              </label>
              <span className="text-[12px] font-semibold text-ink">{distanceKm} km</span>
            </div>
            <input
              id="mx-distance"
              type="range"
              min={0.5}
              max={450}
              step={0.5}
              value={distanceKm}
              onChange={(e) => setDistanceKm(Number(e.target.value))}
              className="mt-2 w-full accent-fern"
            />
            <div className="mt-1 flex justify-between text-[10px] text-ink/40">
              <span>Haram ring</span>
              <span>City</span>
              <span>Intercity</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="mx-travellers" className="field-label">
                Travellers
              </label>
              <input
                id="mx-travellers"
                type="number"
                min={1}
                max={20}
                className="field"
                value={travellers}
                onChange={(e) => setTravellers(Number(e.target.value))}
              />
            </div>
            <div>
              <label htmlFor="mx-luggage" className="field-label">
                Large bags
              </label>
              <input
                id="mx-luggage"
                type="number"
                min={0}
                max={8}
                className="field"
                value={luggage}
                onChange={(e) => setLuggage(Number(e.target.value))}
              />
            </div>
          </div>

          <div className="space-y-2 rounded-xl bg-mist/60 p-3">
            {[
              {
                label: "Elderly pilgrim / wheelchair / small children",
                value: mobilityLimited,
                set: setMobilityLimited,
              },
              { label: "Peak prayer-time congestion", value: peak, set: setPeak },
            ].map((toggle) => (
              <label key={toggle.label} className="flex cursor-pointer items-center justify-between gap-3">
                <span className="text-[12px] text-ink/70">{toggle.label}</span>
                <input
                  type="checkbox"
                  checked={toggle.value}
                  onChange={(e) => toggle.set(e.target.checked)}
                  className="h-4 w-4 shrink-0 accent-fern"
                />
              </label>
            ))}
          </div>

          <div className="rounded-xl bg-gold/10 p-3 text-[11px] leading-relaxed text-ink/65 ring-1 ring-inset ring-gold/25">
            <span className="block text-[9.5px] font-bold uppercase tracking-[0.14em] text-ink/45">
              Estimation note
            </span>
            Fares and ETAs are indicative planning ranges. Confirm live pricing in Careem / Bolt and
            the timetable in HHR / MakkahBus / MadinahBus before committing.
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <div className="card-ink relative overflow-hidden p-5">
          <div className="pattern-geo-dark absolute inset-0 opacity-50" aria-hidden="true" />
          <div className="relative">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <p className="eyebrow text-gold-soft/85">Recommended now</p>
                <h3 className="mt-1 text-2xl text-cream">{best.label}</h3>
                <p className="text-[12px] text-cream/55">{result.headline}</p>
              </div>
              <div className="text-right">
                <p className="font-display text-3xl text-gold-soft">{best.score}</p>
                <p className="text-[9.5px] uppercase tracking-[0.14em] text-cream/45">fit score</p>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3 border-y border-cream/10 py-3 sm:grid-cols-4">
              {[
                ["Door to door", best.eta],
                ["Est. fare", best.cost],
                ["Group", `${travellers} pax`],
                ["Bags", luggage === 0 ? "None" : `${luggage}`],
              ].map(([label, value]) => (
                <div key={label}>
                  <p className="text-[9.5px] uppercase tracking-[0.1em] text-cream/40">{label}</p>
                  <p className="text-[12px] font-semibold text-cream">{value}</p>
                </div>
              ))}
            </div>

            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              <ul className="space-y-1">
                {best.reasons.map((reason) => (
                  <li key={reason} className="flex gap-1.5 text-[11.5px] leading-relaxed text-cream/75">
                    <span className="text-gold-soft">✓</span>
                    {reason}
                  </li>
                ))}
              </ul>
              <ul className="space-y-1">
                {best.cautions.map((caution) => (
                  <li key={caution} className="flex gap-1.5 text-[11.5px] leading-relaxed text-cream/55">
                    <span className="text-clay">!</span>
                    {caution}
                  </li>
                ))}
              </ul>
            </div>

            <form action={addBookingAction} className="mt-4 space-y-2.5 border-t border-cream/10 pt-3">
              <input type="hidden" name="tripId" value={tripId} />
              <input type="hidden" name="kind" value={best.mode === "hhr" ? "hhr" : best.mode === "delivery" ? "ride" : "ride"} />
              <input type="hidden" name="provider" value={best.label} />
              <input
                type="hidden"
                name="title"
                value={`${best.label} · ${PURPOSE_LABELS[purpose]}${best.mode === "delivery" ? " (delivery)" : ""}`}
              />
              <input type="hidden" name="whenText" value={when} />
              <input type="hidden" name="fromPlace" value={`${CITY_LABELS[city]} · ${distanceKm} km`} />
              <input type="hidden" name="toPlace" value={PURPOSE_LABELS[purpose]} />
              <input type="hidden" name="notes" value={`${best.eta} · ${best.cost} · score ${best.score}/100`} />
              <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
                <div className="flex-1">
                  <label htmlFor="mx-when" className="mb-1 block text-[9.5px] font-bold uppercase tracking-[0.14em] text-cream/45">
                    When (day / time)
                  </label>
                  <input
                    id="mx-when"
                    value={when}
                    onChange={(e) => setWhen(e.target.value)}
                    className="w-full rounded-lg border border-cream/20 bg-cream/10 px-2.5 py-1.5 text-[12px] text-cream outline-none placeholder:text-cream/30 focus:border-gold"
                    placeholder="Day 3 · after Dhuhr"
                  />
                </div>
                <SaveLegButton />
              </div>
            </form>

            {link ? (
              <a
                href={link.url}
                target="_blank"
                rel="noreferrer noopener"
                className="mt-2 inline-block text-[11px] font-semibold text-gold-soft underline decoration-gold-soft/30 underline-offset-2"
              >
                Open {link.label} ↗
              </a>
            ) : null}
          </div>
        </div>

        <div className="card p-5">
          <div className="flex items-center justify-between">
            <p className="eyebrow">Full ranking</p>
            <span className="text-[10.5px] text-ink/40">5 modes scored</span>
          </div>
          <ul className="mt-3 space-y-2.5">
            {result.options.map((option, index) => {
              const meta = MODE_META[option.mode];
              return (
                <li key={option.mode} className="rounded-xl border border-ink/10 bg-white/60 p-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="grid h-7 w-7 place-items-center rounded-full bg-mist text-[13px]">
                        {meta.glyph}
                      </span>
                      <div>
                        <p className="text-[13px] font-semibold text-ink">
                          {option.label}
                          {index === 0 ? (
                            <span className="ml-1.5 chip bg-fern text-cream ring-fern">recommended</span>
                          ) : null}
                        </p>
                        <p className="text-[10.5px] text-ink/45">{meta.blurb}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-[12px] font-semibold text-ink">{option.cost}</p>
                      <p className="text-[10.5px] text-ink/45">{option.eta}</p>
                    </div>
                  </div>
                  <div className="mt-2 flex items-center gap-2">
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-ink/10">
                      <div
                        className={`h-full rounded-full ${
                          option.rating === "Best fit"
                            ? "bg-fern"
                            : option.rating === "Strong alternative"
                              ? "bg-gold"
                              : option.rating === "Workable"
                                ? "bg-sage"
                                : "bg-clay/60"
                        }`}
                        style={{ width: `${option.score}%` }}
                      />
                    </div>
                    <span className="w-16 text-right text-[10px] uppercase tracking-[0.08em] text-ink/40">
                      {option.rating}
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </div>
  );
}
