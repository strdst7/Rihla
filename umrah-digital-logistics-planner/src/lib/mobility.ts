import type { AppKey } from "@/lib/apps";

export type MobilityCity = "makkah" | "madinah" | "intercity";

export type MobilityPurpose =
  | "haram"
  | "ziarah"
  | "shopping"
  | "airport"
  | "station"
  | "dining"
  | "city";

export type MobilityInput = {
  city: MobilityCity;
  distanceKm: number;
  travellers: number;
  luggage: number;
  purpose: MobilityPurpose;
  mobilityLimited: boolean;
  peak: boolean;
};

export type MobilityMode =
  | "walk"
  | "makkahbus"
  | "madinahbus"
  | "bolt"
  | "careem"
  | "delivery"
  | "hhr";

export type MobilityOption = {
  mode: MobilityMode;
  app: AppKey | null;
  label: string;
  score: number;
  eta: string;
  cost: string;
  rating: "Best fit" | "Strong alternative" | "Workable" | "Avoid today";
  reasons: string[];
  cautions: string[];
};

export const PURPOSE_LABELS: Record<MobilityPurpose, string> = {
  haram: "Haram / mosque run",
  ziarah: "Ziarah site circuit",
  shopping: "Shopping complex & gifts",
  airport: "Airport transfer",
  station: "HHR station transfer",
  dining: "Meal / groceries",
  city: "General city errand",
};

export const CITY_LABELS: Record<MobilityCity, string> = {
  makkah: "Makkah",
  madinah: "Madinah",
  intercity: "Makkah ↔ Madinah ↔ Jeddah",
};

export const MODE_META: Record<
  MobilityMode,
  { label: string; app: AppKey | null; blurb: string; glyph: string }
> = {
  walk: {
    label: "Walk",
    app: null,
    blurb: "Free, shortest option when you are inside the central ring.",
    glyph: "🚶",
  },
  makkahbus: {
    label: "MakkahBus",
    app: "makkahbus",
    blurb: "Official Royal Commission bus — cheap, dedicated lanes, frequent.",
    glyph: "🚌",
  },
  madinahbus: {
    label: "MadinahBus",
    app: "madinahbus",
    blurb: "Official Madinah bus connecting pilgrim pickup points.",
    glyph: "🚌",
  },
  bolt: {
    label: "Bolt",
    app: "bolt",
    blurb: "Cheapest ride-hailing for short hops with 1–3 passengers.",
    glyph: "⚡",
  },
  careem: {
    label: "Careem",
    app: "careem",
    blurb: "XL cars, luggage, airport runs and scheduled rides.",
    glyph: "🚗",
  },
  delivery: {
    label: "Careem food delivery",
    app: "careem",
    blurb: "Meals, water and groceries to the hotel — no trip needed.",
    glyph: "🍽️",
  },
  hhr: {
    label: "HHR Train",
    app: "hhr",
    blurb: "Haramain High Speed Railway — fixed timings, no traffic.",
    glyph: "🚄",
  },
};

const money = (n: number) => `≈ SAR ${Math.round(n).toLocaleString("en-US")}`;
const minutes = (n: number) => `${Math.max(3, Math.round(n))} min`;

