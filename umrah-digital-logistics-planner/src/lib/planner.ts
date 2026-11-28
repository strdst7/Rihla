import type { AppKey, StayCity } from "@/lib/apps";
import { CITY_PROFILES } from "@/lib/apps";
import { addDays, diffDays, formatMedium, formatShort } from "@/lib/dates";

export type TripProfile = {
  name: string;
  groupType: string;
  groupSize: number;
  arrivalCity: string;
  departureCity: string;
  startDate: string;
  endDate: string;
  nightsMakkah: number;
  nightsMadinah: number;
  makkahArea: string;
  madinahArea: string;
  priorities: string[];
  notes: string;
};

export type Stay = { city: StayCity; nights: number; startDay: number };

export type PlanBlock = {
  time: string;
  title: string;
  detail: string;
  app?: AppKey;
};

export type DayKind = "arrival" | "stay" | "transfer" | "departure";

export type DayPlan = {
  day: number;
  dateISO: string;
  city: StayCity;
  kind: DayKind;
  title: string;
  focus: string;
  location: string;
  blocks: PlanBlock[];
  apps: AppKey[];
};

export type PlanPhase = {
  label: string;
  when: string;
  city: string;
  summary: string;
  apps: AppKey[];
  dayFrom?: number;
  dayTo?: number;
};

export type PlanWindow = {
  key: string;
  label: string;
  dateISO: string;
  lead: string;
  detail: string;
  app: AppKey;
};

export type TaskTemplate = {
  phase: string;
  appKey: AppKey;
  title: string;
  detail: string;
  dueLabel: string;
};

export type TaskPhase =
  | "Before you fly"
  | "Arrival day"
  | "In Makkah"
  | "In Madinah"
  | "Departure day";

export const TASK_PHASES: TaskPhase[] = [
  "Before you fly",
  "Arrival day",
  "In Makkah",
  "In Madinah",
  "Departure day",
];

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));
const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

export function orderedStays(trip: Pick<TripProfile, "arrivalCity" | "nightsMakkah" | "nightsMadinah">): Stay[] {
  const makkah = clamp(trip.nightsMakkah ?? 0, 0, 30);
  const madinah = clamp(trip.nightsMadinah ?? 0, 0, 30);
  const arrivalsFirstMadinah = trip.arrivalCity === "madinah";
  const raw: StayCity[] = arrivalsFirstMadinah ? ["madinah", "makkah"] : ["makkah", "madinah"];
  const stays: Stay[] = [];
  let startDay = 1;
  for (const city of raw) {
    const nights = city === "makkah" ? makkah : madinah;
    if (nights > 0) {
      stays.push({ city, nights, startDay });
      startDay += nights;
    }
  }
  if (stays.length === 0) {
    stays.push({ city: "makkah", nights: 2, startDay: 1 });
  }
  return stays;
}

export function tripDates(trip: Pick<TripProfile, "startDate" | "nightsMakkah" | "nightsMadinah" | "arrivalCity">) {
  const stays = orderedStays(trip);
  const totalNights = stays.reduce((sum, s) => sum + s.nights, 0);
  const endDate = addDays(trip.startDate, totalNights);
  const makkah = stays.find((s) => s.city === "makkah");
  const madinah = stays.find((s) => s.city === "madinah");
  const transfer = stays.length > 1 ? stays[1] : null;
  const transferDate = transfer ? addDays(trip.startDate, transfer.startDay - 1) : null;
  return {
    stays,
    totalNights,
    totalDays: totalNights + 1,
    endDate,
    makkahStart: makkah ? addDays(trip.startDate, makkah.startDay - 1) : null,
    madinahStart: madinah ? addDays(trip.startDate, madinah.startDay - 1) : null,
    transferDate,
    departureDate: endDate,
  };
}

function hotelLabel(trip: TripProfile, city: StayCity): string {
  const area = city === "makkah" ? trip.makkahArea : trip.madinahArea;
  return area?.trim() ? area.trim() : city === "makkah" ? "Haram-adjacent hotel" : "Markaziyah hotel";
}

function makkahArrivalBlocks(trip: TripProfile): PlanBlock[] {
  const area = hotelLabel(trip, "makkah");
  const fromJeddah = trip.arrivalCity !== "madinah";
  return [
    {
      time: "On landing",
      title: fromJeddah ? "Jeddah (JED) arrival" : "Madinah (MED) → Makkah",
      detail: fromJeddah
        ? "Clear immigration, keep the Nusuk registration and visa page open on your phone. Collect bags before booking the car."
        : "Land in Madinah, then take the HHR or a Careem XL straight to Makkah — roughly 3 hours door to door.",
      app: "nusuk",
    },
    {
      time: "Transfer",
      title: `Reach ${area}`,
      detail: "Book a Careem XL for the group with luggage (fixed airport fare), or the HHR from Jeddah Airport T1 to Makkah station and a short Careem hop to the hotel gate.",
      app: "careem",
    },
    {
      time: "Check-in",
      title: "Drop bags, confirm ihram",
      detail: "Change into ihram if you have not already at the miqat. Two white unstitched sheets for men, modest loose clothing for women. Fragrance-free soap, no cutting nails or hair.",
      app: "ikhlas",
    },
    {
      time: "First salah",
      title: "Pray at Masjid al-Haram",
      detail: "Open ikhlas.com for the confirmed waktu solat and Qibla direction, then walk to the Haram for the next jamaah. Enter with your right foot and keep the du'a of entry on screen.",
      app: "ikhlas",
    },
    {
      time: "After Isha",
      title: "Umrah tonight if you have energy",
      detail: "Follow the Umrah Guide step by step in ikhlas.com. If the group is tired, sleep first — the rites are valid any time and the guide is in your Rites tab.",
      app: "ikhlas",
    },
    {
      time: "Late",
      title: "Hydrate and eat in",
      detail: "Order dinner or breakfast supplies through Careem delivery to the hotel lobby so nobody has to leave the Haram early.",
      app: "careem",
    },
  ];
}

