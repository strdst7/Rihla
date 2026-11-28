import { haversineKm } from "./prayer";
import { findPlace, mapsDirections, type Place } from "./places";

export type MobilityInput = {
  fromId: string;
  toId: string;
  groupSize: number;
  luggageCount: number;
  walkingTolerance: "low" | "moderate" | "high";
  groupType: string;
  hour?: number;
};

export type RideOption = {
  mode: "walk" | "bolt" | "careem" | "bus" | "hhr" | "shuttle";
  title: string;
  titleMs: string;
  minutes: number;
  sar: number | null;
  note: string;
  noteMs: string;
  href: string;
  primary?: boolean;
};

export type MobilityResult = {
  from: Place;
  to: Place;
  km: number;
  headline: string;
  headlineMs: string;
  reason: string;
  reasonMs: string;
  options: RideOption[];
  warning?: string;
  warningMs?: string;
};

const SAR_TO_MYR = 1.22;

export function sarToMyr(sar: number): number {
  return Math.round(sar * SAR_TO_MYR);
}

function walkMinutes(km: number, input: MobilityInput): number {
  const speed =
    input.groupType === "elderly" || input.walkingTolerance === "low"
      ? 2.8
      : input.groupSize >= 4
        ? 3.3
        : input.walkingTolerance === "high"
          ? 4.6
          : 3.8;
  return Math.max(4, Math.round((km / speed) * 60));
}

function fare(km: number, input: MobilityInput, kind: "bolt" | "careem"): number {
  const base = kind === "bolt" ? 8 : 11;
  const perKm = kind === "bolt" ? 2.3 : 2.6;
  let price = base + km * perKm;
  if (input.groupSize >= 4) price *= 1.55;
  if (input.luggageCount >= 3) price += 8;
  if (km > 25) price += 12;
  return Math.max(kind === "bolt" ? 10 : 14, Math.round(price));
}

function heat(hour?: number): boolean {
  return hour !== undefined && hour >= 11 && hour < 16;
}

