import { checklistTemplate, permitTemplate } from "./content";
import { findPlace } from "./places";
import { addDays, addMinutes, atRiyadh, eachDate } from "./time";
import type { Lang } from "./i18n";

export type GroupType = "solo" | "family" | "elderly" | "group";
export type Walking = "low" | "moderate" | "high";
export type HolyCity = "makkah" | "madinah";
export type DepartCity = "makkah" | "madinah" | "jeddah";

export type JourneyInput = {
  name: string;
  groupType: GroupType;
  groupSize: number;
  arrivalCity: HolyCity;
  departureCity: DepartCity;
  startDate: string;
  endDate: string;
  makkahNights: number;
  madinahNights: number;
  makkahHotelId: string;
  madinahHotelId: string;
  luggageCount: number;
  walkingTolerance: Walking;
  largeText: boolean;
  language: Lang;
  demo?: boolean;
};

export type ActivityDraft = {
  title: string;
  titleMs: string;
  type: "prayer" | "transport" | "permit" | "umrah" | "ziarah" | "meal" | "rest" | "worship";
  dateTime: Date;
  location: string;
  detail: string;
  detailMs: string;
  appKey: string | null;
  sortOrder: number;
};

export type PlanDraft = {
  planDate: string;
  title: string;
  titleMs: string;
  category: string;
  timeLabel: string;
  sortOrder: number;
};

export type PermitDraft = {
  status: string;
  slotAt: Date;
  leaveBy: Date;
  gateNote: string;
  suggestedRide: string;
  notes: string;
};

export type RailDraft = {
  fromCity: string;
  toCity: string;
  departAt: Date;
  arriveAt: Date;
  checkInAt: Date;
  pnr: string | null;
  coach: string | null;
  seat: string | null;
  status: string;
};

function cityForNight(input: JourneyInput, nightIndex: number): HolyCity {
  if (input.arrivalCity === "madinah") {
    return nightIndex < input.madinahNights ? "madinah" : "makkah";
  }
  return nightIndex < input.makkahNights ? "makkah" : "madinah";
}

function hotelLabel(input: JourneyInput, city: HolyCity): string {
  const id = city === "makkah" ? input.makkahHotelId : input.madinahHotelId;
  return findPlace(id)?.name ?? (city === "makkah" ? "Makkah hotel" : "Madinah hotel");
}

function frail(input: JourneyInput): boolean {
  return input.groupType === "elderly" || input.walkingTolerance === "low";
}

export function validateJourney(input: JourneyInput): string | null {
  if (!input.name.trim() || input.name.trim().length > 80) return "name";
  if (!["solo", "family", "elderly", "group"].includes(input.groupType)) return "group";
  if (input.groupSize < 1 || input.groupSize > 30) return "group";
  if (!input.startDate || !input.endDate || input.endDate <= input.startDate) return "dates";
  const nights = eachDate(input.startDate, input.endDate).length - 1;
  if (nights < 1 || nights > 30) return "span";
  if (input.makkahNights < 0 || input.madinahNights < 0) return "nights";
  if (input.makkahNights + input.madinahNights !== nights) return "nights";
  if (input.arrivalCity === "makkah" && input.makkahNights === 0 && input.madinahNights > 0) return "order";
  if (input.arrivalCity === "madinah" && input.madinahNights === 0 && input.makkahNights > 0) return "order";
  if (input.luggageCount < 0 || input.luggageCount > 20) return "group";
  return null;
}