function umrahDayBlocks(): PlanBlock[] {
  return [
    {
      time: "Before Fajr",
      title: "Ihram and intention pending",
      detail: "If you have not entered ihram yet, take a bath, wear the sheets and prepare to don the intention at the miqat or the hotel before entering the Haram.",
      app: "ikhlas",
    },
    {
      time: "At the miqat",
      title: "Niat ihram + talbiyah",
      detail: "State the intention for Umrah, then recite Labbayk Allahumma labbayk continuously. Keep the Guide's ihram restrictions card open: no perfume, no cutting hair/nails, no marital intimacy.",
      app: "ikhlas",
    },
    {
      time: "Enter Haram",
      title: "Tawaf: seven laps anticlockwise",
      detail: "Start level with the Hajar al-Aswad, say Bismillah Allahu Akbar and point. Count seven circuits with the counter in ikhlas.com; men jog in the first three if space allows.",
      app: "ikhlas",
    },
    {
      time: "After tawaf",
      title: "Two rak'ah + Zamzam",
      detail: "Pray two rak'ah behind Maqam Ibrahim if possible, otherwise anywhere in the masjid, then drink Zamzam and make du'a.",
      app: "ikhlas",
    },
    {
      time: "Sa'i",
      title: "Safa → Marwah, seven laps",
      detail: "Begin at Safa facing the Kaaba, then walk to Marwah. Men jog between the green markers. Use the Guide's per-lap du'a prompts; groups of 6+ agree a meeting point before starting.",
      app: "ikhlas",
    },
    {
      time: "Tahallul",
      title: "Cut hair — rites complete",
      detail: "Men shave or trim; women cut a fingertip length. All ihram restrictions are lifted. Tick tahallul in the Rites tab and note the time you finished.",
      app: "ikhlas",
    },
    {
      time: "After",
      title: "Rest + logistics reset",
      detail: "Electrolytes and a light meal via Careem delivery. Then plan the Raudhah permit reminder, HHR tickets and tomorrow's ziarah in the Plan tab.",
      app: "careem",
    },
  ];
}

function makkahStayBlocks(trip: TripProfile, dayWithinCity: number): PlanBlock[] {
  const area = hotelLabel(trip, "makkah");
  const variants: PlanBlock[][] = [
    [
      {
        time: "After Fajr",
        title: "Haram until sunrise",
        detail: "Stay for the post-Fajr Quran portion with ikhlas.com. Tawaf is calmest now; then return to the hotel for breakfast before the heat.",
        app: "ikhlas",
      },
      {
        time: "Mid-morning",
        title: "MakkahBus neighbourhood run",
        detail: "Use the MakkahBus interactive map to ride from the Haram perimeter to Al-Shuhada, Al-Kakiyyah or Ju'ranah. Confirm next-arrival in the app and keep the stop name in Arabic.",
        app: "makkahbus",
      },
      {
        time: "Asr",
        title: "Errands + shopping complex",
        detail: "Bolt short hops to Abraj Al Bait / a nearby shopping complex for essentials: ihram spares, unscented toiletries, SIM top-up, prayer mat.",
        app: "bolt",
      },
      {
        time: "Maghrib",
        title: "Haram jamaah and du'a",
        detail: "Aim to be inside 45 minutes early on busy evenings. Rely on the ikhlas waktu solat and iqamah gap rather than a guess.",
        app: "ikhlas",
      },
      {
        time: "After Isha",
        title: "Dinner delivered",
        detail: "Order Saudi staples (kabsah, mandi) to the hotel through Careem food delivery and eat before the group scatters.",
        app: "careem",
      },
    ],
    [
      {
        time: "Early",
        title: "Second Umrah from Masjid Aisha",
        detail: "For a repeat Umrah, go to Masjid Aisha (Tan'eem) on the MakkahBus / Bolt, enter ihram there, then return. Do not reuse the first ihram without renewing the miqat.",
        app: "makkahbus",
      },
      {
        time: "After Dhuhr",
        title: "Ziarah circuit",
        detail: "Bolt to a viewpoint at Jabal al-Nour or Jabal Thawr, then Mina → Arafat → Muzdalifah. Agree the fare and waiting time in-app; a half-day hire is often kinder for elderly pilgrims.",
        app: "bolt",
      },
      {
        time: "Asr",
        title: "Rest + Quran",
        detail: "Recharge devices and revisit the Umrah Guide reflections. Remind children of the group meeting point and today's prayer plan.",
        app: "ikhlas",
      },
      {
        time: "Evening",
        title: "MakkahBus to the Haram",
        detail: "Skip congested roads with the official bus instead of a car at peak hours; estimate travel time in the app before leaving.",
        app: "makkahbus",
      },
    ],
    [
      {
        time: "After Fajr",
        title: "Multazam and tahajjud",
        detail: "Use the quieter hours for du'a at the Multazam and extra tawaf. Keep your group's gate number saved on your phone.",
        app: "ikhlas",
      },
      {
        time: "Midday",
        title: "Souq run to Al-Aziziyah",
        detail: "Bolt for a fixed short hop to a shopping complex for gifts: ajwa dates, Zamzam accessories, prayer garments. Keep the return leg ready in the app.",
        app: "bolt",
      },
      {
        time: "Asr → Isha",
        title: "Haram block",
        detail: "Stack Asr, Maghrib and Isha in the Haram if the group can manage it. Stay hydrated; use the Careem app to drop water and snacks at the hotel for later.",
        app: "careem",
      },
    ],
  ];
  const picked = variants[Math.max(0, dayWithinCity - 2) % variants.length];
  const trimmed: PlanBlock[] = [
    {
      time: "All day",
      title: `Base: ${area}`,
      detail: `Today's loop is built around ${CITY_PROFILES.makkah.anchor}. Walk if you are within 15 minutes of the Haram; otherwise MakkahBus for the group and Bolt for two or fewer people.`,
      app: dayWithinCity % 2 === 0 ? "makkahbus" : "bolt",
    },
    ...picked,
  ];
  return trimmed;
}

