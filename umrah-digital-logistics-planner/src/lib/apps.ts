export type AppKey =
  | "ikhlas"
  | "nusuk"
  | "hhr"
  | "careem"
  | "bolt"
  | "makkahbus"
  | "madinahbus";

export type AppInfo = {
  key: AppKey;
  name: string;
  category: string;
  tagline: string;
  arabic: string;
  url: string;
  functions: string[];
  configure: string[];
  useWhen: string[];
  accent: string;
  chip: string;
  glyph: string;
};

export const APPS: AppInfo[] = [
  {
    key: "ikhlas",
    name: "ikhlas.com",
    category: "Daily religious essentials",
    arabic: "إخلاص",
    tagline: "Waktu solat, arah kiblat, digital Al-Quran and the full Umrah Guide.",
    url: "https://ikhlas.com",
    functions: [
      "Prayer times (waktu solat) for Makkah, Madinah and your home city",
      "Qibla direction (arah kiblat) with live compass",
      "Digital Al-Quran with recitation and translation",
      "Step-by-step Umrah Guide: niat ihram → tawaf → sa'i → tahallul",
      "Du'a collection for tawaf, sa'i, Multazam and Raudhah",
    ],
    configure: [
      "Install and allow location permission for accurate prayer times + Qibla",
      "Set city to Makkah and download the Quran + Umrah Guide offline",
      "Bookmark the tahallul and Raudhah du'a sections",
    ],
    useWhen: [
      "Every prayer, every day — anchor the day around it",
      "Before entering ihram, during tawaf count, and at each sa'i lap",
      "Anytime you need a du'a or a quiet Quran moment in the Haram",
    ],
    accent: "bg-emerald-900",
    chip: "bg-emerald-50 text-emerald-900 ring-emerald-200",
    glyph: "☾",
  },
  {
    key: "nusuk",
    name: "Nusuk",
    category: "Official permits & Raudhah",
    arabic: "نسك",
    tagline: "Official registration and timed permits for Raudhah and the Rawdah.",
    url: "https://www.nusuk.sa",
    functions: [
      "Register pilgrim profile with passport + visa details",
      "Book timed Raudhah (Rawdah) permit slots in Masjid an-Nabawi",
      "Umrah permit / tawaf booking where required",
      "Official guidance, maps and pilgrim services",
    ],
    configure: [
      "Create your Nusuk account and complete every pilgrim's profile",
      "Keep passport number, visa number and Iqama/entry stamp details to hand",
      "Add one travel companion per profile — children included on a guardian's booking",
    ],
    useWhen: [
      "As soon as your visa is issued (30 days out), and again on arrival in Madinah",
      "Every time a Raudhah slot drops — the best times go first",
      "To verify permit rules before walking to the Rawdah gates",
    ],
    accent: "bg-teal-900",
    chip: "bg-teal-50 text-teal-900 ring-teal-200",
    glyph: "◈",
  },
  {
    key: "hhr",
    name: "HHR Train",
    category: "Haramain High Speed Railway",
    arabic: "قطار الحرمين",
    tagline: "Makkah ↔ Madinah ↔ Jeddah in ~2h 20m with reserved seats.",
    url: "https://www.hhr.sa",
    functions: [
      "Book Haramain High Speed Railway tickets with seat selection",
      "Manage journeys, QR tickets and cancellations",
      "Station arrival planning: Makkah (Rusaifah), Madinah (Al Haramain), Jeddah Airport T1",
    ],
    configure: [
      "Create an HHR account before tickets open (~30 days before travel)",
      "Save passport details exactly as printed — names must match",
      "Buy the full group in one order to sit together; screenshot every QR code",
    ],
    useWhen: [
      "Inter-city transfer Makkah ↔ Madinah",
      "Jeddah airport ↔ Makkah or Madinah if you land at the Hajj Terminal side",
      "Whenever luggage is heavy and you want a fixed, traffic-proof arrival time",
    ],
    accent: "bg-indigo-950",
    chip: "bg-indigo-50 text-indigo-900 ring-indigo-200",
    glyph: "⇄",
  },
  {
    key: "careem",
    name: "Careem",
    category: "Ride-hailing & food delivery",
    arabic: "كريم",
    tagline: "Door-to-door cars plus food and grocery delivery to your hotel.",
    url: "https://www.careem.com",
    functions: [
      "Book cars (Economy / Business / XL) across Saudi cities",
      "Airport and inter-city transfers with fixed pricing",
      "Food delivery and grocery runs straight to the hotel lobby",
      "Schedule rides ahead for Fajr and airport runs",
    ],
    configure: [
      "Install, verify phone number and add a card that works abroad",
      "Set pickup pin at your hotel's actual gate, not the block centre",
      "Save favourite places: hotel, Haram gate, station, airport",
    ],
    useWhen: [
      "Airport ↔ hotel with luggage, or heading to the HHR station",
      "Group of 3+ or an elderly pilgrim who cannot walk far",
      "Dinner delivery after Isha when everyone is exhausted",
    ],
    accent: "bg-lime-900",
    chip: "bg-lime-50 text-lime-900 ring-lime-200",
    glyph: "◉",
  },
  {
    key: "bolt",
    name: "Bolt",
    category: "Local mobility",
    arabic: "بولت",
    tagline: "Fast city hops to ziarah sites, malls and mosques at lower fares.",
    url: "https://bolt.eu",
    functions: [
      "Ride-hailing for short city trips and ziarah stops",
      "Fare estimate before booking, in-app chat with the driver",
      "Scooter / economy options in busy districts",
    ],
    configure: [
      "Install, verify phone and add a backup payment method",
      "Compare the Bolt estimate against Careem before every paid hop",
      "Pin ziarah gates by Arabic name so the driver finds you",
    ],
    useWhen: [
      "Short hops (under ~8 km) between Haram, hotel and shopping complexes",
      "Ziarah circuits in Madinah: Quba, Qiblatain, Uhud",
      "One or two people travelling light outside peak prayer times",
    ],
    accent: "bg-sky-950",
    chip: "bg-sky-50 text-sky-900 ring-sky-200",
    glyph: "⚡",
  },
  {
    key: "makkahbus",
    name: "MakkahBus",
    category: "Official Makkah bus network",
    arabic: "حافلات مكة",
    tagline: "Royal Commission buses looping the Haram, Al-Shuhada, Al-Kakiyyah, Ju'ranah.",
    url: "https://makkahbus.sa",
    functions: [
      "Interactive route maps around Masjid al-Haram",
      "Stop-to-stop travel time and next-arrival estimates",
      "Low fixed fares, frequent service, dedicated bus lanes",
    ],
    configure: [
      "Open the route map and identify the two stops nearest your hotel",
      "Save the route that links your district to the Haram perimeter",
      "Top up the transport card / app wallet before the first boarding",
    ],
    useWhen: [
      "Daily hotel ↔ Haram run when roads are congested",
      "Reaching districts such as Al-Shuhada, Al-Kakiyyah or Ju'ranah",
      "Budget-friendly travel for larger groups without luggage",
    ],
    accent: "bg-amber-900",
    chip: "bg-amber-50 text-amber-900 ring-amber-200",
    glyph: "▤",
  },
  {
    key: "madinahbus",
    name: "MadinahBus",
    category: "Official Madinah bus network",
    arabic: "حافلات المدينة",
    tagline: "Pilgrim-friendly buses linking the Stadium, Durrat Al-Madinah, AlKhaldiha and more.",
    url: "https://madinahbus.sa",
    functions: [
      "Official bus routes across Madinah for pilgrims and visitors",
      "Pickup points: Sports Stadium, Durrat Al-Madinah, Sayed Alshuhda', Islamic University, AlKhaldiha, Bani Harithah",
      "Interactive maps with estimated journey times",
    ],
    configure: [
      "Find the stop nearest your Madinah hotel on the interactive map",
      "Check the last bus time before planning an evening ziarah",
      "Keep small change or a loaded card for each passenger",
    ],
    useWhen: [
      "Hotel ↔ Masjid an-Nabawi for every prayer",
      "Getting to Quba, the Islamic University or AlKhaldiha from the centre",
      "Group movement when ride-hailing surge pricing is high",
    ],
    accent: "bg-rose-950",
    chip: "bg-rose-50 text-rose-900 ring-rose-200",
    glyph: "◫",
  },
];

