import { notFound } from "next/navigation";
import { AppChip, Callout } from "@/components/ui";
import { PrayerPanel } from "@/components/spiritual";
import { CITY_PROFILES, type AppKey } from "@/lib/apps";
import { diffDays, formatLong, formatMedium, todayISO } from "@/lib/dates";
import { buildItinerary } from "@/lib/planner";
import { prayerTimes, qiblaBearing, type PrayerTimes } from "@/lib/prayer";
import { getTrip, toProfile } from "@/lib/trips";

export const dynamic = "force-dynamic";

type RoutineBlock = {
  time: string;
  title: string;
  detail: string;
  app: AppKey;
  kind: "Spiritual" | "Practical" | "Logistics";
};

function shift(time: string, minutes: number): string {
  const [h, m] = time.split(":").map(Number);
  const total = ((h * 60 + m + minutes) % 1440 + 1440) % 1440;
  return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
}

function buildRoutine(times: PrayerTimes, city: "makkah" | "madinah", day: number): RoutineBlock[] {
  const anchor = city === "makkah" ? "Masjid al-Haram" : "Masjid an-Nabawi";
  const isMadinah = city === "madinah";
  return [
    {
      time: shift(times.fajr, -45),
      title: "Wake, tahajjud, hydrate",
      detail:
        "Two rak'ah of tahajjud, then check the ikhlas.com prayer clock and Qibla before leaving. Fill a bottle — the walk to the gate is longer than the map suggests.",
      app: "ikhlas",
      kind: "Spiritual",
    },
    {
      time: times.fajr,
      title: `Fajr jamaah at ${anchor}`,
      detail: isMadinah
        ? "Walk if you are in the Markaziyah; otherwise take the MadinahBus from the nearest stop. Arrive 20 minutes early for a courtyard spot."
        : "Walk if within 15 minutes; MakkahBus for the group at peak. Keep the gate number saved for the return.",
      app: "ikhlas",
      kind: "Spiritual",
    },
    {
      time: shift(times.fajr, 40),
      title: "Quran portion + dhikr",
      detail:
        "Stay for 15–20 minutes of Quran with the digital mushaf in ikhlas.com. A daily juz' habit is easier to keep than an ambitious plan.",
      app: "ikhlas",
      kind: "Spiritual",
    },
    {
      time: shift(times.fajr, 100),
      title: "Breakfast delivered to the hotel",
      detail:
        "Order breakfast and water through Careem delivery the night before. Eating before the group scatters protects everyone's energy for Dhuhr.",
      app: "careem",
      kind: "Practical",
    },
    {
      time: "09:30",
      title: day === 1 ? "Check in and settle" : "Ziarah or errands window",
      detail: isMadinah
        ? "Quba → Qiblatain → Uhud by Bolt, or a MadinahBus loop to the Stadium, Durrat Al-Madinah, Islamic University, AlKhaldiha or Bani Harithah. Back before the heat peaks."
        : "MakkahBus to Al-Shuhada, Al-Kakiyyah or Ju'ranah, or a Bolt hop to a shopping complex. Keep the return leg planned before you leave.",
      app: isMadinah ? "bolt" : "makkahbus",
      kind: "Practical",
    },
    {
      time: shift(times.dhuhr, -35),
      title: "Return and reset",
      detail:
        "Head back to the hotel or the masjid early; traffic builds in the last half hour. Quick change, water, and a 20-minute rest if the group is tired.",
      app: city === "makkah" ? "makkahbus" : "madinahbus",
      kind: "Logistics",
    },
    {
      time: times.dhuhr,
      title: "Dhuhr jamaah",
      detail: "Pray, then read a page of Quran before leaving. Make du'a for the group by name.",
      app: "ikhlas",
      kind: "Spiritual",
    },
    {
      time: shift(times.dhuhr, 60),
      title: "Rest, permits and logistics",
      detail:
        "Nusuk check: confirm the Raudhah slot, passport details and gate. HHR check: screenshot QR tickets. Then sleep — the afternoon rest makes Isha and tahajjud possible.",
      app: "nusuk",
      kind: "Logistics",
    },
    {
      time: times.asr,
      title: "Asr + du'a window",
      detail:
        "Pray at the Haram/Nabawi if you can manage the second trip of the day; otherwise pray at the hotel and use the time for Quran and salawat.",
      app: "ikhlas",
      kind: "Spiritual",
    },
    {
      time: "17:00",
      title: "Gifts, dates and supplies",
      detail:
        "Bolt for a small group or MakkahBus/MadinahBus for the whole family. Ajwa dates, Zamzam accessories, prayer garments — keep receipts together for the flight home.",
      app: isMadinah ? "madinahbus" : "bolt",
      kind: "Practical",
    },
    {
      time: times.maghrib,
      title: "Maghrib jamaah",
      detail:
        "Aim to be inside 30 minutes early on Friday and peak weekends. Break your fast or have an early dinner after the jamaah.",
      app: "ikhlas",
      kind: "Spiritual",
    },
    {
      time: times.isha,
      title: "Isha jamaah",
      detail: isMadinah
        ? "Count your forty prayers here if that is your intention — log it by date so nobody loses count."
        : "The most crowded jamaah of the day; keep the group together and agree a gate to meet.",
      app: "ikhlas",
      kind: "Spiritual",
    },
    {
      time: shift(times.isha, 45),
      title: "Dinner + group debrief",
      detail:
        "Careem delivery to the hotel keeps everyone off the roads. Confirm tomorrow's fixed appointment and who carries the passport copies.",
      app: "careem",
      kind: "Practical",
    },
    {
      time: "22:30",
      title: "Tomorrow's plan + devices",
      detail:
        "Open the Plan tab for tomorrow's blocks, charge every device and power bank, and pack the small day bag: water, dates, umbrella, prayer mat, card.",
      app: "ikhlas",
      kind: "Logistics",
    },
  ];
}