function madinahArrivalBlocks(trip: TripProfile, incoming: boolean): PlanBlock[] {
  const area = hotelLabel(trip, "madinah");
  return [
    {
      time: "Transfer",
      title: incoming ? "Makkah → Madinah by HHR" : "Madinah airport → hotel",
      detail: incoming
        ? "Take the Haramain High Speed Railway from Makkah (Rusaifah) station — around 2h 20m to Madinah Al Haramain station. Arrive 45 minutes early with your passport and QR ticket."
        : `Land at Madinah (MED), then a Careem for the ~20-minute drive to ${area}.`,
      app: incoming ? "hhr" : "careem",
    },
    {
      time: "Check-in",
      title: "Drop bags, then Nusuk",
      detail: "Before anything else: open Nusuk, verify the pilgrim profile and book or confirm the Raudhah slot for tomorrow's first session. Slots release ahead of time and popular hours vanish.",
      app: "nusuk",
    },
    {
      time: "First salah",
      title: "Masjid an-Nabawi and salam",
      detail: "Pray, then greet the Prophet ﷺ at the sacred chamber from the permitted area. Keep the Qibla and prayer times from ikhlas.com handy for the return walk.",
      app: "ikhlas",
    },
    {
      time: "Evening",
      title: "Quiet settle-in",
      detail: "Walk the courtyard, fetch water, and order an early dinner via Careem so the group is fresh for the Raudhah slot.",
      app: "careem",
    },
  ];
}

function madinahStayBlocks(trip: TripProfile, dayWithinCity: number): PlanBlock[] {
  const area = hotelLabel(trip, "madinah");
  const variants: PlanBlock[][] = [
    [
      {
        time: "Raudhah slot",
        title: "Raudhah permit — arrive early",
        detail: "Carry your passport and the Nusuk QR permit for every pilgrim. Enter through the designated gate, keep the group together, and use the du'a list in ikhlas.com. The slot is timed — being 15 minutes early matters.",
        app: "nusuk",
      },
      {
        time: "After the slot",
        title: "Salam + 40 prayers intention",
        detail: "Greet the Prophet ﷺ, then pray in the masjid. Many pilgrims aim to complete forty prayers here — log the plan per prayer in the Routine tab so nobody loses count.",
        app: "ikhlas",
      },
      {
        time: "After Dhuhr",
        title: "Ziarah: Quba, Qiblatain, Uhud",
        detail: "Bolt is ideal for the three-stop circuit. Ask the driver to wait or re-book each leg; keep the Arabic names copied so the pickup pin is right. Quba is the furthest stop, so start there.",
        app: "bolt",
      },
      {
        time: "Maghrib",
        title: "Nabawi jamaah",
        detail: "Check the waktu solat and gate opening in ikhlas.com; the courtyards fill early on Thursday and Friday.",
        app: "ikhlas",
      },
    ],
    [
      {
        time: "Morning",
        title: "MadinahBus city loop",
        detail: "Ride the official MadinahBus from the centre toward the Sports Stadium / Durrat Al-Madinah or AlKhaldiha. Check the interactive map for the stop nearest the hotel and the last service time.",
        app: "madinahbus",
      },
      {
        time: "Mid-morning",
        title: "Dates market & gifts",
        detail: "Bolt to a dates farm outlet for Ajwa, then a shopping complex for gifts. Splitting the group with Bolt is cheaper than one Careem XL when you have no luggage.",
        app: "bolt",
      },
      {
        time: "Asr",
        title: "Baqi' and reflection",
        detail: "Visit the Baqi' graveyard area, make du'a and rest. Keep liquids up — the courtyard walk is longer than it looks.",
        app: "ikhlas",
      },
      {
        time: "Evening",
        title: "Family dinner in",
        detail: "Order through Careem delivery and eat at the hotel; then pre-pack for tomorrow and charge all devices and power banks.",
        app: "careem",
      },
    ],
    [
      {
        time: "After Fajr",
        title: "Quran khatm time",
        detail: "Use the digital Al-Quran in ikhlas.com for a daily juz'. Complete forty-prayer goals here if you are still counting.",
        app: "ikhlas",
      },
      {
        time: "Afternoon",
        title: "Islamic University / AlKhaldiha trip",
        detail: "MadinahBus for a simple cross-city run; Bolt if the group is small or the heat is intense. Keep the return stop pinned before boarding.",
        app: "madinahbus",
      },
      {
        time: "Maghrib → Isha",
        title: "Nabawi evenings",
        detail: "The courtyards are at their best after sunset. Keep the gate number and hotel pin in the same phone note.",
        app: "ikhlas",
      },
    ],
  ];
  const picked = variants[Math.max(0, dayWithinCity - 2) % variants.length];
  return [
    {
      time: "All day",
      title: `Base: ${area}`,
      detail: `Today's movement is anchored on ${CITY_PROFILES.madinah.anchor}. The Raudhah permit is the only fixed appointment — book transport around it, not the other way round.`,
      app: "nusuk",
    },
    ...picked,
  ];
}

