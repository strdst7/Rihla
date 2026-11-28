"use client";

import { useState } from "react";
import { useFormStatus } from "react-dom";
import { createTripAction } from "@/app/actions";
import {
  AIRPORT_CITIES,
  CITY_PROFILES,
  GROUP_TYPES,
  PRIORITY_OPTIONS,
} from "@/lib/apps";
import { addDays, formatLong } from "@/lib/dates";

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className="btn-gold w-full sm:w-auto" disabled={pending}>
      {pending ? "Building your plan…" : "Build my companion plan →"}
    </button>
  );
}

export function NewTripForm({ defaultStart }: { defaultStart: string }) {
  const [startDate, setStartDate] = useState(defaultStart);
  const [makkahNights, setMakkahNights] = useState(5);
  const [madinahNights, setMadinahNights] = useState(4);
  const totalNights = makkahNights + madinahNights;
  const checkout = addDays(startDate || defaultStart, totalNights);

  return (
    <form action={createTripAction} className="space-y-5">
      <div>
        <label htmlFor="name" className="field-label">
          Trip name
        </label>
        <input
          id="name"
          name="name"
          className="field"
          placeholder="Family Umrah · Makkah & Madinah"
          maxLength={120}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="groupType" className="field-label">
            Traveller / group type
          </label>
          <select id="groupType" name="groupType" className="field" defaultValue="family">
            {GROUP_TYPES.map((g) => (
              <option key={g.key} value={g.key}>
                {g.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="groupSize" className="field-label">
            Number of travellers
          </label>
          <input
            id="groupSize"
            name="groupSize"
            type="number"
            min={1}
            max={40}
            defaultValue={5}
            className="field"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="arrivalCity" className="field-label">
            Arrival city / airport
          </label>
          <select id="arrivalCity" name="arrivalCity" className="field" defaultValue="jeddah">
            {AIRPORT_CITIES.map((c) => (
              <option key={c.key} value={c.key}>
                {c.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="departureCity" className="field-label">
            Departure city / airport
          </label>
          <select id="departureCity" name="departureCity" className="field" defaultValue="jeddah">
            {AIRPORT_CITIES.map((c) => (
              <option key={c.key} value={c.key}>
                {c.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor="startDate" className="field-label">
            Start date
          </label>
          <input
            id="startDate"
            name="startDate"
            type="date"
            className="field"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            required
          />
        </div>
        <div>
          <label htmlFor="nightsMakkah" className="field-label">
            Nights in Makkah
          </label>
          <input
            id="nightsMakkah"
            name="nightsMakkah"
            type="number"
            min={0}
            max={20}
            className="field"
            value={makkahNights}
            onChange={(e) => setMakkahNights(Number(e.target.value))}
          />
        </div>
        <div>
          <label htmlFor="nightsMadinah" className="field-label">
            Nights in Madinah
          </label>
          <input
            id="nightsMadinah"
            name="nightsMadinah"
            type="number"
            min={0}
            max={20}
            className="field"
            value={madinahNights}
            onChange={(e) => setMadinahNights(Number(e.target.value))}
          />
        </div>
      </div>

      <div className="rounded-xl border border-gold/40 bg-gold/10 px-3.5 py-2.5 text-[12px] text-ink/75">
        <span className="font-semibold text-ink">{totalNights + 1} days</span> · {totalNights}{" "}
        nights · check-out <span className="font-semibold text-ink">{formatLong(checkout)}</span>{" "}
        <span className="text-ink/50">(Riyadh time)</span>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="makkahArea" className="field-label">
            Makkah accommodation area
          </label>
          <input
            id="makkahArea"
            name="makkahArea"
            list="makkah-areas"
            className="field"
            placeholder="e.g. Jabal Omar"
          />
          <datalist id="makkah-areas">
            {CITY_PROFILES.makkah.areas.map((area) => (
              <option key={area} value={area} />
            ))}
          </datalist>
        </div>
        <div>
          <label htmlFor="madinahArea" className="field-label">
            Madinah accommodation area
          </label>
          <input
            id="madinahArea"
            name="madinahArea"
            list="madinah-areas"
            className="field"
            placeholder="e.g. Central Markaziyah"
          />
          <datalist id="madinah-areas">
            {CITY_PROFILES.madinah.areas.map((area) => (
              <option key={area} value={area} />
            ))}
          </datalist>
        </div>
      </div>

      <div>
        <p className="field-label">Key priorities</p>
        <div className="flex flex-wrap gap-2">
          {PRIORITY_OPTIONS.map((priority) => (
            <label
              key={priority}
              className="cursor-pointer rounded-full border border-ink/15 bg-white/70 px-3 py-1.5 text-[12px] font-medium text-ink/75 transition has-[:checked]:border-fern has-[:checked]:bg-fern has-[:checked]:text-cream"
            >
              <input
                type="checkbox"
                name="priorities"
                value={priority}
                defaultChecked={priority === "Raudhah permit timing"}
                className="sr-only"
              />
              {priority}
            </label>
          ))}
        </div>
      </div>

      <div>
        <label htmlFor="notes" className="field-label">
          Anything the planner should know?
        </label>
        <textarea
          id="notes"
          name="notes"
          rows={3}
          maxLength={600}
          className="field"
          placeholder="Elderly parents, wheelchair, small children, dietary needs, preferred train times…"
        />
      </div>

      <div className="flex flex-col items-start gap-3 border-t border-ink/10 pt-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[11.5px] leading-relaxed text-ink/55">
          You will land on your setup checklist. Everything is saved and editable.
        </p>
        <SubmitButton />
      </div>
    </form>
  );
}
