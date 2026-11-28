import { notFound } from "next/navigation";
import { MobilityMatrix } from "@/components/mobility-matrix";
import { AppChip, Callout, SectionHeading } from "@/components/ui";
import {
  addBookingAction,
  deleteBookingAction,
  updateStatusAction,
} from "@/app/trips/[id]/actions";
import { APPS, type AppKey } from "@/lib/apps";
import { BOOKING_KINDS, BOOKING_STATUSES } from "@/lib/mobility";
import { buildItinerary } from "@/lib/planner";
import { formatShort } from "@/lib/dates";
import { getTrip, getTripBookings, toProfile } from "@/lib/trips";

export const dynamic = "force-dynamic";

const REFERENCE: {
  mode: AppKey | null;
  label: string;
  useFor: string;
  avoidWhen: string;
  band: string;
}[] = [
  {
    mode: "hhr",
    label: "HHR Train",
    useFor: "Makkah ↔ Madinah and Jeddah Airport ↔ both cities, fixed timetable, groups riding together.",
    avoidWhen: "You are 30 minutes from departure, or you need a door-to-door stop outside a station.",
    band: "80–450 km",
  },
  {
    mode: "makkahbus",
    label: "MakkahBus",
    useFor: "Haram loops and districts such as Al-Shuhada, Al-Kakiyyah, Ju'ranah, Al-Aziziyah — no luggage.",
    avoidWhen: "You have suitcases or are travelling with someone who cannot walk to a stop.",
    band: "1.5–20 km",
  },
  {
    mode: "madinahbus",
    label: "MadinahBus",
    useFor: "Hotel ↔ Nabawi, Sports Stadium, Durrat Al-Madinah, Sayed Alshuhda', Islamic University, AlKhaldiha, Bani Harithah.",
    avoidWhen: "It is after the last service or you have luggage to move between hotels.",
    band: "1.5–20 km",
  },
  {
    mode: "bolt",
    label: "Bolt",
    useFor: "1–3 people, short hops, ziarah circuits, shopping complexes, when the fare estimate is lower.",
    avoidWhen: "4+ passengers, big bags, airport runs with fixed timing, or peak surge.",
    band: "1–12 km",
  },
  {
    mode: "careem",
    label: "Careem",
    useFor: "Airport and station transfers, 4+ passengers, luggage, elderly pilgrims, scheduled Fajr rides, food delivery.",
    avoidWhen: "Short hops where Bolt or the bus is clearly cheaper and time is flexible.",
    band: "Any (ride + delivery)",
  },
  {
    mode: null,
    label: "Walk",
    useFor: "Within the central Haram ring, between hotel and gate, short errands in the evening.",
    avoidWhen: "Midday heat, with bags, or for pilgrims with limited mobility.",
    band: "0–1.5 km",
  },
];