function transferBlocks(trip: TripProfile): PlanBlock[] {
  const fromMakkah = trip.arrivalCity !== "madinah";
  const from = fromMakkah ? "Makkah (Rusaifah)" : "Madinah";
  const to = fromMakkah ? "Madinah" : "Makkah";
  return [
    {
      time: "Checkout",
      title: "Bags out, hotel → station",
      detail: "Allow 60–75 minutes from hotel door to platform in Makkah and 30 minutes in Madinah. Use Careem XL with luggage; MakkahBus only if you are travelling light.",
      app: "careem",
    },
    {
      time: "HHR",
      title: `${from} → ${to}`,
      detail: `Haramain High Speed Railway, roughly 2h 20m. Have the passport and QR ticket for each passenger ready at the gate; board the carriage printed on your ticket. Book early — peak services sell out.`,
      app: "hhr",
    },
    {
      time: "On arrival",
      title: "Station → hotel",
      detail: fromMakkah
        ? "From Madinah Al Haramain station a Careem takes 20–25 minutes to the Markaziyah. Keep the Nusuk permit reminder for tonight."
        : "From Makkah Rusaifah station, take a Careem XL or the MakkahBus if you are luggage-free.",
      app: fromMakkah ? "careem" : "bolt",
    },
    {
      time: "Evening",
      title: fromMakkah ? "Raudhah permit + Nabawi" : "First Umrah after Isha",
      detail: fromMakkah
        ? "Confirm tomorrow's Raudhah slot in Nusuk and pray at Masjid an-Nabawi. Keep the first evening light."
        : "Enter ihram at the miqat before arrival, or renew at Masjid Aisha. Follow the ikhlas Umrah Guide from niat to tahallul.",
      app: fromMakkah ? "nusuk" : "ikhlas",
    },
  ];
}

function departureBlocks(trip: TripProfile, lastCity: StayCity): PlanBlock[] {
  const flyingJeddah = trip.departureCity !== "madinah";
  const needsHhr = flyingJeddah && lastCity === "madinah";
  const routeDetail = needsHhr
    ? "Madinah Al Haramain → Makkah (Rusaifah) by HHR, then a Careem to Jeddah airport. Allow 5 hours door to door for an international flight, or book the HHR straight through to Jeddah Airport T1 if the service runs."
    : lastCity === "madinah"
      ? "A Careem from the Markaziyah to Madinah (MED) airport takes about 20 minutes — pre-book it for an early flight and confirm the terminal."
      : "Makkah has no airport: take a pre-booked Careem XL (about 1h 15m) or the HHR to Jeddah Airport T1 if the departure time fits.";
  return [
    {
      time: "Morning",
      title: lastCity === "makkah" ? "Farewell tawaf (tawaf al-wida')" : "Farewell salam at the Nabawi",
      detail:
        lastCity === "makkah"
          ? "Perform the farewell tawaf before leaving Makkah, make your closing du'a at the Multazam if it is accessible, and return to the hotel with a 3-hour buffer."
          : "Give the final salam, pray two rak'ah and leave enough time for the courtyard walk. Keep the group together through the gates.",
      app: "ikhlas",
    },
    {
      time: "Checkout",
      title: needsHhr ? "Hotel → HHR station → Jeddah" : "Hotel → airport",
      detail: `${routeDetail} Keep luggage tags, passport copies and all QR tickets in one pouch.`,
      app: needsHhr ? "hhr" : "careem",
    },
    {
      time: "At the airport",
      title: "Zamzam, dates and documents",
      detail:
        "Check your airline's Zamzam allowance before packing, weigh the bags at the hotel, and do a final prayer check in ikhlas.com. Keep the app stack installed for your next trip.",
      app: "careem",
    },
    {
      time: "Before boarding",
      title: "Close the loop in the planner",
      detail:
        "Mark the remaining checklist items, save the trip for reference, and note what you would do differently — the fastest way to plan a calmer second Umrah.",
      app: "ikhlas",
    },
  ];
}

function uniqueApps(blocks: PlanBlock[]): AppKey[] {
  const seen: AppKey[] = [];
  for (const b of blocks) {
    if (b.app && !seen.includes(b.app)) seen.push(b.app);
  }
  return seen;
}

