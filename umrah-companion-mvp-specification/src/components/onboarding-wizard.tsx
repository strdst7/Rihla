"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { createJourney } from "@/lib/actions";
import { tx, type Lang } from "@/lib/i18n";
import { hotelsIn } from "@/lib/places";
import type { JourneyInput } from "@/lib/planner";
import { addDays, nightsBetween } from "@/lib/time";

const errors: Record<string, { en: string; ms: string }> = {
  name: { en: "Add the name you want on the plan.", ms: "Tambah nama yang anda mahu pada pelan." },
  group: { en: "Check the group size.", ms: "Semak saiz kumpulan." },
  dates: { en: "Departure has to be after arrival.", ms: "Tarikh pulang mesti selepas tiba." },
  span: { en: "Plan between 1 and 30 nights.", ms: "Rancang antara 1 hingga 30 malam." },
  nights: { en: "Makkah and Madinah nights need to add up to the trip.", ms: "Malam Makkah dan Madinah perlu cukup untuk keseluruhan perjalanan." },
  order: { en: "Give the arrival city at least one night.", ms: "Beri bandar ketibaan sekurang-kurangnya satu malam." },
};

export function OnboardingWizard({ today }: { today: string }) {
  const [step, setStep] = useState(0);
  const [lang, setLang] = useState<Lang>("en");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [form, setForm] = useState<JourneyInput>({
    name: "",
    groupType: "family",
    groupSize: 4,
    arrivalCity: "madinah",
    departureCity: "jeddah",
    startDate: today,
    endDate: addDays(today, 9),
    madinahNights: 3,
    makkahNights: 6,
    madinahHotelId: "anwar-movenpick",
    makkahHotelId: "pullman-zamzam",
    luggageCount: 2,
    walkingTolerance: "moderate",
    largeText: false,
    language: "en",
  });

  const total = useMemo(() => nightsBetween(form.startDate, form.endDate), [form.startDate, form.endDate]);

  function patch(partial: Partial<JourneyInput>) {
    setForm((current) => ({ ...current, ...partial }));
  }

  function setDates(startDate: string, endDate: string) {
    const nights = nightsBetween(startDate, endDate);
    const madinahNights = Math.min(form.madinahNights, Math.max(0, nights));
    patch({ startDate, endDate, madinahNights, makkahNights: Math.max(0, nights - madinahNights) });
  }

  function setMadinah(nights: number) {
    const madinahNights = Math.min(Math.max(0, nights), total);
    patch({ madinahNights, makkahNights: total - madinahNights });
  }

  async function finish() {
    setPending(true);
    setError("");
    const result = await createJourney({ ...form, language: lang, largeText: form.largeText || form.groupType === "elderly" });
    if (result?.error) {
      setError(errors[result.error]?.[lang] ?? result.error);
      setPending(false);
    }
  }

  const groups = [
    { id: "solo", en: "Solo", ms: "Bersendirian", note: { en: "First Umrah, one pair of feet.", ms: "Umrah pertama, sepasang kaki." } },
    { id: "family", en: "Family", ms: "Keluarga", note: { en: "Children, parents, one meeting point.", ms: "Anak, ibu bapa, satu tempat jumpa." } },
    { id: "elderly", en: "Elderly", ms: "Warga emas", note: { en: "Large type, shorter walks, earlier departures.", ms: "Tulisan besar, jalan singkat, keluar lebih awal." } },
    { id: "group", en: "Group", ms: "Kumpulan", note: { en: "A jemaah that still needs one calm list.", ms: "Jemaah yang tetap perlukan satu senarai tenang." } },
  ] as const;

  return (
    <main className="landing-wrap stack py-6">
      <header className="flex items-center justify-between">
        <Link href="/" className="display text-3xl no-underline">
          Rihlah
        </Link>
        <button className="btn btn-ghost btn-sm" type="button" onClick={() => setLang(lang === "en" ? "ms" : "en")}>
          {lang === "en" ? "Bahasa Melayu" : "English"}
        </button>
      </header>
      <p className="kicker">{tx(lang, `Step ${step + 1} of 4`, `Langkah ${step + 1} daripada 4`)}</p>
      <div className="h-1 overflow-hidden rounded-full bg-sand-deep">
        <div className="h-full bg-emerald" style={{ width: `${((step + 1) / 4) * 100}%` }} />
      </div>

      {step === 0 ? (
        <section className="stack">
          <h1 className="display m-0 text-4xl font-medium">{tx(lang, "Who is making this journey?", "Siapa yang membuat perjalanan ini?")}</h1>
          <label className="field">
            <span>{tx(lang, "Name on the plan", "Nama pada pelan")}</span>
            <input value={form.name} onChange={(event) => patch({ name: event.target.value })} placeholder="Aisyah Rahman" />
          </label>
          <div className="grid-2">
            {groups.map((group) => (
              <button
                key={group.id}
                type="button"
                className={`panel text-left ${form.groupType === group.id ? "ring-2 ring-emerald" : ""}`}
                onClick={() => patch({ groupType: group.id, largeText: group.id === "elderly" ? true : form.largeText, groupSize: group.id === "solo" ? 1 : form.groupSize })}
              >
                <strong>{group[lang]}</strong>
                <span className="muted mt-1 block text-sm">{group.note[lang]}</span>
              </button>
            ))}
          </div>
        </section>
      ) : null}

      {step === 1 ? (
        <section className="stack">
          <h1 className="display m-0 text-4xl font-medium">{tx(lang, "How does the group move?", "Bagaimana kumpulan bergerak?")}</h1>
          <div className="grid-2">
            <label className="field">
              <span>{tx(lang, "People", "Orang")}</span>
              <input type="number" min={1} max={30} value={form.groupSize} onChange={(event) => patch({ groupSize: Number(event.target.value) })} />
            </label>
            <label className="field">
              <span>{tx(lang, "Bags", "Beg")}</span>
              <input type="number" min={0} max={20} value={form.luggageCount} onChange={(event) => patch({ luggageCount: Number(event.target.value) })} />
            </label>
            <label className="field">
              <span>{tx(lang, "Walking", "Berjalan")}</span>
              <select value={form.walkingTolerance} onChange={(event) => patch({ walkingTolerance: event.target.value as JourneyInput["walkingTolerance"] })}>
                <option value="low">{tx(lang, "Short walks only", "Jalan singkat sahaja")}</option>
                <option value="moderate">{tx(lang, "Moderate", "Sederhana")}</option>
                <option value="high">{tx(lang, "Happy to walk", "Selesa berjalan")}</option>
              </select>
            </label>
            <label className="flex items-center gap-2 pt-7">
              <input type="checkbox" checked={form.largeText} onChange={(event) => patch({ largeText: event.target.checked })} />
              {tx(lang, "Large text", "Tulisan besar")}
            </label>
          </div>
        </section>
      ) : null}

      {step === 2 ? (
        <section className="stack">
          <h1 className="display m-0 text-4xl font-medium">{tx(lang, "When, and which city first?", "Bila, dan bandar mana dahulu?")}</h1>
          <div className="grid-2">
            <label className="field">
              <span>{tx(lang, "Arrive", "Tiba")}</span>
              <input type="date" value={form.startDate} onChange={(event) => setDates(event.target.value, form.endDate)} />
            </label>
            <label className="field">
              <span>{tx(lang, "Depart", "Bertolak")}</span>
              <input type="date" value={form.endDate} onChange={(event) => setDates(form.startDate, event.target.value)} />
            </label>
            <label className="field">
              <span>{tx(lang, "Land in", "Mendarat di")}</span>
              <select value={form.arrivalCity} onChange={(event) => patch({ arrivalCity: event.target.value as JourneyInput["arrivalCity"] })}>
                <option value="madinah">Madinah</option>
                <option value="makkah">Makkah</option>
              </select>
            </label>
            <label className="field">
              <span>{tx(lang, "Fly home from", "Pulang dari")}</span>
              <select value={form.departureCity} onChange={(event) => patch({ departureCity: event.target.value as JourneyInput["departureCity"] })}>
                <option value="jeddah">Jeddah</option>
                <option value="madinah">Madinah</option>
                <option value="makkah">Makkah</option>
              </select>
            </label>
          </div>
          <p className="m-0">
            {tx(lang, `${total} nights to split.`, `${total} malam untuk dibahagi.`)}
          </p>
          <label className="field">
            <span>
              {tx(lang, "Madinah nights", "Malam Madinah")} · {form.madinahNights}
            </span>
            <input type="range" min={0} max={total} value={form.madinahNights} onChange={(event) => setMadinah(Number(event.target.value))} />
          </label>
          <p className="muted m-0">
            {tx(lang, `Makkah gets the other ${form.makkahNights}.`, `Makkah menerima ${form.makkahNights} yang tinggal.`)}
          </p>
        </section>
      ) : null}

      {step === 3 ? (
        <section className="stack">
          <h1 className="display m-0 text-4xl font-medium">{tx(lang, "Where will the bags land?", "Di mana beg akan diletakkan?")}</h1>
          {form.madinahNights > 0 ? (
            <label className="field">
              <span>{tx(lang, "Madinah hotel", "Hotel Madinah")}</span>
              <select value={form.madinahHotelId} onChange={(event) => patch({ madinahHotelId: event.target.value })}>
                {hotelsIn("madinah").map((hotel) => (
                  <option key={hotel.id} value={hotel.id}>
                    {hotel.name}
                  </option>
                ))}
              </select>
            </label>
          ) : null}
          {form.makkahNights > 0 ? (
            <label className="field">
              <span>{tx(lang, "Makkah hotel", "Hotel Makkah")}</span>
              <select value={form.makkahHotelId} onChange={(event) => patch({ makkahHotelId: event.target.value })}>
                {hotelsIn("makkah").map((hotel) => (
                  <option key={hotel.id} value={hotel.id}>
                    {hotel.name}
                  </option>
                ))}
              </select>
            </label>
          ) : null}
          <article className="panel">
            <p className="m-0">
              {form.name || tx(lang, "Your name", "Nama anda")} · {form.groupType} · {form.startDate} → {form.endDate}
            </p>
            <p className="muted mt-2 text-sm">
              {tx(
                lang,
                "Rihlah will build the days, the Umrah checklist, a suggested Rawdah slot, and the Haramain reminder if you change cities. You can replace every time with the real one.",
                "Rihlah akan bina hari, senarai umrah, slot Raudhah yang dicadangkan, dan peringatan Haramain jika anda bertukar bandar. Setiap waktu boleh diganti dengan yang sebenar.",
              )}
            </p>
          </article>
        </section>
      ) : null}

      {error ? <p className="m-0 text-clay">{error}</p> : null}
      <div className="flex gap-2">
        {step > 0 ? (
          <button className="btn btn-ghost" type="button" onClick={() => setStep((value) => value - 1)}>
            {tx(lang, "Back", "Kembali")}
          </button>
        ) : null}
        {step < 3 ? (
          <button
            className="btn btn-primary"
            type="button"
            onClick={() => {
              if (step === 0 && !form.name.trim()) {
                setError(errors.name[lang]);
                return;
              }
              setError("");
              setStep((value) => value + 1);
            }}
          >
            {tx(lang, "Continue", "Teruskan")}
          </button>
        ) : (
          <button className="btn btn-primary" type="button" disabled={pending} onClick={finish}>
            {pending ? tx(lang, "Building the plan…", "Membina pelan…") : tx(lang, "Build my journey", "Bina perjalanan saya")}
          </button>
        )}
      </div>
    </main>
  );
}