export function recommendMobility(input: MobilityInput): MobilityResult | { error: string } {
  const from = findPlace(input.fromId);
  const to = findPlace(input.toId);
  if (!from || !to) return { error: "Choose both a start and a destination." };
  if (from.id === to.id) return { error: "You are already there. Rest, or pick the next stop." };

  const km = haversineKm(from.lat, from.lng, to.lat, to.lng);
  const walk = walkMinutes(km, input);
  const hot = heat(input.hour);
  const frail =
    input.groupType === "elderly" || input.walkingTolerance === "low" || input.groupSize >= 5;
  const heavy = input.luggageCount >= 2;
  const intercity = from.city !== to.city;
  const options: RideOption[] = [];

  let warning: string | undefined;
  let warningMs: string | undefined;
  if (to.id === "thawr" || to.id === "nur") {
    warning =
      "This is not part of Umrah. The climb is steep, exposed, and easy to underestimate after a long tawaf day.";
    warningMs =
      "Ini bukan sebahagian umrah. Pendakian curam, terdedah, dan mudah dipandang ringan selepas hari tawaf yang panjang.";
  }
  if (to.id === "arafat" || to.id === "mina") {
    warning = "A long hop. Carry water, and do not treat it as a required Umrah rite.";
    warningMs = "Perjalanan jauh. Bawa air, dan jangan anggap ia rukun umrah.";
  }

  if (intercity) {
    const train =
      (from.kind === "station" || to.kind === "station" || from.kind === "airport" || to.kind === "airport") &&
      km > 30;
    options.push({
      mode: "hhr",
      title: "Haramain train",
      titleMs: "Keretapi Haramain",
      minutes: from.city === "jeddah" || to.city === "jeddah" ? 70 : 140,
      sar: from.city === "jeddah" || to.city === "jeddah" ? 55 : 170,
      note: "Book on sar.hhr.sa. Fares move with the day. Arrive 40 minutes early with passports.",
      noteMs: "Tempah di sar.hhr.sa. Harga berubah mengikut hari. Tiba 40 minit awal dengan pasport.",
      href: "https://sar.hhr.sa/",
      primary: train || km > 40,
    });
    options.push({
      mode: "careem",
      title: input.groupSize >= 4 ? "Careem family car" : "Careem",
      titleMs: input.groupSize >= 4 ? "Careem kereta keluarga" : "Careem",
      minutes: Math.round(km * 1.35 + 15),
      sar: fare(km, input, "careem") + 40,
      note: "A car is slower and dearer than the train between the holy cities. Use it for odd hours or heavy luggage the train will not take.",
      noteMs: "Kereta lebih lambat dan mahal daripada keretapi antara dua kota suci. Guna untuk waktu ganjil atau bagasi yang tidak dibenarkan.",
      href: "https://www.careem.com/",
    });
    return {
      from,
      to,
      km,
      headline: "Take the train, not a patchwork of apps.",
      headlineMs: "Naik keretapi, bukan susunan aplikasi yang berselerak.",
      reason: "Makkah and Madinah are one Haramain ride, about 2 hours 20 minutes on a direct train. Open HHR for the live fare and platform.",
      reasonMs: "Makkah dan Madinah ialah satu perjalanan Haramain, kira-kira 2 jam 20 minit pada tren terus. Buka HHR untuk tambang dan platform semasa.",
      options,
      warning,
      warningMs,
    };
  }

  const walkOk =
    walk <= (frail ? 10 : heavy ? 12 : input.walkingTolerance === "high" ? 28 : 18) &&
    !(hot && (frail || input.groupSize >= 3)) &&
    to.kind !== "airport" &&
    to.kind !== "station";

  const busUseful = km >= 2 && km <= 18 && (to.kind === "ziarah" || to.kind === "mosque");
  const stationOrAirport = to.kind === "station" || to.kind === "airport" || from.kind === "airport" || from.kind === "station";

  if (walkOk || walk <= 8) {
    options.push({
      mode: "walk",
      title: `Walk · ${walk} min`,
      titleMs: `Jalan kaki · ${walk} min`,
      minutes: walk,
      sar: 0,
      note: hot
        ? "Possible, but the pavement is hotter than the map suggests. Shade, water, and a slower pace."
        : "The calmest option when the distance is short. Follow mosque signs rather than a compass near the Kaaba.",
      noteMs: hot
        ? "Boleh, tetapi lantai lebih panas daripada yang kelihatan di peta. Teduh, air, dan langkah perlahan."
        : "Pilihan paling tenang jika jarak singkat. Ikut papan tanda masjid, bukan kompas, dekat Kaabah.",
      href: mapsDirections(from, to, "walking"),
      primary: walkOk && !stationOrAirport,
    });
  }

  const preferCareem = input.groupSize >= 4 || input.luggageCount >= 3 || stationOrAirport || km > 8;
  options.push({
    mode: preferCareem ? "careem" : "bolt",
    title: preferCareem ? "Careem" : "Bolt",
    titleMs: preferCareem ? "Careem" : "Bolt",
    minutes: Math.max(6, Math.round(km * 3 + 6)),
    sar: fare(km, input, preferCareem ? "careem" : "bolt"),
    note: preferCareem
      ? "Better when you are four or more, carrying bags, or heading to a station. Request the larger car before you are standing in the heat."
      : "Usually the quicker booking for one to three people on a short hop. The fare here is a planning estimate, not a quote.",
    noteMs: preferCareem
      ? "Lebih sesuai untuk empat orang ke atas, bagasi, atau perjalanan ke stesen. Pilih kereta besar sebelum berdiri di panas."
      : "Biasanya tempahan lebih cepat untuk satu hingga tiga orang pada hop singkat. Angka ini anggaran, bukan sebut harga.",
    href: preferCareem ? "https://www.careem.com/" : "https://bolt.eu/",
    primary: !walkOk,
  });

  if (!preferCareem) {
    options.push({
      mode: "careem",
      title: "Careem, if Bolt is thin",
      titleMs: "Careem, jika Bolt sunyi",
      minutes: Math.max(8, Math.round(km * 3 + 8)),
      sar: fare(km, input, "careem"),
      note: "After a big prayer the first app to answer wins. Have both installed before you fly.",
      noteMs: "Selepas solat yang ramai, aplikasi yang menjawab dahulu menang. Pasang kedua-duanya sebelum terbang.",
      href: "https://www.careem.com/",
    });
  } else {
    options.push({
      mode: "bolt",
      title: "Bolt, if the group splits",
      titleMs: "Bolt, jika kumpulan berpecah",
      minutes: Math.max(6, Math.round(km * 3 + 6)),
      sar: fare(km, { ...input, groupSize: Math.min(3, input.groupSize) }, "bolt"),
      note: "Two smaller cars can beat one long wait. Agree the meeting point before you separate.",
      noteMs: "Dua kereta kecil boleh mengalahkan satu menungguan panjang. Setuju tempat jumpa sebelum berpecah.",
      href: "https://bolt.eu/",
    });
  }

  if (busUseful) {
    options.push({
      mode: "bus",
      title: from.city === "makkah" ? "Makkah Bus" : "Madinah Bus",
      titleMs: from.city === "makkah" ? "Bas Makkah" : "Bas Madinah",
      minutes: Math.round(walk * 0.7 + 18),
      sar: 4,
      note: "Open the city bus app and check the live stop. Do not trust a route number remembered from a blog.",
      noteMs: "Buka aplikasi bas bandar dan semak hentian semasa. Jangan percaya nombor laluan yang diingat dari blog.",
      href: mapsDirections(from, to, "driving"),
    });
  }

  if (from.kind === "hotel" && (to.id === "haram" || to.id === "nabawi") && walk <= 20) {
    options.push({
      mode: "shuttle",
      title: "Hotel shuttle",
      titleMs: "Shuttle hotel",
      minutes: 15,
      sar: 0,
      note: "Ask the desk which door it uses after each prayer. The shuttle door and your room door are often not the same.",
      noteMs: "Tanya kaunter pintu mana yang digunakan selepas setiap solat. Pintu shuttle dan pintu bilik sering tidak sama.",
      href: mapsDirections(from, to, "walking"),
    });
  }

  if (!options.some((option) => option.primary)) {
    options[0].primary = true;
  }

  const primary = options.find((option) => option.primary) ?? options[0];
  const headline =
    primary.mode === "walk"
      ? `Walk it. About ${walk} minutes.`
      : primary.mode === "hhr"
        ? "Let the Haramain train carry this one."
        : `${primary.title.split(",")[0]} is the kinder way.`;
  const headlineMs =
    primary.mode === "walk"
      ? `Jalan kaki. Kira-kira ${walk} minit.`
      : primary.mode === "hhr"
        ? "Biarkan keretapi Haramain yang membawa perjalanan ini."
        : `${primary.titleMs.split(",")[0]} lebih selesa.`;

  const reason = frail
    ? "Someone in the party needs a shorter walk, so the recommendation favours shade, seats, and fewer stairs."
    : heavy
      ? "Bags change the answer. A pleasant empty-handed walk becomes a strain with suitcases."
      : hot
        ? "It is the hot part of the day in the Kingdom. Save the walking for after Asr unless the mosque is next door."
        : "Distance, group size, and luggage decided this. The fare is an estimate so you can choose before opening another app.";
  const reasonMs = frail
    ? "Ada ahli kumpulan yang perlu berjalan lebih singkat, jadi cadangan ini mengutamakan teduh, tempat duduk, dan kurang tangga."
    : heavy
      ? "Bagasi mengubah jawapan. Jalan yang nyaman tanpa beg menjadi berat dengan beg pakaian."
      : hot
        ? "Ini waktu panas di Kerajaan. Simpan jalan kaki untuk selepas Asar kecuali masjid betul-betul di sebelah."
        : "Jarak, saiz kumpulan, dan bagasi menentukan ini. Tambang ialah anggaran supaya anda boleh pilih sebelum membuka aplikasi lain.";

  return {
    from,
    to,
    km,
    headline,
    headlineMs,
    reason,
    reasonMs,
    options,
    warning,
    warningMs,
  };
}

export function rideLabel(result: MobilityResult, lang: "en" | "ms"): string {
  const primary = result.options.find((option) => option.primary) ?? result.options[0];
  return lang === "ms" ? primary.titleMs : primary.title;
}