export function buildItinerary(trip: TripProfile): {
  days: DayPlan[];
  phases: PlanPhase[];
  windows: PlanWindow[];
  dates: ReturnType<typeof tripDates>;
} {
  const dates = tripDates(trip);
  const { stays, totalDays } = dates;
  const days: DayPlan[] = [];
  let umrahPlanned = false;

  for (let day = 1; day <= totalDays; day += 1) {
    const dateISO = addDays(trip.startDate, day - 1);
    let city: StayCity = stays[0].city;
    let kind: DayKind = "stay";

    if (stays.length === 1) {
      const only = stays[0];
      city = only.city;
      if (day === 1) kind = "arrival";
      else if (day === totalDays) kind = "departure";
      else kind = "stay";
    } else {
      const [first, second] = stays;
      if (day <= first.nights) {
        city = first.city;
        kind = day === 1 ? "arrival" : "stay";
      } else if (day === first.nights + 1) {
        city = second.city;
        kind = "transfer";
      } else if (day <= first.nights + second.nights) {
        city = second.city;
        kind = "stay";
      } else {
        city = second.city;
        kind = "departure";
      }
    }

    const stay = stays.find((s) => s.city === city)!;
    const dayWithinCity = day - stay.startDay + 1;
    let blocks: PlanBlock[] = [];
    let title = "";
    let focus = "";
    let location = "";

    if (city === "makkah") {
      location = `${CITY_PROFILES.makkah.anchor} · ${hotelLabel(trip, "makkah")}`;
      if (kind === "arrival") {
        blocks = makkahArrivalBlocks(trip);
        title = "Arrive, settle, first salah in the Haram";
        focus = "Land, transfer, check in and open the Umrah Guide.";
        umrahPlanned = true;
      } else if (kind === "departure") {
        blocks = departureBlocks(trip, "makkah");
        title = "Farewell Makkah and onward travel";
        focus = "Farewell rites, checkout and a calm airport run.";
      } else if (!umrahPlanned || dayWithinCity === 2) {
        blocks = umrahDayBlocks();
        title = "Umrah rites: niat ihram → tahallul";
        focus = "Today is built around completing the rites properly, unhurried.";
        umrahPlanned = true;
      } else {
        blocks = makkahStayBlocks(trip, dayWithinCity);
        title = dayWithinCity % 2 === 0 ? "Makkah immersion & local ziarah" : "Worship, errands and the city";
        focus = "Balance Haram time with practical errands and rest.";
      }
    } else {
      location = `${CITY_PROFILES.madinah.anchor} · ${hotelLabel(trip, "madinah")}`;
      if (kind === "arrival") {
        blocks = madinahArrivalBlocks(trip, false);
        title = "Arrive Madinah, lock the Raudhah permit";
        focus = "Nusuk registration first, then the first salam.";
      } else if (kind === "transfer") {
        blocks = transferBlocks(trip);
        title = "Intercity transfer by Haramain High Speed Railway";
        focus = "Makkah → Madinah with reserved seats and luggage handled.";
      } else if (kind === "departure") {
        blocks = departureBlocks(trip, "madinah");
        title = "Farewell Madinah and journey home";
        focus = "Final salam, checkout and airport transfer.";
      } else if (dayWithinCity <= 2) {
        blocks = madinahStayBlocks(trip, dayWithinCity);
        title = "Raudhah visit & Madinah ziarah";
        focus = "The permit slot is the anchor; everything else flexes around it.";
      } else {
        blocks = madinahStayBlocks(trip, dayWithinCity);
        title = "Nabawi rhythm & city errands";
        focus = "Forty-prayer intention, Quran, dates and gifts.";
      }
    }

    days.push({
      day,
      dateISO,
      city,
      kind,
      title,
      focus,
      location,
      blocks,
      apps: uniqueApps(blocks),
    });
  }

  const priorityBoost = (trip.priorities ?? []).length > 0;
  const phases: PlanPhase[] = [
    {
      label: "Phase 0 · Pre-departure setup",
      when: `${formatShort(addDays(trip.startDate, -30))} → ${formatShort(addDays(trip.startDate, -1))}`,
      city: "Home",
      summary:
        "Install and configure all seven apps, finish Nusuk profiles, lock HHR tickets and read the ikhlas Umrah Guide end to end.",
      apps: ["ikhlas", "nusuk", "hhr", "careem", "bolt", "makkahbus", "madinahbus"],
    },
    ...stays.map((stay, index) => ({
      label: `Phase ${index + 1} · ${CITY_PROFILES[stay.city].label} (${plural(stay.nights, "night")})`,
      when: `${formatShort(addDays(trip.startDate, stay.startDay - 1))} → ${formatShort(addDays(trip.startDate, stay.startDay + stay.nights - 1))}`,
      city: CITY_PROFILES[stay.city].anchor,
      summary:
        stay.city === "makkah"
          ? "Rites first, then Haram rhythm: MakkahBus loops, Bolt ziarah hops and Careem deliveries so the group stays fresh."
          : "Raudhah permit is the fixed point. Build ziarah, MadinahBus loops and meals around the Nusuk slot.",
      apps: (stay.city === "makkah"
        ? ["ikhlas", "nusuk", "makkahbus", "bolt", "careem"]
        : ["ikhlas", "nusuk", "madinahbus", "bolt", "careem", "hhr"]) as AppKey[],
      dayFrom: stay.startDay,
      dayTo: stay.startDay + stay.nights - 1,
    })),
    {
      label: `Phase ${stays.length + 1} · Departure`,
      when: formatShort(dates.departureDate),
      city: "Homebound",
      summary:
        "Farewell rites, pre-booked airport transfer, documents and Zamzam allowances checked before the flight.",
      apps: ["ikhlas", "careem"],
    },
  ];

  if (priorityBoost) {
    phases[0].summary += " Your saved priorities are already woven into the checklist order.";
  }

  const raudhahAnchor = dates.madinahStart ?? trip.startDate;
  const windows: PlanWindow[] = [
    {
      key: "passport",
      label: "Passport & visa readiness",
      dateISO: addDays(trip.startDate, -45),
      lead: "D-45",
      detail:
        "Every pilgrim's passport valid 6+ months, visa/e-visa approved, and passport number matching the Nusuk profile exactly. Photograph the visa page.",
      app: "nusuk",
    },
    {
      key: "apps",
      label: "Install + configure all 7 apps",
      dateISO: addDays(trip.startDate, -14),
      lead: "D-14",
      detail:
        "ikhlas.com, Nusuk, HHR Train, Careem, Bolt, MakkahBus, MadinahBus. Verify phone numbers, add a working card and download offline Quran + guides.",
      app: "ikhlas",
    },
    {
      key: "hhr",
      label: "HHR Train booking window",
      dateISO: addDays(trip.startDate, -30),
      lead: "D-30",
      detail:
        "Haramain High Speed Railway seats typically release around a month ahead. Buy the whole group in one order and screenshot each QR ticket.",
      app: "hhr",
    },
    {
      key: "raits",
      label: "Read the Umrah Guide end-to-end",
      dateISO: addDays(trip.startDate, -7),
      lead: "D-7",
      detail:
        "Walk through niat ihram → tawaf → sa'i → tahallul in ikhlas.com, and rehearse the talbiyah out loud with the group.",
      app: "ikhlas",
    },
    {
      key: "raudhah",
      label: "Raudhah permit (Nusuk)",
      dateISO: addDays(raudhahAnchor, -10),
      lead: "D-10 before Madinah",
      detail:
        "Nusuk releases Raudhah slots ahead of each session. Have passport + visa numbers saved for every pilgrim and book the earliest slot of your first full Madinah day.",
      app: "nusuk",
    },
    {
      key: "hhr2",
      label: "Intercity ticket buy-by date",
      dateISO: dates.transferDate ? addDays(dates.transferDate, -7) : addDays(trip.startDate, -7),
      lead: dates.transferDate ? "D-7 before transfer" : "No intercity leg",
      detail: dates.transferDate
        ? `Your Makkah ↔ Madinah leg is planned for ${formatMedium(dates.transferDate)}. Book the mid-morning service, then leave a 75-minute buffer to reach the station.`
        : "Single-city trip: HHR is only needed if you fly in/out of Jeddah. Check the airport terminal options.",
      app: "hhr",
    },
    {
      key: "money",
      label: "Payments, data & power",
      dateISO: addDays(trip.startDate, -3),
      lead: "D-3",
      detail:
        "Activate an eSIM, enable international card payments for Careem/Bolt, pack a power bank and a universal adapter.",
      app: "careem",
    },
  ];

  return { days, phases, windows, dates };
}