const KIND_TONE: Record<RoutineBlock["kind"], string> = {
  Spiritual: "bg-fern/10 text-fern ring-fern/20",
  Practical: "bg-gold/15 text-ink/60 ring-gold/30",
  Logistics: "bg-mist text-ink/55 ring-ink/10",
};

export default async function RoutinePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ day?: string }>;
}) {
  const { id } = await params;
  const { day: dayParam } = await searchParams;
  const tripId = Number(id);
  const trip = await getTrip(tripId);
  if (!trip) notFound();

  const itinerary = buildItinerary(toProfile(trip));
  const today = todayISO();
  const todayDay = itinerary.days.find((d) => d.dateISO === today);
  const requested = Number(dayParam);
  const selectedDay =
    (Number.isFinite(requested) ? itinerary.days.find((d) => d.day === requested) : null) ??
    todayDay ??
    itinerary.days[0];

  const cityProfile = CITY_PROFILES[selectedDay.city];
  const times = prayerTimes(selectedDay.dateISO, cityProfile.lat, cityProfile.lng);
  const qibla = qiblaBearing(cityProfile.lat, cityProfile.lng);
  const routine = buildRoutine(times, selectedDay.city, selectedDay.day);
  const spiritual = routine.filter((b) => b.kind === "Spiritual").length;

  return (
    <main className="mx-auto max-w-7xl space-y-6 px-5 py-8 sm:px-8">
      <div className="card p-5 sm:p-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow">Output 04</p>
            <h2 className="mt-1 text-2xl text-ink">Daily spiritual &amp; practical routine</h2>
            <p className="mt-1 max-w-2xl text-[13px] leading-relaxed text-ink/60">
              A repeatable day that puts ikhlas.com in charge of the clock, then slots Careem meals and
              Bolt / bus outings around the prayers — so the logistics never eat the worship.
            </p>
          </div>
          <form method="get" className="flex flex-wrap items-end gap-2">
            <div>
              <label htmlFor="day" className="field-label">
                Day to preview
              </label>
              <select id="day" name="day" defaultValue={String(selectedDay.day)} className="field">
                {itinerary.days.map((d) => (
                  <option key={d.day} value={d.day}>
                    Day {d.day} · {formatMedium(d.dateISO)} · {CITY_PROFILES[d.city].label}
                  </option>
                ))}
              </select>
            </div>
            <button type="submit" className="btn-primary text-[12px]">
              Show routine
            </button>
          </form>
        </div>

        <div className="mt-4 grid gap-2 sm:grid-cols-4">
          <div className="rounded-xl bg-mist/70 px-3 py-2">
            <p className="text-[9.5px] font-bold uppercase tracking-[0.14em] text-ink/40">Selected day</p>
            <p className="text-[12.5px] font-semibold text-ink">
              Day {selectedDay.day} · {formatLong(selectedDay.dateISO)}
            </p>
          </div>
          <div className="rounded-xl bg-mist/70 px-3 py-2">
            <p className="text-[9.5px] font-bold uppercase tracking-[0.14em] text-ink/40">City</p>
            <p className="text-[12.5px] font-semibold text-ink">{cityProfile.label}</p>
          </div>
          <div className="rounded-xl bg-mist/70 px-3 py-2">
            <p className="text-[9.5px] font-bold uppercase tracking-[0.14em] text-ink/40">Routine blocks</p>
            <p className="text-[12.5px] font-semibold text-ink">
              {routine.length} · {spiritual} spiritual anchors
            </p>
          </div>
          <div className="rounded-xl bg-gold/15 px-3 py-2 ring-1 ring-inset ring-gold/25">
            <p className="text-[9.5px] font-bold uppercase tracking-[0.14em] text-ink/45">First adhan</p>
            <p className="text-[12.5px] font-semibold text-ink">Fajr {times.fajr}</p>
          </div>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.5fr_1fr]">
        <div className="card overflow-hidden">
          <div className="flex items-center justify-between border-b border-ink/10 bg-mist/40 px-5 py-3">
            <div>
              <p className="eyebrow">Hour by hour</p>
              <p className="text-[13px] font-semibold text-ink">
                {cityProfile.anchor} day rhythm · Riyadh time
              </p>
            </div>
            <span className="chip bg-white text-ink/55 ring-ink/10">
              {diffDays(today, selectedDay.dateISO) === 0 ? "Today" : formatMedium(selectedDay.dateISO)}
            </span>
          </div>
          <ol className="relative px-5 py-4">
            <span className="absolute left-[74px] top-4 bottom-4 w-px bg-ink/10" aria-hidden="true" />
            {routine.map((block) => (
              <li key={`${block.time}-${block.title}`} className="relative flex gap-3 py-2.5">
                <div className="w-[52px] shrink-0 text-right">
                  <p className="font-mono text-[12px] font-semibold text-ink">{block.time}</p>
                </div>
                <span
                  className={`relative z-10 mt-1 h-2.5 w-2.5 shrink-0 rounded-full ring-4 ring-cream ${
                    block.kind === "Spiritual" ? "bg-fern" : block.kind === "Practical" ? "bg-gold" : "bg-sage"
                  }`}
                  aria-hidden="true"
                />
                <div className="min-w-0 flex-1 pb-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <p className="text-[13.5px] font-semibold text-ink">{block.title}</p>
                    <span className={`chip ring-1 ring-inset ${KIND_TONE[block.kind]}`}>{block.kind}</span>
                    <AppChip appKey={block.app} subtle />
                  </div>
                  <p className="mt-1 text-[12px] leading-relaxed text-ink/60">{block.detail}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        <div className="space-y-5">
          <PrayerPanel
            cityLabel={cityProfile.label}
            dateISO={formatMedium(selectedDay.dateISO)}
            times={times}
            bearing={qibla}
          />

          <div className="card p-5">
            <p className="eyebrow">The ikhlas.com rhythm</p>
            <ul className="mt-2 space-y-2 text-[12px] leading-relaxed text-ink/65">
              <li>
                <strong className="text-ink">Waktu solat</strong> — check once after Isha to set
                tomorrow&apos;s wake-up, transfers and delivery orders.
              </li>
              <li>
                <strong className="text-ink">Arah kiblat</strong> — verify once in the room, then trust
                the Haram rows.
              </li>
              <li>
                <strong className="text-ink">Al-Quran</strong> — one juz&apos; a day, downloaded offline.
              </li>
              <li>
                <strong className="text-ink">Umrah Guide</strong> — open before ihram and at every rite
                stage; it also carries the du&apos;a for each lap.
              </li>
            </ul>
          </div>

          <div className="card p-5">
            <p className="eyebrow">Practical resets</p>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {[
                ["Water", "2–3 L per person per day"],
                ["Meals", "Careem delivery in the evening"],
                ["Rest", "20–30 min after Dhuhr"],
                ["Devices", "Charge power banks nightly"],
                ["Laundry", "Hotel service or a nearby laundrette"],
                ["Cash", "Small notes for bus fares"],
              ].map(([label, value]) => (
                <div key={label} className="rounded-lg bg-mist/60 px-2.5 py-2">
                  <p className="text-[9.5px] font-bold uppercase tracking-[0.1em] text-ink/40">{label}</p>
                  <p className="text-[11.5px] text-ink/70">{value}</p>
                </div>
              ))}
            </div>
          </div>

          <Callout title="Friday adjustment" tone="fern">
            Jumu&apos;ah replaces Dhuhr and the Haram fills from mid-morning. Skip the ziarah window,
            arrive early, and keep the afternoon clear for rest and the evening prayers.
          </Callout>
        </div>
      </div>
    </main>
  );
}
