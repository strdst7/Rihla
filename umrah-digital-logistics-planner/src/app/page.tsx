import Image from "next/image";
import Link from "next/link";
import { NewTripForm } from "@/components/new-trip-form";
import { AppChip, BrandMark, SectionHeading, Stat } from "@/components/ui";
import { APPS, CITY_PROFILES, GROUP_TYPES, type AppKey } from "@/lib/apps";
import { addDays, countdownLabel, formatMedium, todayISO } from "@/lib/dates";
import { PRAYER_LABELS, PRAYER_ORDER, prayerTimes } from "@/lib/prayer";
import { ensureDemoTrip, listTrips } from "@/lib/trips";

export const dynamic = "force-dynamic";

const DELIVERABLES = [
  {
    step: "01",
    title: "Pre-departure setup checklist",
    body: "Install and verify all seven apps, finish Nusuk profiles, lock HHR seats and read the Umrah Guide before you fly.",
    href: "setup",
    meta: "D-45 → D-Day",
  },
  {
    step: "02",
    title: "Day-by-day execution plan",
    body: "Arrival, niat ihram → tahallul, Raudhah permit, intercity transfer and ziarah — each day paired with the right app.",
    href: "plan",
    meta: "Every day of the trip",
  },
  {
    step: "03",
    title: "Transport & mobility matrix",
    body: "HHR, MakkahBus, MadinahBus, Careem or Bolt — scored live against distance, group size, luggage and purpose.",
    href: "mobility",
    meta: "5 modes, ranked",
  },
  {
    step: "04",
    title: "Daily spiritual routine",
    body: "Prayer times and Qibla from ikhlas.com, wrapped around Careem meals and Bolt outings, from Fajr to Isha.",
    href: "routine",
    meta: "Fajr → Isha",
  },
];

const PHASE_STRIP: { label: string; when: string; apps: AppKey[]; note: string }[] = [
  {
    label: "Before you fly",
    when: "D-45 → D-1",
    apps: ["ikhlas", "nusuk", "hhr", "careem", "bolt", "makkahbus", "madinahbus"],
    note: "Profiles, permits, train seats and offline downloads.",
  },
  {
    label: "Arrival",
    when: "Day 1",
    apps: ["careem", "nusuk", "ikhlas"],
    note: "Airport transfer, check-in, first salah, ihram check.",
  },
  {
    label: "Umrah rites",
    when: "Day 1–2",
    apps: ["ikhlas"],
    note: "Niat ihram, tawaf count, sa'i, tahallul — step by step.",
  },
  {
    label: "Intercity",
    when: "Transfer day",
    apps: ["hhr", "careem", "makkahbus"],
    note: "Reserved seats Makkah ↔ Madinah, station transfers.",
  },
  {
    label: "Raudhah",
    when: "Madinah",
    apps: ["nusuk", "ikhlas", "bolt"],
    note: "Timed permit, salam, Quba–Qiblatain–Uhud ziarah.",
  },
  {
    label: "Local life",
    when: "Daily",
    apps: ["makkahbus", "madinahbus", "bolt", "careem"],
    note: "Haram loops, shopping complexes, food delivery.",
  },
];