export function buildSetupTasks(trip: TripProfile): TaskTemplate[] {
  const dates = tripDates(trip);
  const makkahFirst = dates.stays[0]?.city === "makkah";
  const hasTransfer = Boolean(dates.transferDate);
  const raudhahTarget = dates.madinahStart ? addDays(dates.madinahStart, 1) : null;
  const tasks: TaskTemplate[] = [
    {
      phase: "Before you fly",
      appKey: "nusuk",
      title: "Complete every pilgrim's Nusuk profile",
      detail:
        "Passport number, visa number, nationality and phone for each traveller. Children ride on a guardian's booking. Screenshot the confirmed profile.",
      dueLabel: "D-30",
    },
    {
      phase: "Before you fly",
      appKey: "hhr",
      title: hasTransfer ? "Book the Haramain High Speed Railway" : "Check HHR / airport transfer options",
      detail: hasTransfer
        ? `${makkahFirst ? "Makkah (Rusaifah) → Madinah" : "Madinah → Makkah (Rusaifah)"} on ${formatMedium(dates.transferDate!)}. Book Economy or Business for the whole group and save each QR ticket offline.`
        : "Single-city trip — decide between HHR from Jeddah Airport and a pre-booked Careem XL, and note the terminal.",
      dueLabel: "D-30",
    },
    {
      phase: "Before you fly",
      appKey: "ikhlas",
      title: "Read the Umrah Guide once, then again with the group",
      detail:
        "ikhlas.com → Umrah Guide. Focus on niat, tawaf counting, sa'i and tahallul. Note the ihram restrictions so nobody breaks them by accident.",
      dueLabel: "D-14",
    },
    {
      phase: "Before you fly",
      appKey: "ikhlas",
      title: "Set prayer city + download offline Quran",
      detail:
        "In ikhlas.com set the city to Makkah, enable notifications and download the Quran and Umrah Guide for offline use inside the Haram.",
      dueLabel: "D-14",
    },
    {
      phase: "Before you fly",
      appKey: "careem",
      title: "Verify Careem and add a payment card",
      detail:
        "Verify your phone number, add a card that works abroad and save favourite places: hotel, Haram gate, HHR station, airport.",
      dueLabel: "D-14",
    },
    {
      phase: "Before you fly",
      appKey: "bolt",
      title: "Set up Bolt as your fare comparison",
      detail:
        "Install Bolt, verify the phone number and add a backup payment method. Decide now that you will compare Bolt vs Careem before every paid hop.",
      dueLabel: "D-14",
    },
    {
      phase: "Before you fly",
      appKey: "makkahbus",
      title: "Map your Makkah bus stops",
      detail: `${trip.makkahArea ? `From ${trip.makkahArea}` : "From your Makkah hotel"}, identify the nearest MakkahBus stops and the route toward the Haram perimeter, Al-Shuhada, Al-Kakiyyah and Ju'ranah.`,
      dueLabel: "D-7",
    },
    {
      phase: "Before you fly",
      appKey: "madinahbus",
      title: "Map your Madinah bus stops",
      detail: `${trip.madinahArea ? `From ${trip.madinahArea}` : "From your Madinah hotel"}, pin the closest MadinahBus stop and note the loop for the Sports Stadium, Durrat Al-Madinah, Sayed Alshuhda', Islamic University, AlKhaldiha and Bani Harithah.`,
      dueLabel: "D-7",
    },
    {
      phase: "Before you fly",
      appKey: "nusuk",
      title: raudhahTarget ? `Lock a Raudhah slot near ${formatShort(raudhahTarget)}` : "Confirm Raudhah permit rules",
      detail:
        "Have the passport and visa ready in the Nusuk form. Choose the earliest slot of the day and allow 20 minutes for the gate queue. Re-check 24 hours before.",
      dueLabel: "D-10",
    },
    {
      phase: "Before you fly",
      appKey: "careem",
      title: "Pre-plan meals and water",
      detail:
        "Save two or three hotel-adjacent restaurants in Careem food delivery. Plan simple breakfasts so the group never misses Fajr jamaah.",
      dueLabel: "D-3",
    },
    {
      phase: "Before you fly",
      appKey: "ikhlas",
      title: "Pack the ihram kit",
      detail: "Two unstitched sheets, unscented toiletries, comfortable sandals, a small Qur'an, refillable bottle, power bank, and a spare ihram set.",
      dueLabel: "D-3",
    },
    {
      phase: "Arrival day",
      appKey: "nusuk",
      title: "Keep visa + Nusuk registration on the home screen",
      detail: "Immigration and hotel check-in may ask for them. Data first: buy an eSIM/SIM before leaving the airport.",
      dueLabel: "D-Day",
    },
    {
      phase: "Arrival day",
      appKey: "careem",
      title: makkahFirst ? "Book airport → hotel transfer" : "Book airport → hotel transfer",
      detail: makkahFirst
        ? "Careem XL from Jeddah or HHR to Makkah, then a short Careem to the hotel gate. Confirm the fare before the driver sets off."
        : "Careem from Madinah (MED) to the Markaziyah — roughly 20 minutes with luggage.",
      dueLabel: "D-Day",
    },
    {
      phase: "Arrival day",
      appKey: "ikhlas",
      title: "Verify prayer times and Qibla for your hotel",
      detail: "Open ikhlas.com once you have location, then check the Qibla direction from your actual room before the first prayer.",
      dueLabel: "D-Day",
    },
    {
      phase: "In Makkah",
      appKey: "nusuk",
      title: "Register the Umrah / tawaf permit if prompted",
      detail: "Some periods require a Nusuk permit for Umrah. Check before heading to the Haram, especially at peak weekends.",
      dueLabel: "Makkah",
    },
    {
      phase: "In Makkah",
      appKey: "makkahbus",
      title: "Learn one MakkahBus route by heart",
      detail: "Hotel ↔ Haram at peak hours is faster by bus. Screenshot the route and stop names in Arabic.",
      dueLabel: "Makkah",
    },
    {
      phase: "In Makkah",
      appKey: "bolt",
      title: "Set the group ziarah plan",
      detail: "Choose two ziarah stops for the next day and keep the Arabic names handy for pickup pins. Agree the meeting point with children.",
      dueLabel: "Makkah",
    },
    {
      phase: "In Madinah",
      appKey: "nusuk",
      title: "Show the Raudhah QR permit at the gate",
      detail: "Passport plus permit for every pilgrim. Arrive early, keep the group together and silence phones inside.",
      dueLabel: "Madinah",
    },
    {
      phase: "In Madinah",
      appKey: "madinahbus",
      title: "Confirm the last bus time",
      detail: "Before an evening trip, check the return service to your district so nobody is stranded after Isha.",
      dueLabel: "Madinah",
    },
    {
      phase: "In Madinah",
      appKey: "bolt",
      title: "Plan the Quba → Qiblatain → Uhud circuit",
      detail: "Start at Quba after Fajr, then Qiblatain and Uhud. Bolt each leg or hire with waiting time for elderly pilgrims.",
      dueLabel: "Madinah",
    },
    {
      phase: "Departure day",
      appKey: "careem",
      title: "Pre-book the airport transfer tonight",
      detail: "Early flights: schedule Careem the night before and confirm the terminal. Allow 3 hours before an international flight.",
      dueLabel: "D-1",
    },
    {
      phase: "Departure day",
      appKey: "hhr",
      title: "Check the train if you leave from the other city",
      detail: "If you fly from Jeddah after Madinah, take HHR to Makkah/Jeddah, then a Careem for the final leg. Verify the QR ticket is offline-ready.",
      dueLabel: "Dep.",
    },
    {
      phase: "Departure day",
      appKey: "ikhlas",
      title: "Farewell tawaf or salam",
      detail: "Perform the farewell rites and make the final du'a. Keep the guide open for the closing supplications.",
      dueLabel: "Dep.",
    },
  ];
  return tasks;
}