export function buildPlan(input: JourneyInput): {
  activities: ActivityDraft[];
  plans: PlanDraft[];
  permit: PermitDraft | null;
  rail: RailDraft | null;
} {
  const dates = eachDate(input.startDate, input.endDate);
  const activities: ActivityDraft[] = [];
  let order = 0;
  const push = (date: string, time: string, draft: Omit<ActivityDraft, "dateTime" | "sortOrder">) => {
    activities.push({
      ...draft,
      dateTime: atRiyadh(date, time),
      sortOrder: order++,
    });
  };

  let umrahPlaced = false;
  let raudhahDate: string | null = null;
  let rail: RailDraft | null = null;
  const madinahEvenings = dates.filter((_, index) => index < dates.length - 1 && cityForNight(input, index) === "madinah");
  const raudhahEvening = madinahEvenings[Math.min(1, madinahEvenings.length - 1)] ?? null;

  dates.forEach((date, index) => {
    const last = index === dates.length - 1;
    const wake: HolyCity = index === 0 ? input.arrivalCity : cityForNight(input, index - 1);
    const sleep: HolyCity | null = last ? null : cityForNight(input, index);
    const transit = sleep !== null && wake !== sleep;
    const hotel = hotelLabel(input, sleep ?? wake);

    if (index === 0) {
      push(date, "15:30", {
        title: `Arrive in ${wake === "makkah" ? "Makkah" : "Madinah"}`,
        titleMs: `Tiba di ${wake === "makkah" ? "Makkah" : "Madinah"}`,
        type: "transport",
        location: hotel,
        detail: "Collect the group before the bags. Save the hotel pin offline, and put a paper card in an elder's pocket.",
        detailMs: "Kumpulkan semua orang sebelum beg. Simpan pin hotel luar talian, dan letak kad kertas dalam poket orang tua.",
        appKey: "maps",
      });
      push(date, "16:30", {
        title: "Hotel check-in and a real rest",
        titleMs: "Daftar masuk hotel dan rehat yang sebenar",
        type: "rest",
        location: hotel,
        detail: frail(input)
          ? "Lie down. Shower. Do not start a ziarah on arrival day if the flight was long."
          : "Shower, pray, and eat before you promise anyone a full evening out.",
        detailMs: frail(input)
          ? "Baring. Mandi. Jangan mulakan ziarah pada hari tiba jika penerbangan panjang."
          : "Mandi, solat, dan makan sebelum menjanjikan sesiapa malam yang penuh.",
        appKey: null,
      });
      if (input.groupType === "family" || input.groupType === "group") {
        push(date, "17:30", {
          title: "Agree the meeting point",
          titleMs: "Sepakat tempat berjumpa",
          type: "worship",
          location: hotel,
          detail: "If anyone is separated: hotel lobby first, then the gate you used. Screenshot this card for the phone that is not carrying Rihlah.",
          detailMs: "Jika seseorang terpisah: lobi hotel dahulu, kemudian pintu yang anda gunakan. Tangkap skrin kad ini untuk telefon yang tidak membawa Rihlah.",
          appKey: null,
        });
      }
    }

    if (transit && sleep) {
      const towardMakkah = sleep === "makkah";
      push(date, "06:40", {
        title: towardMakkah ? "Ghusl and ihram clothes" : "Checkout, still in ordinary clothes",
        titleMs: towardMakkah ? "Ghusl dan pakaian ihram" : "Daftar keluar, masih berpakaian biasa",
        type: towardMakkah ? "umrah" : "rest",
        location: hotelLabel(input, wake),
        detail: towardMakkah
          ? "Men change into the two cloths. Women stay in modest clothes. Perfume ends here."
          : "Madinah does not require ihram. Keep the morning simple and the bags labelled.",
        detailMs: towardMakkah
          ? "Lelaki bertukar kepada dua helai kain. Wanita kekal berpakaian sopan. Wangian berhenti di sini."
          : "Madinah tidak mewajibkan ihram. Biarkan pagi ringkas dan beg berlabel.",
        appKey: "ikhlas",
      });
      if (towardMakkah) {
        push(date, "07:20", {
          title: "Niat at Dhul Hulaifah",
          titleMs: "Niat di Zulhulaifah",
          type: "umrah",
          location: "Abyar Ali",
          detail: "Do not board a train that will pass the miqat unless the niat is already made. Talbiyah starts now.",
          detailMs: "Jangan naik tren yang akan melintasi miqat sebelum niat dilafazkan. Talbiyah bermula sekarang.",
          appKey: "ikhlas",
        });
      }
      const fromCity = wake;
      const toCity = sleep;
      const departAt = atRiyadh(date, "09:10");
      rail = {
        fromCity,
        toCity,
        departAt,
        arriveAt: addMinutes(departAt, 140),
        checkInAt: addMinutes(departAt, -40),
        pnr: input.demo ? "RH482196" : null,
        coach: input.demo ? "4" : null,
        seat: input.demo ? "12A–12D" : null,
        status: input.demo ? "confirmed" : "planned",
      };
      push(date, "08:30", {
        title: "HHR check-in",
        titleMs: "Daftar masuk HHR",
        type: "transport",
        location: `${fromCity === "makkah" ? "Makkah" : "Madinah"} station`,
        detail: "Passport out. Ticket open. Platform usually appears about 30 minutes before departure.",
        detailMs: "Pasport dikeluarkan. Tiket dibuka. Platform biasanya muncul kira-kira 30 minit sebelum berlepas.",
        appKey: "hhr",
      });
      push(date, "09:10", {
        title: `Haramain train · ${fromCity === "makkah" ? "Makkah" : "Madinah"} to ${toCity === "makkah" ? "Makkah" : "Madinah"}`,
        titleMs: `Keretapi Haramain · ${fromCity === "makkah" ? "Makkah" : "Madinah"} ke ${toCity === "makkah" ? "Makkah" : "Madinah"}`,
        type: "transport",
        location: "HHR",
        detail: towardMakkah
          ? "About 2 hours 20 minutes. Keep the talbiyah soft and the bags under the seat in front."
          : "About 2 hours 20 minutes. Sleep if the night was short. Madinah can wait until you have prayed.",
        detailMs: towardMakkah
          ? "Kira-kira 2 jam 20 minit. Talbiyah perlahan, beg di bawah tempat duduk hadapan."
          : "Kira-kira 2 jam 20 minit. Tidur jika malam singkat. Madinah boleh menunggu hingga anda solat.",
        appKey: "hhr",
      });
      push(date, "12:00", {
        title: `Bags down at ${hotel}`,
        titleMs: `Letak beg di ${hotel}`,
        type: "rest",
        location: hotel,
        detail: "Check in before you attempt worship. A lost bag is a worse companion than a delayed tawaf.",
        detailMs: "Daftar masuk sebelum memulakan ibadah. Beg yang hilang lebih menyusahkan daripada tawaf yang dilewatkan.",
        appKey: null,
      });
      if (towardMakkah && !umrahPlaced) {
        if (frail(input)) {
          push(date, "13:00", {
            title: "Rest first. Umrah after Fajr tomorrow",
            titleMs: "Rehat dahulu. Umrah selepas Subuh esok",
            type: "umrah",
            location: hotel,
            detail: "The train plus tawaf plus sa'i is too much for a body that needs care. Sleep, then begin with wudu and a calm mataf.",
            detailMs: "Tren, tawaf, dan sa'i terlalu berat untuk badan yang perlu dijaga. Tidur, kemudian mula dengan wuduk dan mataf yang tenang.",
            appKey: null,
          });
        } else {
          umrahPlaced = true;
          push(date, "16:30", {
            title: "Perform Umrah",
            titleMs: "Kerjakan umrah",
            type: "umrah",
            location: "Masjid al-Haram",
            detail: "Tawaf, two rakaat, Zamzam, sa'i, then cut the hair. Open the checklist and let it count the rounds.",
            detailMs: "Tawaf, dua rakaat, Zamzam, sa'i, kemudian potong rambut. Buka senarai semak dan biar ia mengira pusingan.",
            appKey: "ikhlas",
          });
        }
      }
    }

    if (!last && sleep === "madinah" && date === raudhahEvening) {
      raudhahDate = date;
      push(date, "20:00", {
        title: "Raudhah visit",
        titleMs: "Ziarah Raudhah",
        type: "permit",
        location: "Masjid an-Nabawi",
        detail: "A suggested evening slot. Women often have morning windows instead. Book and confirm in Nusuk, then put the real time here.",
        detailMs: "Slot petang yang dicadangkan. Wanita sering mempunyai waktu pagi. Tempah dan sahkan dalam Nusuk, kemudian letak waktu sebenar di sini.",
        appKey: "nusuk",
      });
      push(date, "19:00", {
        title: "Leave the hotel for Raudhah",
        titleMs: "Keluar hotel untuk Raudhah",
        type: "transport",
        location: hotelLabel(input, "madinah"),
        detail: "Wudu done. QR visible. The gate on the permit is the only gate that counts.",
        detailMs: "Wuduk sudah. QR kelihatan. Pintu pada permit ialah satu-satunya pintu yang dikira.",
        appKey: "nusuk",
      });
    }

    if (!last && sleep === "madinah" && date !== raudhahEvening && index > 0 && !transit) {
      push(date, "05:20", {
        title: "Fajr at the Prophet's Mosque",
        titleMs: "Subuh di Masjid Nabawi",
        type: "prayer",
        location: "Masjid an-Nabawi",
        detail: "Stay for the adhkar if you can sit. Baqi, if open, is a short greeting afterward — no rites at the graves.",
        detailMs: "Kekal untuk zikir jika mampu duduk. Baqi, jika dibuka, ialah salam singkat selepasnya — tiada ibadah di kubur.",
        appKey: null,
      });
      if (!frail(input)) {
        push(date, "09:30", {
          title: "Quba, then only what the body still wants",
          titleMs: "Quba, kemudian hanya yang badan masih mahu",
          type: "ziarah",
          location: "Quba Mosque",
          detail: "Pray in Quba. Add Qiblatain or Uhud only if the heat and the elders agree. A ride is wiser than a heroic walk.",
          detailMs: "Solat di Quba. Tambah Qiblatain atau Uhud hanya jika panas dan orang tua mengizinkan. Kereta lebih bijak daripada jalan yang heroik.",
          appKey: "maps",
        });
      } else {
        push(date, "09:30", {
          title: "A short ziarah, or a long rest",
          titleMs: "Ziarah singkat, atau rehat yang panjang",
          type: "ziarah",
          location: "Near the Prophet's Mosque",
          detail: "Quba by car is enough. Skip Uhud if the walking already cost you yesterday. The mosque itself is the gift.",
          detailMs: "Quba dengan kereta memadai. Tinggalkan Uhud jika berjalan semalam sudah memadai. Masjid itu sendiri sudah anugerah.",
          appKey: "careem",
        });
      }
    }

    if (!last && sleep === "makkah" && !transit) {
      if (!umrahPlaced) {
        umrahPlaced = true;
        push(date, "05:10", {
          title: "Umrah after Fajr",
          titleMs: "Umrah selepas Subuh",
          type: "umrah",
          location: "Masjid al-Haram",
          detail: "Begin once the fard is done and the mataf is walkable. Use the round counter. Stop if anyone feels faint.",
          detailMs: "Mulakan selepas fardu selesai dan mataf boleh dilalui. Guna pengira pusingan. Berhenti jika seseorang rasa pitam.",
          appKey: "ikhlas",
        });
      } else if (index === dates.length - 2) {
        push(date, "17:30", {
          title: "Dates, Zamzam, and a small gift list",
          titleMs: "Kurma, Zamzam, dan senarai hadiah yang kecil",
          type: "meal",
          location: "Near the hotel",
          detail: "Buy less than the empty suitcase suggests. Leave room for the walk home.",
          detailMs: "Beli kurang daripada yang dicadangkan beg kosong. Tinggalkan ruang untuk jalan pulang.",
          appKey: null,
        });
      } else if (!frail(input) && index % 2 === 0) {
        push(date, "16:40", {
          title: "Gentle Makkah ziarah",
          titleMs: "Ziarah Makkah yang lembut",
          type: "ziarah",
          location: "Jannat al-Mu'alla",
          detail: "Mu'alla is the kind choice. Jabal Nur only if every person still has knees and water. Thawr can wait for another life.",
          detailMs: "Mualla ialah pilihan yang lembut. Jabal Nur hanya jika setiap orang masih ada lutut dan air. Thawr boleh menunggu hayat yang lain.",
          appKey: "maps",
        });
      } else {
        push(date, "13:30", {
          title: "Midday rest, then sunnah tawaf if you wish",
          titleMs: "Rehat tengah hari, kemudian tawaf sunat jika mahu",
          type: "worship",
          location: "Masjid al-Haram",
          detail: "A voluntary tawaf is not a second Umrah. Pray, read, and sit in the mosque if the body says no.",
          detailMs: "Tawaf sunat bukan umrah kedua. Solat, baca, dan duduk di masjid jika badan berkata tidak.",
          appKey: null,
        });
      }
    }

    if (!last && !transit && date !== raudhahEvening) {
      push(date, sleep === "makkah" ? "19:40" : "18:40", {
        title: "Maghrib and Isha in the mosque",
        titleMs: "Maghrib dan Isyak di masjid",
        type: "prayer",
        location: sleep === "makkah" ? "Masjid al-Haram" : "Masjid an-Nabawi",
        detail: "Pray Maghrib, stay if Isha is close, and leave before you are too tired to find the hotel door.",
        detailMs: "Solat Maghrib, kekal jika Isyak sudah hampir, dan keluar sebelum terlalu letih untuk mencari pintu hotel.",
        appKey: null,
      });
    }

    if (last) {
      push(date, "08:30", {
        title: input.departureCity === "jeddah" ? "Transfer toward Jeddah" : `Departure from ${wake === "makkah" ? "Makkah" : "Madinah"}`,
        titleMs: input.departureCity === "jeddah" ? "Perpindahan ke Jeddah" : `Bertolak dari ${wake === "makkah" ? "Makkah" : "Madinah"}`,
        type: "transport",
        location: input.departureCity === "jeddah" ? "HHR toward Jeddah Airport" : hotel,
        detail:
          input.departureCity === "jeddah"
            ? "The airport station is the calm route from Makkah. From Madinah, check whether your ticket is a direct Haramain ride or a flight."
            : "Checkout, headcount, passports. A farewell look at the mosque is love. It is not a missing tawaf al-wada.",
        detailMs:
          input.departureCity === "jeddah"
            ? "Stesen lapangan terbang ialah laluan yang tenang dari Makkah. Dari Madinah, semak sama ada tiket anda tren Haramain terus atau penerbangan."
            : "Daftar keluar, kira orang, pasport. Pandangan perpisahan ke masjid ialah kasih. Ia bukan tawaf wada yang tertinggal.",
        appKey: "hhr",
      });
    }
  });

  const plans: PlanDraft[] = [];
  dates.forEach((date, index) => {
    const dayActs = activities.filter((activity) => {
      const ymd = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Riyadh", year: "numeric", month: "2-digit", day: "2-digit" }).format(activity.dateTime);
      return ymd === date;
    });
    let planOrder = 0;
    const addPlan = (title: string, titleMs: string, category: string, timeLabel: string) => {
      plans.push({ planDate: date, title, titleMs, category, timeLabel, sortOrder: planOrder++ });
    };
    const wake: HolyCity = index === 0 ? input.arrivalCity : cityForNight(input, index - 1);
    addPlan(
      wake === "makkah" ? "Fajr in the Haram, if the body agrees" : "Fajr in the Prophet's Mosque",
      wake === "makkah" ? "Subuh di Haram, jika badan mengizinkan" : "Subuh di Masjid Nabawi",
      "worship",
      "Fajr",
    );
    const pages = frail(input) ? 4 : input.groupType === "solo" ? 12 : 8;
    addPlan(`Quran: ${pages} pages`, `Quran: ${pages} muka surat`, "worship", "After Fajr");
    dayActs.slice(0, 3).forEach((activity) => {
      addPlan(activity.title, activity.titleMs, activity.type, new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Riyadh", hour: "numeric", minute: "2-digit", hour12: true }).format(activity.dateTime));
    });
    addPlan(
      "Water, medicine, and the hotel card",
      "Air, ubat, dan kad hotel",
      "logistics",
      "Before leaving",
    );
    if (input.groupType === "family") {
      addPlan("Children's rest after Dhuhr", "Rehat kanak-kanak selepas Zohor", "family", "Dhuhr");
    }
  });

  let permit: PermitDraft | null = null;
  if (raudhahDate) {
    const slotAt = atRiyadh(raudhahDate, "20:00");
    const extra = frail(input) ? 25 : input.groupType === "family" ? 15 : 0;
    const leaveBy = addMinutes(slotAt, -(45 + extra));
    const madinahHotel = findPlace(input.madinahHotelId);
    const farHotel = madinahHotel?.id === "hilton-madinah" || madinahHotel?.id === "other-madinah" || input.luggageCount >= 3;
    permit = {
      status: input.demo ? "approved" : "planned",
      slotAt,
      leaveBy,
      gateNote: "Follow the gate printed on your Nusuk permit. Men and women use different gates and hours. Blogs often mention Gate 37 and Gate 25, and both have been wrong for someone.",
      suggestedRide: farHotel ? "Bolt" : "Walk",
      notes: input.demo
        ? "Sample permit so you can feel the countdown. Replace the time with the slot Nusuk actually gave you."
        : "Suggested slot only. Rihlah cannot book Rawdah. Nusuk can.",
    };
  }

  return { activities, plans, permit, rail };
}

export function demoInput(today: string): JourneyInput {
  return {
    name: "Aisyah Rahman",
    groupType: "family",
    groupSize: 4,
    arrivalCity: "madinah",
    departureCity: "jeddah",
    startDate: addDays(today, -1),
    endDate: addDays(today, 7),
    madinahNights: 2,
    makkahNights: 6,
    madinahHotelId: "hilton-madinah",
    makkahHotelId: "hilton-makkah",
    luggageCount: 4,
    walkingTolerance: "moderate",
    largeText: false,
    language: "en",
    demo: true,
  };
}

export function pageTargetFor(input: Pick<JourneyInput, "groupType" | "walkingTolerance">): number {
  if (input.groupType === "elderly" || input.walkingTolerance === "low") return 4;
  if (input.groupType === "solo") return 12;
  return 8;
}