export const APP_BY_KEY: Record<AppKey, AppInfo> = APPS.reduce(
  (acc, app) => {
    acc[app.key] = app;
    return acc;
  },
  {} as Record<AppKey, AppInfo>,
);

export type StayCity = "makkah" | "madinah";

export type CityProfile = {
  key: StayCity;
  label: string;
  arabic: string;
  lat: number;
  lng: number;
  airportNote: string;
  areas: string[];
  busStops: string[];
  anchor: string;
};

export const CITY_PROFILES: Record<StayCity, CityProfile> = {
  makkah: {
    key: "makkah",
    label: "Makkah",
    arabic: "مكة المكرمة",
    lat: 21.3891,
    lng: 39.8579,
    airportNote: "Jeddah King Abdulaziz (JED) — ~1h 15m by road or HHR from Jeddah.",
    anchor: "Masjid al-Haram",
    areas: [
      "Ajyad",
      "Misfalah",
      "Jabal Omar",
      "Al-Shubaikah",
      "Al-Aziziyah",
      "Al-Shuhada",
      "Al-Kakiyyah",
      "Ju'ranah",
    ],
    busStops: [
      "Al-Haram perimeter (Ajyad / Misfalah)",
      "Al-Shuhada",
      "Al-Kakiyyah",
      "Ju'ranah",
      "Al-Aziziyah",
    ],
  },
  madinah: {
    key: "madinah",
    label: "Madinah",
    arabic: "المدينة المنورة",
    lat: 24.4672,
    lng: 39.6111,
    airportNote: "Madinah Prince Mohammad bin Abdulaziz (MED) — ~20 min to the centre.",
    anchor: "Masjid an-Nabawi",
    areas: [
      "Central Markaziyah",
      "Sayed Alshuhda'",
      "Durrat Al-Madinah",
      "AlKhaldiha",
      "Bani Harithah",
      "Quba",
      "Al-Aliyah",
    ],
    busStops: [
      "Sports Stadium (Stadium Sukan)",
      "Durrat Al-Madinah",
      "Sayed Alshuhda'",
      "Islamic University",
      "AlKhaldiha",
      "Bani Harithah",
    ],
  },
};

export const AIRPORT_CITIES = [
  { key: "jeddah", label: "Jeddah (JED)" },
  { key: "madinah", label: "Madinah (MED)" },
  { key: "makkah", label: "Makkah (JED + road)" },
] as const;

export const GROUP_TYPES = [
  { key: "solo", label: "Solo pilgrim" },
  { key: "couple", label: "Couple" },
  { key: "family", label: "Family with children" },
  { key: "group", label: "Group / friends" },
  { key: "elderly", label: "Elderly-focused" },
] as const;

export const PRIORITY_OPTIONS = [
  "Raudhah permit timing",
  "HHR train booking window",
  "Inter-city & local transit",
  "Ziarah & dining",
  "Elderly-friendly pace",
  "Budget-conscious",
  "Maximum Haram time",
] as const;
