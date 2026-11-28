import Link from "next/link";
import type { Metadata } from "next";
import { APPS } from "@/lib/apps";
import { AppLink, SectionHeading } from "@/components/ui";

export const metadata: Metadata = {
  title: "The 7 essential Umrah apps — Rihla",
  description:
    "What each app in the Umrah stack does, how to configure it before departure, and the exact moments to open it during your stay.",
};

export default function AppsPage() {
  return (
    <main className="mx-auto max-w-7xl px-5 py-12 sm:px-8">
      <div className="max-w-3xl">
        <p className="eyebrow">Operational reference</p>
        <h1 className="mt-2 text-[clamp(1.9rem,3.6vw,2.8rem)] leading-tight text-ink">
          The seven apps that run an Umrah
        </h1>
        <p className="mt-3 text-[14.5px] leading-relaxed text-ink/65">
          Permits, trains, buses, cars and the rites themselves each live in a different official app.
          This is the job description for every one of them, the pre-departure configuration, and the
          moments where it earns its place on your home screen.
        </p>
        <div className="mt-5 flex flex-wrap gap-2">
          <Link href="/#new-trip" className="btn-primary">
            Apply this to my trip
          </Link>
          <Link href="/#journeys" className="btn-ghost">
            Open a saved journey
          </Link>
        </div>
      </div>

      <div className="mt-10 grid gap-4 lg:grid-cols-2">
        {APPS.map((app, index) => (
          <article key={app.key} className="card overflow-hidden">
            <div className={`${app.accent} px-5 py-4 text-cream`}>
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="grid h-9 w-9 place-items-center rounded-full border border-cream/25 text-[15px]">
                    {app.glyph}
                  </span>
                  <div>
                    <p className="font-display text-lg leading-tight text-cream">{app.name}</p>
                    <p className="text-[10.5px] uppercase tracking-[0.16em] text-cream/60">
                      {app.category}
                    </p>
                  </div>
                </div>
                <span className="font-display text-2xl text-cream/25">
                  0{index + 1}
                </span>
              </div>
              <p className="mt-3 text-[12.5px] leading-relaxed text-cream/75">{app.tagline}</p>
            </div>

            <div className="space-y-4 p-5">
              <div>
                <p className="eyebrow">What it does</p>
                <ul className="mt-2 space-y-1.5">
                  {app.functions.map((fn) => (
                    <li key={fn} className="flex gap-2 text-[12.5px] leading-relaxed text-ink/70">
                      <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-fern" />
                      {fn}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl bg-mist/80 p-3.5">
                  <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-fern/70">
                    Configure before you fly
                  </p>
                  <ul className="mt-2 space-y-1.5">
                    {app.configure.map((step) => (
                      <li key={step} className="text-[11.5px] leading-relaxed text-ink/70">
                        · {step}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-xl bg-gold/10 p-3.5 ring-1 ring-inset ring-gold/25">
                  <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-ink/55">
                    Open it when
                  </p>
                  <ul className="mt-2 space-y-1.5">
                    {app.useWhen.map((step) => (
                      <li key={step} className="text-[11.5px] leading-relaxed text-ink/70">
                        · {step}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
              <div className="flex items-center justify-between border-t border-ink/10 pt-3">
                <AppLink appKey={app.key} />
                <span className="text-[10.5px] uppercase tracking-[0.14em] text-ink/35">
                  {app.arabic}
                </span>
              </div>
            </div>
          </article>
        ))}

        <article className="rounded-[1.25rem] border border-gold/40 bg-gold/15 p-5">
          <p className="eyebrow">Coordination rules</p>
          <h2 className="mt-2 text-xl text-ink">How the stack talks to itself</h2>
          <ol className="mt-3 space-y-2.5 text-[12.5px] leading-relaxed text-ink/75">
            <li>
              <strong className="text-ink">1 · Nusuk is scheduled, not flexible.</strong> Book the
              Raudhah slot first, then arrange everything else that day.
            </li>
            <li>
              <strong className="text-ink">2 · HHR is the spine of any two-city trip.</strong> Once the
              train time is fixed, hotel checkout, station transfer and Madinah arrival follow from it.
            </li>
            <li>
              <strong className="text-ink">3 · Buses beat cars at peak.</strong> For anything between
              1.5 km and 20 km without luggage, check MakkahBus / MadinahBus before booking a car.
            </li>
            <li>
              <strong className="text-ink">4 · Compare Bolt and Careem every time.</strong> Bolt wins
              for 1–3 people and short hops; Careem wins with bags, elders or 4+ passengers.
            </li>
            <li>
              <strong className="text-ink">5 · Careem delivery protects the group.</strong> Meals,
              water and groceries to the hotel keep everyone fresh for jamaah.
            </li>
            <li>
              <strong className="text-ink">6 · ikhlas.com runs the clock.</strong> Prayer times, Qibla
              and the rites guide set the rhythm every other app serves.
            </li>
          </ol>
        </article>
      </div>

      <div className="mt-10">
        <SectionHeading
          eyebrow="Ready?"
          title="Turn the reference into a dated plan"
          lead="Create a trip and every app above gets a task, a date window and a place in your day."
        />
        <div className="mt-4 flex flex-wrap gap-2">
          <Link href="/#new-trip" className="btn-primary">
            Create a trip plan
          </Link>
          <Link href="/" className="btn-ghost">
            Back to the console
          </Link>
        </div>
      </div>
    </main>
  );
}