export default async function HomePage() {
  await ensureDemoTrip();
  const trips = await listTrips();
  const primary = trips[0];
  const today = todayISO();
  const makkahTimes = prayerTimes(today, CITY_PROFILES.makkah.lat, CITY_PROFILES.makkah.lng);
  const defaultStart = addDays(today, 34);

  return (
    <main>
      {/* ------------------------------- Hero ------------------------------- */}
      <section className="relative overflow-hidden bg-ink text-cream">
        <div className="pattern-geo-dark absolute inset-0 opacity-70" aria-hidden="true" />
        <div
          className="absolute -right-40 top-0 h-[520px] w-[520px] rounded-full bg-fern/40 blur-3xl"
          aria-hidden="true"
        />
        <div className="relative mx-auto grid max-w-7xl gap-12 px-5 pb-16 pt-14 sm:px-8 lg:grid-cols-[1.08fr_0.92fr] lg:pb-20 lg:pt-16">
          <div className="animate-float-in">
            <div className="flex items-center gap-2">
              <span className="chip border border-gold/40 bg-gold/15 text-gold-soft">
                <BrandMark className="h-3.5 w-3.5" /> 7-app operational stack
              </span>
              <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-cream/50">
                Makkah · Madinah
              </span>
            </div>
            <h1 className="mt-5 max-w-xl text-[clamp(2.2rem,4.6vw,3.6rem)] font-semibold leading-[1.03]">
              Your seven pilgrim apps, turned into{" "}
              <span className="text-gold-soft">one calm daily plan.</span>
            </h1>
            <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-cream/72">
              Rihla is the logistics brain for your Umrah. Feed it your dates, cities and group, and
              it sequences ikhlas.com, Nusuk, HHR Train, Careem, Bolt, MakkahBus and MadinahBus into
              a checklist, an hour-by-hour itinerary and a live transport decision matrix.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link href="#new-trip" className="btn-gold">
                Build my companion plan
              </Link>
              {primary ? (
                <Link href={`/trips/${primary.id}`} className="btn-on-dark">
                  Open the sample trip →
                </Link>
              ) : null}
              <Link href="/apps" className="btn-on-dark">
                The 7 apps
              </Link>
            </div>
            <div className="mt-9 flex flex-wrap gap-1.5">
              {APPS.map((app) => (
                <span
                  key={app.key}
                  className="rounded-full border border-cream/15 bg-cream/5 px-2.5 py-1 text-[11px] font-medium text-cream/70"
                >
                  {app.name}
                </span>
              ))}
            </div>
          </div>

          <div className="relative">
            <div className="relative overflow-hidden rounded-[1.6rem] border border-gold/25 shadow-2xl">
              <Image
                src="/images/makkah-haram.jpg"
                alt="Masjid al-Haram at blue hour in Makkah"
                width={900}
                height={1100}
                priority
                sizes="(max-width: 1024px) 100vw, 520px"
                className="h-[330px] w-full object-cover sm:h-[420px] lg:h-[430px]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/25 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-5">
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-gold-soft">
                  Today in Makkah · {formatMedium(today)}
                </p>
                <div className="mt-3 grid grid-cols-3 gap-2.5 sm:grid-cols-6">
                  {PRAYER_ORDER.map((name) => (
                    <div key={name}>
                      <p className="text-[9.5px] uppercase tracking-[0.1em] text-cream/45">
                        {PRAYER_LABELS[name]}
                      </p>
                      <p className="text-[13px] font-semibold text-cream">{makkahTimes[name]}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-cream/15 bg-cream/[0.06] p-4">
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-gold-soft/80">
                  Raudhah permit
                </p>
                <p className="mt-1 text-sm font-semibold text-cream">Book on Nusuk · D-10</p>
                <p className="mt-1 text-[11.5px] leading-relaxed text-cream/55">
                  Passport + visa ready. Take the first slot of your first full Madinah day.
                </p>
              </div>
              <div className="rounded-2xl border border-cream/15 bg-cream/[0.06] p-4">
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-gold-soft/80">
                  HHR train
                </p>
                <p className="mt-1 text-sm font-semibold text-cream">Seats release ~D-30</p>
                <p className="mt-1 text-[11.5px] leading-relaxed text-cream/55">
                  Makkah ↔ Madinah in 2h 20m. Buy the group in one order.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* --------------------------- Deliverables --------------------------- */}
      <section className="mx-auto max-w-7xl px-5 py-14 sm:px-8">
        <SectionHeading
          eyebrow="What you get"
          title="Four working outputs, not a generic itinerary"
          lead="Every plan is generated from your own arrival city, stay order, group profile and priorities — then saved so you can tick it off inside the Haram."
          right={
            primary ? (
              <Link href={`/trips/${primary.id}`} className="btn-ghost">
                Open sample plan
              </Link>
            ) : null
          }
        />
        <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {DELIVERABLES.map((item) => (
            <Link
              key={item.step}
              href={primary ? `/trips/${primary.id}/${item.href}` : "#new-trip"}
              className="card group flex flex-col p-5 transition hover:-translate-y-0.5 hover:shadow-lg"
            >
              <div className="flex items-center justify-between">
                <span className="font-display text-2xl text-gold">{item.step}</span>
                <span className="chip bg-mist text-fern ring-ink/5">{item.meta}</span>
              </div>
              <h3 className="mt-4 text-[17px] leading-snug text-ink">{item.title}</h3>
              <p className="mt-2 flex-1 text-[13px] leading-relaxed text-ink/60">{item.body}</p>
              <span className="mt-4 text-[12px] font-semibold text-fern group-hover:underline">
                Open section →
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* ----------------------------- App stack ---------------------------- */}
      <section className="border-y border-ink/10 bg-mist/60">
        <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8">
          <SectionHeading
            eyebrow="The operational stack"
            title="Seven apps, one coordinated system"
            lead="We do not replace the official apps — we sequence them. Each one has a job, a configuration step and a moment in your trip where it matters most."
            right={
              <Link href="/apps" className="btn-ghost">
                Full app reference
              </Link>
            }
          />
          <div className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {APPS.map((app) => (
              <article key={app.key} className="card flex flex-col p-4">
                <div className="flex items-center justify-between">
                  <span className="grid h-9 w-9 place-items-center rounded-full bg-ink text-[15px] text-gold-soft">
                    {app.glyph}
                  </span>
                  <span className="chip bg-mist text-ink/60 ring-ink/5">{app.category}</span>
                </div>
                <h3 className="mt-3 text-[16px] text-ink">{app.name}</h3>
                <p className="mt-1 flex-1 text-[12.5px] leading-relaxed text-ink/60">{app.tagline}</p>
                <ul className="mt-3 space-y-1 border-t border-ink/10 pt-2.5 text-[11.5px] text-ink/55">
                  {app.functions.slice(0, 2).map((fn) => (
                    <li key={fn} className="flex gap-1.5">
                      <span className="mt-[6px] h-1 w-1 shrink-0 rounded-full bg-gold" />
                      <span>{fn}</span>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
            <article className="rounded-[1.25rem] border border-gold/40 bg-gold/15 p-4 lg:col-span-1">
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-ink/55">
                Why it works
              </p>
              <p className="display mt-2 text-[17px] leading-snug text-ink">
                One source of truth for permits, trains and transport.
              </p>
              <p className="mt-2 text-[12px] leading-relaxed text-ink/70">
                No more 20 WhatsApp messages asking when the Raudhah slot is or who booked the train.
              </p>
            </article>
          </div>
        </div>
      </section>

      {/* --------------------------- Phase sequence ------------------------- */}
      <section className="mx-auto max-w-7xl px-5 py-14 sm:px-8">
        <SectionHeading
          eyebrow="Phase-by-phase"
          title="Where each app fits the pilgrimage"
          lead="A single view of the journey: the permit window, the rite sequence, the intercity leg and the local daily rhythm."
        />
        <div className="mt-7 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {PHASE_STRIP.map((phase, index) => (
            <div key={phase.label} className="relative rounded-2xl border border-ink/10 bg-white/70 p-4">
              <div className="flex items-baseline justify-between">
                <p className="display text-[16px] text-ink">{phase.label}</p>
                <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-ink/40">
                  {phase.when}
                </p>
              </div>
              <p className="mt-1.5 text-[12.5px] leading-relaxed text-ink/60">{phase.note}</p>
              <div className="mt-3 flex flex-wrap gap-1">
                {phase.apps.map((key) => (
                  <AppChip key={key} appKey={key} subtle />
                ))}
              </div>
              <span className="absolute -left-px top-4 h-8 w-[3px] rounded-full bg-gold/70" aria-hidden="true" />
              <span className="sr-only">Phase {index + 1}</span>
            </div>
          ))}
        </div>
      </section>

      {/* --------------------------- Madinah split -------------------------- */}
      <section className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="card-ink grid overflow-hidden lg:grid-cols-[1fr_0.9fr]">
          <div className="pattern-geo-dark p-7 sm:p-10">
            <p className="eyebrow text-gold-soft/85">Madinah, handled</p>
            <h2 className="mt-2 max-w-md text-[clamp(1.5rem,2.6vw,2.1rem)] text-cream">
              The Raudhah permit is the fixed point. Everything else flexes around it.
            </h2>
            <div className="mt-5 space-y-3">
              {[
                ["Nusuk", "Passport + visa ready, timed slot booked 10 days out, QR screenshot for every pilgrim."],
                ["MadinahBus", "Sports Stadium, Durrat Al-Madinah, Sayed Alshuhda', Islamic University, AlKhaldiha, Bani Harithah."],
                ["Bolt", "Quba → Qiblatain → Uhud circuit, split into three short legs with pinned Arabic gate names."],
                ["Careem", "Dates and gifts runs, plus dinner delivered to the hotel after Isha."],
              ].map(([name, body]) => (
                <div key={name} className="flex gap-3 border-t border-cream/10 pt-3">
                  <span className="w-24 shrink-0 text-[12px] font-semibold text-gold-soft">{name}</span>
                  <span className="text-[12.5px] leading-relaxed text-cream/65">{body}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="relative min-h-[280px]">
            <Image
              src="/images/madinah-nabawi.jpg"
              alt="Masjid an-Nabawi in Madinah at dusk"
              fill
              sizes="(max-width: 1024px) 100vw, 45vw"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-ink/80 via-transparent to-transparent lg:bg-gradient-to-l" />
          </div>
        </div>
      </section>

      {/* -------------------------- New trip + list ------------------------- */}
      <section id="new-trip" className="mx-auto max-w-7xl scroll-mt-20 px-5 py-14 sm:px-8">
        <div className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr]">
          <div className="card p-6 sm:p-8">
            <p className="eyebrow">Start here</p>
            <h2 className="mt-1.5 text-2xl text-ink">Build your companion plan</h2>
            <p className="mt-2 max-w-lg text-[13px] leading-relaxed text-ink/60">
              Six fields is all it takes. The planner derives your stay order, permit windows, train
              booking dates, checklist and hour-by-hour days.
            </p>
            <div className="mt-6">
              <NewTripForm defaultStart={defaultStart} />
            </div>
          </div>

          <div className="space-y-5">
            <div className="card-ink p-6">
              <p className="eyebrow text-gold-soft/85">How the sequence works</p>
              <ol className="mt-3 space-y-3">
                {[
                  ["Stay order", "Arrive Madinah or Jeddah/Makkah — we place the cities in the right order and mark the transfer day."],
                  ["Booking windows", "Nusuk permit D-10, HHR seats ~D-30, apps configured D-14, ihram kit D-3."],
                  ["Daily sequencing", "Prayer times anchor the day; ziarah, buses and deliveries fill the gaps."],
                  ["Live decisions", "The mobility matrix ranks Modes by distance, group size, luggage and purpose."],
                ].map(([title, body], i) => (
                  <li key={title} className="flex gap-3">
                    <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full border border-gold/40 text-[11px] font-bold text-gold-soft">
                      {i + 1}
                    </span>
                    <div>
                      <p className="text-[13.5px] font-semibold text-cream">{title}</p>
                      <p className="text-[12px] leading-relaxed text-cream/60">{body}</p>
                    </div>
                  </li>
                ))}
              </ol>
              <div className="mt-5 grid grid-cols-3 gap-3 border-t border-cream/10 pt-4">
                <Stat dark label="Apps" value="7" hint="sequenced" />
                <Stat dark label="Permit lead" value="D-10" hint="Raudhah" />
                <Stat dark label="Train" value="2h 20m" hint="Makkah ↔ Madinah" />
              </div>
            </div>

            <div id="journeys" className="card p-5">
              <div className="flex items-center justify-between">
                <p className="eyebrow">Saved journeys</p>
                <span className="chip bg-mist text-fern ring-ink/5">{trips.length}</span>
              </div>
              <ul className="mt-3 divide-y divide-ink/10">
                {trips.map((trip) => {
                  const group = GROUP_TYPES.find((g) => g.key === trip.groupType)?.label ?? "Group";
                  return (
                    <li key={trip.id} className="py-3 first:pt-1 last:pb-1">
                      <Link href={`/trips/${trip.id}`} className="group flex items-start justify-between gap-3">
                        <div>
                          <p className="text-[14px] font-semibold text-ink group-hover:text-fern">
                            {trip.name}
                          </p>
                          <p className="mt-0.5 text-[11.5px] text-ink/55">
                            {formatMedium(trip.startDate)} → {formatMedium(trip.endDate)} ·{" "}
                            {trip.nightsMakkah} Makkah / {trip.nightsMadinah} Madinah · {group}
                          </p>
                        </div>
                        <span className="chip shrink-0 bg-gold/15 text-ink/70 ring-gold/30">
                          {countdownLabel(trip.startDate)}
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
