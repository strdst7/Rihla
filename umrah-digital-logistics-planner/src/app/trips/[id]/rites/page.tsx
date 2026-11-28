import { notFound } from "next/navigation";
import { AppChip, ProgressBar } from "@/components/ui";
import { resetRitesAction, toggleRiteAction } from "@/app/trips/[id]/actions";
import { formatMedium } from "@/lib/dates";
import { buildItinerary, RITE_STAGES, RITE_STEPS } from "@/lib/planner";
import { getRiteProgress, getTrip, toProfile } from "@/lib/trips";

export const dynamic = "force-dynamic";

export default async function RitesPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const tripId = Number(id);
  const trip = await getTrip(tripId);
  if (!trip) notFound();

  const progress = await getRiteProgress(tripId);
  const doneMap = new Map(progress.map((row) => [row.stepKey, row.done]));
  const doneCount = RITE_STEPS.filter((step) => doneMap.get(step.key)).length;
  const itinerary = buildItinerary(toProfile(trip));
  const makkahStart = itinerary.dates.makkahStart;

  return (
    <main className="mx-auto max-w-7xl space-y-6 px-5 py-8 sm:px-8">
      <div className="grid gap-5 lg:grid-cols-[1.55fr_1fr]">
        <div className="card-ink relative overflow-hidden p-6">
          <div className="pattern-geo-dark absolute inset-0 opacity-50" aria-hidden="true" />
          <div className="relative">
            <p className="eyebrow text-gold-soft/85">Umrah Guide · ikhlas.com</p>
            <h2 className="mt-1.5 text-2xl text-cream">
              Niat ihram → tawaf → sa&apos;i → tahallul
            </h2>
            <p className="mt-2 max-w-xl text-[13px] leading-relaxed text-cream/65">
              Twelve checkpoints in the order you will actually perform them. Tick each one as you go —
              progress is saved against this trip, so a tired mind never has to hold the count.
            </p>
            <div className="mt-5 grid gap-4 sm:grid-cols-[1fr_auto]">
              <div>
                <div className="flex items-baseline justify-between text-[12px] text-cream/70">
                  <span>Rites progress</span>
                  <span>
                    {doneCount}/{RITE_STEPS.length}
                  </span>
                </div>
                <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-cream/15">
                  <div
                    className="h-full rounded-full bg-gold transition-all"
                    style={{ width: `${Math.round((doneCount / RITE_STEPS.length) * 100)}%` }}
                  />
                </div>
                <p className="mt-2 text-[11px] text-cream/45">
                  {makkahStart
                    ? `First Makkah day: ${formatMedium(makkahStart)}. Read the guide once before departure.`
                    : "Add Makkah nights to place these rites on your calendar."}
                </p>
              </div>
              <div className="flex flex-col gap-2">
                <a href="https://ikhlas.com" target="_blank" rel="noreferrer noopener" className="btn-gold text-[12px]">
                  Open ikhlas.com ↗
                </a>
                <form action={resetRitesAction}>
                  <input type="hidden" name="tripId" value={trip.id} />
                  <button type="submit" className="btn btn-on-dark w-full text-[11.5px]">
                    Reset progress
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>

        <div className="card p-5">
          <p className="eyebrow">Anchor du&apos;a</p>
          <p className="display mt-1 text-xl leading-snug text-ink">
            لَبَّيْكَ اللَّهُمَّ لَبَّيْكَ
          </p>
          <p className="mt-1 text-[12px] italic text-ink/55">
            Labbayk Allahumma labbayk — labbayka la sharika laka labbayk.
          </p>
          <div className="mt-3 border-t border-ink/10 pt-3">
            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-ink/40">
              Ihram restrictions, until tahallul
            </p>
            <ul className="mt-2 grid grid-cols-2 gap-1.5 text-[11.5px] text-ink/65">
              {["No perfume or scented soap", "No cutting hair or nails", "No marital intimacy", "No hunting or harming wildlife", "No marriage contracts", "Men: no stitched clothing or head cover"].map(
                (item) => (
                  <li key={item} className="flex gap-1.5">
                    <span className="mt-[6px] h-1 w-1 shrink-0 rounded-full bg-clay" />
                    {item}
                  </li>
                ),
              )}
            </ul>
          </div>
          <div className="mt-3 rounded-xl bg-mist/70 p-3 text-[11.5px] leading-relaxed text-ink/65">
            <span className="block text-[9.5px] font-bold uppercase tracking-[0.14em] text-fern/70">
              Group tip
            </span>
            Agree one meeting point and one gate number before entering. Keep a buddy pair for anyone
            slower, and screenshot the counter screens in case data drops inside the Haram.
          </div>
        </div>
      </div>

      <div className="space-y-5">
        {RITE_STAGES.map((stage, stageIndex) => {
          const steps = RITE_STEPS.filter((step) => step.stage === stage);
          const stageDone = steps.filter((step) => doneMap.get(step.key)).length;
          return (
            <section key={stage} className="card overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ink/10 bg-mist/50 px-5 py-3">
                <div className="flex items-center gap-2.5">
                  <span className="grid h-7 w-7 place-items-center rounded-full bg-ink font-display text-[12px] text-gold-soft">
                    {stageIndex + 1}
                  </span>
                  <div>
                    <p className="text-[14px] font-semibold text-ink">{stage}</p>
                    <p className="text-[10.5px] text-ink/45">
                      {stage === "Preparation"
                        ? "Before and at the miqat"
                        : stage === "Tawaf"
                          ? "Seven circuits of the Kaaba"
                          : stage === "Sa'i"
                            ? "Seven laps Safa ↔ Marwah"
                            : "Exit ihram and close"}
                    </p>
                  </div>
                </div>
                <span className="chip bg-white text-ink/55 ring-ink/10">
                  {stageDone}/{steps.length} complete
                </span>
              </div>

              <ul className="divide-y divide-ink/10">
                {steps.map((step) => {
                  const done = Boolean(doneMap.get(step.key));
                  return (
                    <li key={step.key} className={`px-5 py-4 ${done ? "bg-fern/[0.045]" : ""}`}>
                      <div className="flex items-start gap-3">
                        <form action={toggleRiteAction} className="pt-0.5">
                          <input type="hidden" name="tripId" value={trip.id} />
                          <input type="hidden" name="stepKey" value={step.key} />
                          <input type="hidden" name="done" value={done ? "false" : "true"} />
                          <button
                            type="submit"
                            aria-label={done ? `Uncheck ${step.title}` : `Complete ${step.title}`}
                            className={`grid h-6 w-6 place-items-center rounded-lg border text-[12px] transition ${
                              done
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
                              className={`text-[14px] font-semibold ${
                                done ? "text-ink/45 line-through" : "text-ink"
                              }`}
                            >
                              {step.title}
                            </p>
                            <AppChip appKey={step.app} subtle />
                          </div>
                          {step.arabic ? (
                            <p className="mt-1 text-[15px] leading-relaxed text-fern">{step.arabic}</p>
                          ) : null}
                          <p className="mt-1 text-[12.5px] leading-relaxed text-ink/65">{step.detail}</p>
                          <p className="mt-1.5 inline-flex items-center gap-1.5 rounded-lg bg-mist/70 px-2 py-1 text-[11px] text-ink/60">
                            <span className="font-bold uppercase tracking-[0.08em] text-ink/40">Cue</span>
                            {step.cue}
                          </p>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
      </div>

      <div className="card p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="eyebrow">After tahallul</p>
            <p className="mt-1 text-[14px] font-semibold text-ink">
              Rites complete. Reset the logistics brain.
            </p>
            <p className="mt-1 max-w-2xl text-[12px] leading-relaxed text-ink/55">
              Confirm tomorrow&apos;s Raudhah slot, check your HHR QR tickets are saved offline, and
              order a proper meal through Careem delivery before the group scatters.
            </p>
          </div>
          <div className="min-w-[190px]">
            <ProgressBar value={doneCount} total={RITE_STEPS.length} tone="gold" />
            <p className="mt-1 text-right text-[11px] text-ink/45">
              {RITE_STEPS.length - doneCount} checkpoints left
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