export function rankMobility(input: MobilityInput): {
  options: MobilityOption[];
  recommendation: MobilityOption;
  headline: string;
  detail: string;
} {
  const distance = Math.max(0.2, Math.min(500, input.distanceKm));
  const travellers = Math.max(1, Math.min(20, input.travellers));
  const luggage = Math.max(0, Math.min(8, input.luggage));
  const options: MobilityOption[] = [];

  const push = (option: MobilityOption) => options.push({ ...option, score: Math.max(0, Math.min(100, Math.round(option.score))) });

  if (input.city !== "intercity") {
    const walkScore =
      (distance <= 1.5 ? 92 : distance <= 3 ? 62 : distance <= 6 ? 28 : 6) -
      (luggage > 0 ? 30 : 0) -
      (input.mobilityLimited ? 45 : 0) -
      (input.peak ? 8 : 0) -
      (travellers > 5 ? 6 : 0);
    push({
      mode: "walk",
      app: null,
      label: "Walk",
      score: walkScore,
      eta: minutes(distance * 13),
      cost: "Free",
      rating: "Best fit",
      reasons: [
        distance <= 1.5 ? "You are inside the central walking ring." : "No waiting and no fare.",
        "Ideal after Maghrib when vehicles queue at the gates.",
      ],
      cautions: [
        luggage > 0 ? "Not with luggage — marble + heat + bags is punishing." : "Carry water and keep to shaded walkways at midday.",
        input.mobilityLimited ? "Too far for limited mobility today." : "Agree a meeting point if the group splits.",
      ],
    });

    const busMode: MobilityMode = input.city === "makkah" ? "makkahbus" : "madinahbus";
    const busScore =
      (distance >= 1.5 && distance <= 20 ? 82 : distance < 1.5 ? 48 : 34) +
      (input.peak ? 12 : 0) +
      (travellers >= 4 ? 10 : 0) -
      (luggage > 0 ? 34 : 0) -
      (input.mobilityLimited ? 14 : 0) -
      (input.purpose === "airport" || input.purpose === "station" ? 20 : 0);
    push({
      mode: busMode,
      app: busMode,
      label: MODE_META[busMode].label,
      score: busScore,
      eta: minutes(10 + distance * 2.8),
      cost: `≈ SAR ${4 * travellers}–${8 * travellers} total`,
      rating: "Strong alternative",
      reasons: [
        "Fixed, very low fare and a dedicated route network around the Haram.",
        input.peak ? "Beats cars in peak congestion." : "Good value for a group without luggage.",
      ],
      cautions: [
        "Check the interactive map for the nearest stop and last service time.",
        input.mobilityLimited ? "Walking to/from stops may be the hardest part of the trip." : "Keep small change or a loaded transport card.",
      ],
    });

    push({
      mode: "bolt",
      app: "bolt",
      label: "Bolt",
      score:
        58 +
        (distance <= 8 ? 14 : 0) +
        (travellers <= 3 ? 10 : -16) -
        (luggage > 0 ? 26 : 0) +
        (input.mobilityLimited ? 6 : 0) -
        (input.peak ? 10 : 0) +
        (input.purpose === "ziarah" ? 8 : 0),
      eta: minutes(5 + distance * 2.1),
      cost: money(10 + distance * 1.9),
      rating: "Strong alternative",
      reasons: [
        "Door-to-door with fare shown before you book.",
        input.purpose === "ziarah" ? "Easy multi-stop ziarah: re-book each leg." : "Cheapest ride-hailing for light, small groups.",
      ],
      cautions: [
        "Surge pricing around prayer times.",
        "Set the pickup pin at the actual gate, not the district centre.",
      ],
    });

    push({
      mode: "careem",
      app: "careem",
      label: "Careem",
      score:
        50 +
        (travellers >= 3 ? 20 : 0) +
        (luggage > 0 ? 24 : 0) +
        (input.mobilityLimited ? 18 : 0) +
        (input.purpose === "airport" || input.purpose === "station" ? 26 : 0) +
        (distance > 8 ? 8 : 0) +
        (input.peak ? 4 : 0),
      eta: minutes(6 + distance * 2.3),
      cost: money((14 + distance * 2.3) * (travellers > 4 || luggage > 2 ? 1.55 : 1)),
      rating: "Strong alternative",
      reasons: [
        travellers > 4 ? "XL vehicles fit the whole group plus bags." : "Reliable scheduled rides and fixed airport fares.",
        input.purpose === "airport" || input.purpose === "station" ? "Best choice for a fixed, time-critical departure." : "Drivers know hotel gates well.",
      ],
      cautions: ["Slightly pricier than Bolt for the same short hop.", "Book 20–30 minutes ahead for Fajr departures."],
    });

    if (input.purpose === "dining") {
      push({
        mode: "delivery",
        app: "careem",
        label: "Careem food delivery",
        score: 76 + (travellers >= 4 ? 12 : 0) + (input.peak ? 8 : 0) + (input.mobilityLimited ? 6 : 0),
        eta: minutes(35),
        cost: money(18 + travellers * 16),
        rating: "Best fit",
        reasons: [
          "No one leaves the hotel — useful between Maghrib and Isha.",
          "Groceries and water for tomorrow's breakfast can be added to the same order.",
        ],
        cautions: ["Confirm the hotel accepts delivery at the lobby, not the street.", "Order before the post-Isha rush."],
      });
    }
  } else {
    push({
      mode: "hhr",
      app: "hhr",
      label: "HHR Train",
      score:
        80 +
        (distance > 100 ? 12 : 0) +
        (luggage > 0 ? 6 : 0) -
        (luggage > 3 ? 12 : 0) +
        (travellers >= 4 ? 4 : 0) -
        (input.purpose === "airport" && distance < 40 ? 35 : 0),
      eta: minutes(35 + distance * 0.33),
      cost: `≈ SAR ${Math.round(60 + distance * 0.2)}–${Math.round((60 + distance * 0.2) * 2.3)} / pax`,
      rating: "Best fit",
      reasons: [
        "Reserved seat, ~2h 20m Makkah ↔ Madinah, immune to highway traffic.",
        "Fixed timetable makes planning Raudhah and airport legs predictable.",
      ],
      cautions: [
        "Arrive 45 minutes early; tickets and names must match passports.",
        "Heavy luggage: there are racks, but allow extra time at the station.",
      ],
    });

    push({
      mode: "careem",
      app: "careem",
      label: "Careem intercity",
      score:
        52 + (travellers >= 4 ? 16 : 0) + (luggage > 2 ? 12 : 0) + (input.mobilityLimited ? 16 : 0) +
        (distance < 60 ? 18 : -6),
      eta: minutes(distance * 1.35),
      cost: money((90 + distance * 2.6) * (travellers > 4 ? 1.4 : 1)),
      rating: "Strong alternative",
      reasons: [
        "Door-to-door with no station transfer and every bag in the boot.",
        input.mobilityLimited ? "Kindest option for elderly pilgrims or a wheelchair." : "Flexible departure time and group seating.",
      ],
      cautions: ["Traffic on the Jeddah–Makkah corridor can add an hour.", "Agree the full fare and tolls before starting."],
    });
  }

  const sorted = options.sort((a, b) => b.score - a.score);
  const withRatings = sorted.map((option, index) => {
    if (option.score < 35) return { ...option, rating: "Avoid today" as const };
    if (index === 0) return { ...option, rating: "Best fit" as const };
    if (option.score >= 70) return { ...option, rating: "Strong alternative" as const };
    return { ...option, rating: "Workable" as const };
  });

  const recommendation = withRatings[0];
  const headline = `Use ${recommendation.label} for ${CITY_LABELS[input.city].toLowerCase()} · ${PURPOSE_LABELS[input.purpose].toLowerCase()}`;
  const detail = `${recommendation.reasons[0]} ${recommendation.cautions[0]}`;
  return { options: withRatings, recommendation, headline, detail };
}

export const BOOKING_KINDS = [
  { key: "hhr", label: "HHR train ticket" },
  { key: "raudhah", label: "Raudhah permit (Nusuk)" },
  { key: "ride", label: "Ride / transfer" },
  { key: "bus", label: "City bus pass" },
  { key: "hotel", label: "Hotel stay" },
  { key: "flight", label: "Flight" },
  { key: "other", label: "Other" },
] as const;

export const BOOKING_STATUSES = ["planned", "booked", "confirmed", "done"] as const;
