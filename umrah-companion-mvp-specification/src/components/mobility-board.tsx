"use client";

import { useMemo, useState } from "react";
import { tx, type Lang } from "@/lib/i18n";
import { recommendMobility, sarToMyr, type MobilityResult } from "@/lib/mobility";
import { places, type Place } from "@/lib/places";
import { riyadhParts } from "@/lib/time";

export function MobilityBoard({
  lang,
  fromId,
  groupSize,
  luggageCount,
  walkingTolerance,
  groupType,
}: {
  lang: Lang;
  fromId: string;
  groupSize: number;
  luggageCount: number;
  walkingTolerance: "low" | "moderate" | "high";
  groupType: string;
}) {
  const [from, setFrom] = useState(fromId);
  const [to, setTo] = useState(fromId === "haram" || fromId.includes("makkah") || fromId.includes("zamzam") || fromId.includes("fairmont") || fromId.includes("conrad") || fromId.includes("hilton-makkah") ? "haram" : "nabawi");
  const [people, setPeople] = useState(groupSize);
  const [bags, setBags] = useState(Math.min(luggageCount, 2));
  const [result, setResult] = useState<MobilityResult | { error: string } | null>(null);

  const grouped = useMemo(() => {
    const cities = ["madinah", "makkah", "jeddah"] as const;
    return cities.map((city) => ({
      city,
      items: places.filter((place) => place.city === city),
    }));
  }, []);

  function run(nextFrom = from, nextTo = to) {
    setResult(
      recommendMobility({
        fromId: nextFrom,
        toId: nextTo,
        groupSize: people,
        luggageCount: bags,
        walkingTolerance,
        groupType,
        hour: riyadhParts().hour,
      }),
    );
  }

  const ok = result && !("error" in result) ? result : null;
  const err = result && "error" in result ? result.error : null;

  return (
    <div className="stack">
      <section className="panel-dark panel">
        <p className="kicker">{tx(lang, "Mobility", "Pergerakan")}</p>
        <h1 className="display m-0 mt-1 text-4xl font-medium">
          {tx(lang, "Which way, before you open another app.", "Jalan mana, sebelum membuka aplikasi lain.")}
        </h1>
        <p className="soft mt-2">
          {tx(
            lang,
            "Walk, Bolt, Careem, the city bus, or the Haramain train. Fares are planning estimates in SAR, with a rough ringgit beside them.",
            "Jalan kaki, Bolt, Careem, bas bandar, atau keretapi Haramain. Tambang ialah anggaran dalam SAR, dengan ringgit kasar di sisinya.",
          )}
        </p>
      </section>

      <form
        className="panel grid-2"
        onSubmit={(event) => {
          event.preventDefault();
          run();
        }}
      >
        <PlaceField label={tx(lang, "From", "Dari")} value={from} onChange={setFrom} groups={grouped} lang={lang} />
        <PlaceField label={tx(lang, "To", "Ke")} value={to} onChange={setTo} groups={grouped} lang={lang} />
        <label className="field">
          <span>{tx(lang, "People", "Orang")}</span>
          <input type="number" min={1} max={12} value={people} onChange={(event) => setPeople(Number(event.target.value))} />
        </label>
        <label className="field">
          <span>{tx(lang, "Bags in hand", "Beg di tangan")}</span>
          <input type="number" min={0} max={8} value={bags} onChange={(event) => setBags(Number(event.target.value))} />
        </label>
        <button className="btn btn-primary" type="submit">
          {tx(lang, "Recommend a way", "Cadang jalan")}
        </button>
      </form>

      {err ? <p className="panel m-0">{err}</p> : null}

      {ok ? (
        <section className="stack">
          <article className="panel-dark panel">
            <p className="kicker">{ok.km < 1 ? `${Math.round(ok.km * 1000)} m` : `${ok.km.toFixed(1)} km`}</p>
            <h2 className="display m-0 mt-1 text-3xl font-medium">{lang === "ms" ? ok.headlineMs : ok.headline}</h2>
            <p className="soft mt-2">{lang === "ms" ? ok.reasonMs : ok.reason}</p>
            {ok.warning ? <p className="mt-2 text-[#f0d0c4]">{lang === "ms" ? ok.warningMs : ok.warning}</p> : null}
          </article>
          {ok.options.map((option) => (
            <article key={option.title} className="panel flex flex-wrap items-start justify-between gap-3">
              <div className="max-w-xl">
                <p className="m-0 font-semibold">
                  {lang === "ms" ? option.titleMs : option.title}
                  {option.primary ? <span className="chip ml-2">{tx(lang, "Recommended", "Disyorkan")}</span> : null}
                </p>
                <p className="muted mt-1 text-sm">{lang === "ms" ? option.noteMs : option.note}</p>
              </div>
              <div className="text-right">
                <strong className="block">{option.sar == null ? "—" : option.sar === 0 ? tx(lang, "Free", "Percuma") : `SAR ${option.sar}`}</strong>
                <span className="muted text-sm">{option.sar ? `≈ RM ${sarToMyr(option.sar)}` : `${option.minutes} min`}</span>
                <a className="btn btn-ghost btn-sm mt-2" href={option.href} target="_blank" rel="noreferrer">
                  {tx(lang, "Open", "Buka")}
                </a>
              </div>
            </article>
          ))}
          <p className="muted text-sm">
            {tx(
              lang,
              "Pins for hotels and stations are planning estimates. Confirm the last door in Google Maps. 1 SAR is shown as about RM 1.22.",
              "Pin hotel dan stesen ialah anggaran. Sahkan pintu terakhir dalam Google Maps. 1 SAR dipaparkan sekitar RM 1.22.",
            )}
          </p>
        </section>
      ) : null}
    </div>
  );
}

function PlaceField({
  label,
  value,
  onChange,
  groups,
  lang,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  groups: { city: string; items: Place[] }[];
  lang: Lang;
}) {
  return (
    <label className="field">
      <span>{label}</span>
      <select value={value} onChange={(event) => onChange(event.target.value)}>
        {groups.map((group) => (
          <optgroup key={group.city} label={group.city}>
            {group.items.map((place) => (
              <option key={place.id} value={place.id}>
                {lang === "ms" ? place.nameMs : place.name}
              </option>
            ))}
          </optgroup>
        ))}
      </select>
    </label>
  );
}