/* ------------------------------- Umrah Guide ------------------------------ */

export type RiteStage = "Preparation" | "Tawaf" | "Sa'i" | "Tahallul";

export type RiteStep = {
  key: string;
  stage: RiteStage;
  title: string;
  arabic?: string;
  detail: string;
  cue: string;
  app: AppKey;
};

export const RITE_STAGES: RiteStage[] = ["Preparation", "Tawaf", "Sa'i", "Tahallul"];

export const RITE_STEPS: RiteStep[] = [
  {
    key: "learn",
    stage: "Preparation",
    title: "Learn the rites before you travel",
    detail:
      "Read the ikhlas.com Umrah Guide end to end. Umrah is: ihram → tawaf → sa'i → tahallul. Understanding the order removes panic in the crowd.",
    cue: "You can explain the four pillars of Umrah in one minute.",
    app: "ikhlas",
  },
  {
    key: "miqat",
    stage: "Preparation",
    title: "Reach the miqat and wear ihram",
    detail:
      "Men wear two unstitched white sheets; women wear modest loose clothing with the face and hands uncovered. Shower, trim before ihram, and avoid perfume, scented soap, cutting hair/nails and intimacy once in ihram.",
    cue: "You are at (or have passed) the miqat boundary for Makkah.",
    app: "ikhlas",
  },
  {
    key: "niat",
    stage: "Preparation",
    title: "Niat ihram for Umrah",
    arabic: "لَبَّيْكَ اللَّهُمَّ عُمْرَةً",
    detail:
      "Make the intention in the heart and say: 'Labbayk Allahumma Umrah.' Then recite the talbiyah continuously until you begin tawaf: Labbayk Allahumma labbayk, labbayka la sharika laka labbayk.",
    cue: "Talbiyah is on your tongue and the restrictions are now in force.",
    app: "ikhlas",
  },
  {
    key: "enter",
    stage: "Preparation",
    title: "Enter Masjid al-Haram with the right foot",
    detail:
      "Recite the du'a for entering a masjid. Walk toward the Kaaba calmly; the first sight of the House is a moment for du'a. Keep your group's gate number noted.",
    cue: "You can see the Kaaba and your group knows the meeting point.",
    app: "ikhlas",
  },
  {
    key: "start",
    stage: "Tawaf",
    title: "Begin level with the Hajar al-Aswad",
    detail:
      "Turn so the Black Stone is on your right, raise your hand toward it and say 'Bismillah, Allahu Akbar'. Istilam (touching/kissing) is sunnah only if there is no crowding — pointing from a distance is complete.",
    cue: "Your first lap begins; the Kaaba stays on your left.",
    app: "ikhlas",
  },
  {
    key: "tawaf",
    stage: "Tawaf",
    title: "Complete seven laps anticlockwise",
    detail:
      "Each circuit ends back at the Black Stone. Between the Yemeni corner and the Black Stone recite: 'Rabbana atina fid-dunya hasanah wa fil-akhirati hasanah wa qina 'adhaban-nar.' Men jog in the first three circuits when the space allows.",
    cue: "The ikhlas counter reads 7/7 laps.",
    app: "ikhlas",
  },
  {
    key: "rakah",
    stage: "Tawaf",
    title: "Two rak'ah, then Zamzam",
    detail:
      "Pray two rak'ah behind Maqam Ibrahim if possible, otherwise anywhere in the masjid. Then drink Zamzam, make du'a and move toward Safa.",
    cue: "Tawaf is complete and you are heading to Safa.",
    app: "ikhlas",
  },
  {
    key: "safa",
    stage: "Sa'i",
    title: "Face the Kaaba at Safa",
    detail:
      "Recite the Quranic verse of Safa and Marwah, praise Allah and make du'a. Then walk to Marwah. Sa'i is walking, not running — only the marked green section is jogged by men.",
    cue: "You have started the first of seven laps from Safa.",
    app: "ikhlas",
  },
  {
    key: "sai",
    stage: "Sa'i",
    title: "Complete seven laps Safa → Marwah",
    detail:
      "Safa → Marwah is one lap, Marwah → Safa is the second. The seventh ends at Marwah. Use the ikhlas counter and keep a steady pace; groups should split a buddy pair for anyone slower.",
    cue: "The counter reads 7/7 and you are at Marwah.",
    app: "ikhlas",
  },
  {
    key: "dua",
    stage: "Sa'i",
    title: "Du'a at Marwah",
    detail:
      "Face the Kaaba at Marwah, praise Allah, send salawat and make the du'a of your heart. Then pause and note the time — you are one step from completing Umrah.",
    cue: "You have made your closing du'a at Marwah.",
    app: "ikhlas",
  },
  {
    key: "tahallul",
    stage: "Tahallul",
    title: "Halal: cut or shave the hair",
    detail:
      "Men: shave the head or trim evenly; women: cut about a fingertip's length. This is tahallul — with it, all ihram restrictions are lifted immediately.",
    cue: "The hair is cut and your Umrah is complete.",
    app: "ikhlas",
  },
  {
    key: "after",
    stage: "Tahallul",
    title: "Close with gratitude and reset logistics",
    detail:
      "Give thanks, drink Zamzam, eat something light and rest. Then tick your progress here, update the group, and confirm tomorrow's plan in the Plan tab (Raudhah permit, HHR, ziarah).",
    cue: "Rites logged, group informed, next appointment on the calendar.",
    app: "ikhlas",
  },
];