export default async function MobilityPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const tripId = Number(id);
  const trip = await getTrip(tripId);
  if (!trip) notFound();

  const bookings = await getTripBookings(tripId);
  const itinerary = buildItinerary(toProfile(trip));

  return (
    <main className="mx-auto max-w-7xl space-y-6 px-5 py-8 sm:px-8">
      <div className="card p-5 sm:p-6">
        <p className="eyebrow">Output 03</p>
        <h2 className="mt-1 text-2xl text-ink">Transport &amp; mobility decision matrix</h2>
        <p className="mt-1 max-w-3xl text-[13px] leading-relaxed text-ink/60">
          Five modes, one verdict. The ranking weighs distance, group size, luggage, purpose, mobility
          needs and prayer-time congestion — the same decisions you would otherwise make in a hurry at
          the hotel lobby.
        </p>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {APPS.filter((app) => ["hhr", "careem", "bolt", "makkahbus", "madinahbus"].includes(app.key)).map(
            (app) => (
              <AppChip key={app.key} appKey={app.key} subtle />
            ),
          )}
          <span className="chip bg-mist text-ink/50 ring-ink/10">+ walking</span>
        </div>
      </div>

      <MobilityMatrix tripId={trip.id} />

      <section className="card overflow-hidden">
        <div className="border-b border-ink/10 bg-mist/40 px-5 py-3">
          <p className="eyebrow">Quick reference</p>
          <p className="mt-0.5 text-[13px] font-semibold text-ink">When to use which mode</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left">
            <thead>
              <tr className="border-b border-ink/10 text-[10px] uppercase tracking-[0.12em] text-ink/40">
                <th className="px-5 py-2 font-bold">Mode</th>
                <th className="px-3 py-2 font-bold">Typical band</th>
                <th className="px-3 py-2 font-bold">Use it for</th>
                <th className="px-5 py-2 font-bold">Avoid when</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink/10">
              {REFERENCE.map((row) => (
                <tr key={row.label} className="align-top">
                  <td className="px-5 py-3">
                    <p className="text-[12.5px] font-semibold text-ink">{row.label}</p>
                    {row.mode ? <AppChip appKey={row.mode} subtle /> : null}
                  </td>
                  <td className="px-3 py-3 text-[11.5px] text-ink/55">{row.band}</td>
                  <td className="px-3 py-3 text-[11.5px] leading-relaxed text-ink/65">{row.useFor}</td>
                  <td className="px-5 py-3 text-[11.5px] leading-relaxed text-ink/55">{row.avoidWhen}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="card p-5">
          <SectionHeading
            eyebrow="Logistics log"
            title="Tickets, permits & planned legs"
            lead="One place for the HHR QR reference, the Nusuk permit number and the airport transfer you booked."
          />
          <ul className="mt-4 space-y-2.5">
            {bookings.length === 0 ? (
              <li className="rounded-xl border border-dashed border-ink/20 p-4 text-center text-[12.5px] text-ink/50">
                Nothing logged yet. Save a recommended leg above, or add your HHR ticket below.
              </li>
            ) : (
              bookings.map((booking) => (
                <li key={booking.id} className="rounded-xl border border-ink/10 bg-white/70 p-3.5">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="chip bg-mist text-fern ring-ink/5">{booking.kind.toUpperCase()}</span>
                        {booking.provider ? (
                          <span className="text-[10.5px] uppercase tracking-[0.1em] text-ink/40">
                            {booking.provider}
                          </span>
                        ) : null}
                      </div>
                      <p className="mt-1 text-[13px] font-semibold text-ink">{booking.title}</p>
                      <p className="text-[11.5px] text-ink/55">
                        {booking.whenText || "Time not set"}
                        {booking.fromPlace ? ` · ${booking.fromPlace}` : ""}
                        {booking.toPlace ? ` → ${booking.toPlace}` : ""}
                      </p>
                      {booking.reference ? (
                        <p className="mt-1 font-mono text-[10.5px] text-ink/45">Ref {booking.reference}</p>
                      ) : null}
                      {booking.notes ? (
                        <p className="mt-1 text-[11px] leading-relaxed text-ink/45">{booking.notes}</p>
                      ) : null}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <form action={updateStatusAction} className="flex items-center gap-1">
                        <input type="hidden" name="bookingId" value={booking.id} />
                        <select
                          name="status"
                          defaultValue={booking.status}
                          className="rounded-md border border-ink/15 bg-white px-1.5 py-1 text-[10.5px] text-ink/70"
                        >
                          {BOOKING_STATUSES.map((status) => (
                            <option key={status} value={status}>
                              {status}
                            </option>
                          ))}
                        </select>
                        <button type="submit" className="btn-ghost px-2 py-1 text-[10.5px]">
                          Set
                        </button>
                      </form>
                      <form action={deleteBookingAction}>
                        <input type="hidden" name="bookingId" value={booking.id} />
                        <button
                          type="submit"
                          aria-label={`Delete ${booking.title}`}
                          className="rounded-md px-1.5 py-1 text-[13px] text-ink/35 transition hover:bg-clay/10 hover:text-clay"
                        >
                          ×
                        </button>
                      </form>
                    </div>
                  </div>
                </li>
              ))
            )}
          </ul>
        </div>

        <div className="space-y-5">
          <div className="card p-5">
            <p className="eyebrow">Add to the log</p>
            <h3 className="mt-1 text-lg text-ink">New ticket or transfer</h3>
            <form action={addBookingAction} className="mt-3 space-y-2.5">
              <input type="hidden" name="tripId" value={trip.id} />
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label htmlFor="bk-kind" className="field-label">
                    Type
                  </label>
                  <select id="bk-kind" name="kind" className="field" defaultValue="hhr">
                    {BOOKING_KINDS.map((kind) => (
                      <option key={kind.key} value={kind.key}>
                        {kind.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="bk-provider" className="field-label">
                    Provider / app
                  </label>
                  <input id="bk-provider" name="provider" className="field" placeholder="Nusuk / HHR / Careem" />
                </div>
              </div>
              <div>
                <label htmlFor="bk-title" className="field-label">
                  Title
                </label>
                <input
                  id="bk-title"
                  name="title"
                  className="field"
                  placeholder="HHR Makkah → Madinah · 5 seats"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label htmlFor="bk-when" className="field-label">
                    When
                  </label>
                  <input
                    id="bk-when"
                    name="whenText"
                    className="field"
                    placeholder={itinerary.dates.transferDate ? formatShort(itinerary.dates.transferDate) : "Day 2 · 11:00"}
                  />
                </div>
                <div>
                  <label htmlFor="bk-ref" className="field-label">
                    Reference
                  </label>
                  <input id="bk-ref" name="reference" className="field" placeholder="QR / permit no." />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label htmlFor="bk-from" className="field-label">
                    From
                  </label>
                  <input id="bk-from" name="fromPlace" className="field" placeholder="Station / hotel" />
                </div>
                <div>
                  <label htmlFor="bk-to" className="field-label">
                    To
                  </label>
                  <input id="bk-to" name="toPlace" className="field" placeholder="Station / airport" />
                </div>
              </div>
              <div>
                <label htmlFor="bk-status" className="field-label">
                  Status
                </label>
                <select id="bk-status" name="status" className="field" defaultValue="planned">
                  {BOOKING_STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="bk-notes" className="field-label">
                  Notes
                </label>
                <textarea id="bk-notes" name="notes" rows={2} className="field" placeholder="Seat / carriage, gate, luggage" />
              </div>
              <button type="submit" className="btn-primary w-full text-[12.5px]">
                Add to logistics log
              </button>
            </form>
          </div>

          <Callout title="Intercity reminder" tone="fern">
            {itinerary.dates.transferDate
              ? `Your planned transfer is ${formatShort(itinerary.dates.transferDate)}. Arrive at the HHR station 45 minutes early with passports for every passenger, and keep a screenshot of each QR ticket offline.`
              : "This trip stays in one city. If you fly out of Jeddah, budget 90 minutes for the road transfer on departure day."}
          </Callout>
        </div>
      </section>
    </main>
  );
}
