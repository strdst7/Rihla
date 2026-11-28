import { duas } from "./content";
import type { Lang } from "./i18n";
import { recommendMobility, type MobilityResult } from "./mobility";
import { findPlace } from "./places";
import { formatTime } from "./time";

export type ConciergeAnswer = {
  title: string;
  body: string;
  steps: string[];
  links: { label: string; href: string }[];
};

type Context = {
  lang: Lang;
  groupType: string;
  walkingTolerance: string;
  groupSize: number;
  luggageCount: number;
  makkahHotelId: string | null;
  madinahHotelId: string | null;
  phase: string;
  permit: { slotAt: string; leaveBy: string; suggestedRide: string; status: string } | null;
  rail: { fromCity: string; toCity: string; departAt: string; checkInAt: string; pnr: string } | null;
};

function link(label: string, href: string) {
  return { label, href };
}

function resultText(result: MobilityResult | { error: string }, lang: Lang): string {
  if ("error" in result) return result.error;
  return lang === "ms" ? `${result.headlineMs} ${result.reasonMs}` : `${result.headline} ${result.reason}`;
}

export function answerQuestion(question: string, ctx: Context): ConciergeAnswer {
  const q = question.toLowerCase();
  const lang = ctx.lang;
  const ms = lang === "ms";
  const hotelId = ctx.phase === "makkah" ? ctx.makkahHotelId : ctx.madinahHotelId;
  const hotel = findPlace(hotelId) ?? findPlace(ctx.phase === "makkah" ? "haram" : "nabawi");
  const input = {
    fromId: hotel?.id ?? "nabawi",
    toId: "nabawi",
    groupSize: ctx.groupSize,
    luggageCount: 0,
    walkingTolerance: ctx.walkingTolerance as "low" | "moderate" | "high",
    groupType: ctx.groupType,
  };

  if (/raudhah|rawdah|rawdah|permit nusuk|slot/.test(q)) {
    if (!ctx.permit) {
      return {
        title: ms ? "Raudhah belum ada dalam pelan" : "No Raudhah slot in the plan yet",
        body: ms
          ? "Tempah dalam Nusuk dahulu. Rihlah hanya mengingatkan anda bila hendak keluar, pakaian apa yang dipakai, dan pintu mana yang tertera pada permit."
          : "Book it in Nusuk first. Rihlah only reminds you when to leave, what to wear, and to use the gate printed on the permit.",
        steps: ms
          ? ["Buka Nusuk", "Pilih perkhidmatan Masjid Nabawi", "Pilih lelaki atau wanita dengan tepat", "Simpan QR sebagai tangkapan skrin"]
          : ["Open Nusuk", "Choose Prophet's Mosque services", "Pick men or women correctly", "Save the QR as a screenshot"],
        links: [link("Nusuk", "https://www.nusuk.sa/")],
      };
    }
    return {
      title: ms ? "Keluar hotel sebelum slot, bukan pada slot" : "Leave before the slot, not at the slot",
      body: ms
        ? `Slot anda ${formatTime(ctx.permit.slotAt, lang)} (${ctx.permit.status}). Keluar sekitar ${formatTime(ctx.permit.leaveBy, lang)}. Cadangan perjalanan: ${ctx.permit.suggestedRide}. Lelaki dan wanita tidak masuk serentak, dan pintu boleh berubah — ikut permit, bukan blog.`
        : `Your slot is ${formatTime(ctx.permit.slotAt, lang)} (${ctx.permit.status}). Leave around ${formatTime(ctx.permit.leaveBy, lang)}. Suggested way there: ${ctx.permit.suggestedRide}. Men and women do not enter together, and gates change — follow the permit, not a blog.`,
      steps: ms
        ? ["Wuduk di hotel", "QR pada skrin, telefon senyap", "Beg besar ditinggalkan", "Tiba awal dan ikut barisan"]
        : ["Wudu at the hotel", "QR on screen, phone silent", "Leave the large bag", "Arrive early and follow the queue"],
      links: [link("Nusuk", "https://www.nusuk.sa/")],
    };
  }

  if (/quba|qiblatain|uhud|baqi/.test(q)) {
    const toId = /qiblatain/.test(q) ? "qiblatain" : /uhud/.test(q) ? "uhud" : /baqi/.test(q) ? "baqi" : "quba";
    const result = recommendMobility({ ...input, fromId: hotel?.id ?? "nabawi", toId, luggageCount: 0 });
    return {
      title: ms ? "Ziarah Madinah, dengan adab" : "A Madinah visit, with adab",
      body: resultText(result, lang),
      steps: ms
        ? ["Solat di Quba jika itu destinasi anda", "Di Baqi atau Uhud: salam, doa, tiada tawaf kubur", "Jangan percaya nombor bas dari ingatan — buka aplikasi bas"]
        : ["Pray in Quba if that is the stop", "At Baqi or Uhud: greet, make dua, no tawaf of graves", "Do not trust a memorised bus number — open the bus app"],
      links: [link(ms ? "Cadangan dalam Move" : "Open Move", "/transport")],
    };
  }

  if (/thawr|thaur|hira|nur|jabal|mountain/.test(q)) {
    const toId = /thawr|thaur/.test(q) ? "thawr" : "nur";
    const result = recommendMobility({ ...input, fromId: ctx.makkahHotelId ?? "haram", toId, luggageCount: 0 });
    return {
      title: ms ? "Bukit itu bukan rukun umrah" : "The mountain is not a pillar of Umrah",
      body: `${resultText(result, lang)} ${
        ms
          ? "Jika ada orang tua atau lutut yang sudah penat, Jannatul Mualla lebih lembut."
          : "If anyone is elderly or already sore, Jannat al-Mu'alla is the gentler ziarah."
      }`,
      steps: ms
        ? ["Air lebih banyak daripada yang anda sangka", "Kasut yang mencengkam, bukan sandal ihram", "Berpatah balik jika seseorang pitam"]
        : ["More water than you think", "Shoes with grip, not ihram sandals", "Turn back if anyone feels faint"],
      links: [link("Google Maps", "https://maps.google.com/")],
    };
  }

  if (/hhr|haramain|train|tren|stesen|station/.test(q)) {
    if (!ctx.rail) {
      return {
        title: ms ? "Tiket belum disimpan" : "No ticket saved yet",
        body: ms
          ? "Tempah di laman rasmi HHR, kemudian simpan nombor tempahan di Rihlah supaya peringatan check-in duduk di sebelah waktu solat."
          : "Book on the official HHR site, then save the booking number in Rihlah so the check-in reminder sits beside your prayer times.",
        steps: [ms ? "Buka sar.hhr.sa" : "Open sar.hhr.sa", ms ? "Simpan tangkapan skrin tiket" : "Keep a screenshot of the ticket"],
        links: [link("HHR", "https://sar.hhr.sa/")],
      };
    }
    return {
      title: ms ? "Keretapi anda" : "Your train",
      body: ms
        ? `${ctx.rail.fromCity} ke ${ctx.rail.toCity}. Daftar masuk ${formatTime(ctx.rail.checkInAt, lang)}. Berlepas ${formatTime(ctx.rail.departAt, lang)}. ${ctx.rail.pnr ? `Rujukan ${ctx.rail.pnr}.` : "Nombor tempahan belum diisi."}`
        : `${ctx.rail.fromCity} to ${ctx.rail.toCity}. Check in ${formatTime(ctx.rail.checkInAt, lang)}. Departs ${formatTime(ctx.rail.departAt, lang)}. ${ctx.rail.pnr ? `Reference ${ctx.rail.pnr}.` : "Booking number not added yet."}`,
      steps: ms
        ? ["Pasport setiap orang", "40 minit awal", "Jika ke Makkah, niat di miqat sebelum melintasinya"]
        : ["A passport for every person", "Forty minutes early", "If this train is toward Makkah, make the niat at the miqat before you pass it"],
      links: [link("HHR", "https://sar.hhr.sa/"), link(ms ? "Kad tiket" : "Ticket card", "/hhr")],
    };
  }

  if (/ihram|niat|miqat|talbiyah|talbiah/.test(q)) {
    const talbiyah = duas[0];
    return {
      title: ms ? "Ihram bermula di miqat" : "Ihram begins at the miqat",
      body: ms
        ? `Dari Madinah, miqatnya Zulhulaifah (Abyar Ali). Niat umrah di sana, kemudian talbiyah. ${talbiyah.arabic}`
        : `From Madinah, the miqat is Dhul Hulaifah (Abyar Ali). Intend Umrah there, then the talbiyah. ${talbiyah.arabic}`,
      steps: ms
        ? ["Ghusl dan pakaian sebelum niat", "Wangian sudah tiada", "Lelaki: dua helai kain, kepala terbuka", "Jangan lintasi miqat tanpa niat"]
        : ["Ghusl and clothes before the niat", "Perfume already gone", "Men: two cloths, head uncovered", "Do not pass the miqat without the niat"],
      links: [link(ms ? "Senarai umrah" : "Umrah checklist", "/guide"), link("ikhlas", "https://www.ikhlas.com/")],
    };
  }

  if (/tawaf|sa'i|sai |umrah/.test(q)) {
    return {
      title: ms ? "Urutan yang tenang" : "The quiet order",
      body: ms
        ? "Tawaf tujuh pusingan, Kaabah di kiri, bermula di Hajar Aswad. Dua rakaat, Zamzam, kemudian sa'i tujuh kali antara Safa dan Marwah, tamat di Marwah. Potong rambut. Itu umrah. Tawaf wada bukan kewajipan umrah."
        : "Tawaf seven rounds, Kaaba on your left, starting at the Black Stone. Two rakaat, Zamzam, then sa'i seven times between Safa and Marwah, ending at Marwah. Cut the hair. That is Umrah. Tawaf al-wada is not an Umrah obligation.",
      steps: ms
        ? ["Buka pengira pusingan", "Jangan menolak", "Perbaharui wuduk jika batal dan sambung pusingan yang belum siap"]
        : ["Open the round counter", "Do not push", "If wudu breaks, renew it and continue the unfinished round"],
      links: [link(ms ? "Panduan umrah" : "Umrah guide", "/guide")],
    };
  }

  if (/bus|bas/.test(q)) {
    return {
      title: ms ? "Bas, tetapi semak hentian hari ini" : "The bus, but check today's stop",
      body: ms
        ? "Makkah Bus dan Madinah Bus berguna untuk Quba, Qiblatain, dan ziarah yang bukan di pintu hotel. Nombor laluan berubah. Buka aplikasi rasmi, bukan kad yang disimpan dari tahun lepas."
        : "Makkah Bus and Madinah Bus are useful for Quba, Qiblatain, and ziarah that is not at the hotel door. Route numbers change. Open the official app, not a card saved from last year.",
      steps: ms
        ? ["Muat turun aplikasi sebelum terbang", "Cari hentian terdekat dengan hotel", "Bawa tunai kecil atau kad yang diterima aplikasi"]
        : ["Download the app before you fly", "Find the stop nearest the hotel", "Carry a little cash or the card the app accepts"],
      links: [link(ms ? "Pembantu bergerak" : "Mobility hub", "/transport")],
    };
  }

  if (/careem|bolt|ride|kereta|taxi|teksi/.test(q)) {
    const result = recommendMobility({
      ...input,
      toId: ctx.phase === "makkah" ? "haram" : "nabawi",
      luggageCount: ctx.luggageCount,
    });
    return {
      title: ms ? "Kereta yang mana" : "Which car",
      body: resultText(result, lang),
      steps: ms
        ? ["Bolt untuk hop singkat, satu hingga tiga orang", "Careem jika empat orang, bagasi, atau lapangan terbang", "Pasang kedua-duanya sebelum hari pertama"]
        : ["Bolt for a short hop, one to three people", "Careem for four people, luggage, or the airport", "Install both before the first day"],
      links: [link("Careem", "https://www.careem.com/"), link("Bolt", "https://bolt.eu/")],
    };
  }

  if (/solat|prayer|qibla|kiblat|quran/.test(q)) {
    return {
      title: ms ? "Waktu solat dan kiblat" : "Prayer times and qibla",
      body: ms
        ? "Waktu dalam Rihlah dikira dengan kaedah Umm al-Qura, Asar mengikut Syafie yang biasa diikuti jemaah Malaysia. Jemaah di Haram sering ikut waktu Asar yang lebih lewat. Di dalam masjid, papan tanda lebih benar daripada kompas."
        : "Times in Rihlah use Umm al-Qura, with Shafi'i Asr, which Malaysian pilgrims usually follow. The Haram congregation often prays the later Asr. Inside the mosque, the signs are truer than a compass.",
      steps: [ms ? "Buka hab solat" : "Open the prayer hub", ms ? "Quran pendek sudah tersimpan dalam telefon" : "The short surahs are already saved on the phone"],
      links: [link(ms ? "Solat & Quran" : "Prayer & Quran", "/prayer")],
    };
  }

  if (/lost|sesat|child|kanak|family|keluarga|meeting/.test(q)) {
    return {
      title: ms ? "Jika seseorang terpisah" : "If someone is separated",
      body: ms
        ? "Tempat jumpa pertama ialah lobi hotel, kemudian pintu masjid yang anda gunakan tadi. Letak kad hotel dalam poket orang tua dan kanak-kanak. Rihlah tidak menjejaki lokasi keluarga — itu sengaja, supaya telefon ibadah tidak menjadi alat pengesanan."
        : "The first meeting point is the hotel lobby, then the mosque gate you actually used. Put a hotel card in an elder's pocket and a child's pocket. Rihlah does not track family location — on purpose, so a worship phone does not become a surveillance tool.",
      steps: ms
        ? ["Screenshot pelan hari ini ke telefon kedua", "Namakan lobi sebagai tempat jumpa", "Minta kaunter hotel jika masih terpisah selepas 20 minit"]
        : ["Screenshot today's plan onto the second phone", "Name the lobby as the meeting point", "Ask the hotel desk if you are still apart after 20 minutes"],
      links: [link(ms ? "Pelan hari ini" : "Daily plan", "/plan")],
    };
  }

  return {
    title: ms ? "Tanya sesuatu yang lebih dekat dengan hari ini" : "Ask something closer to today",
    body: ms
      ? "Rihlah menjawab dari pelan anda, bukan dari fatwa. Cuba salah satu soalan ini, atau buka modul yang berkenaan."
      : "Rihlah answers from your plan, not from a fatwa. Try one of these, or open the module that holds the detail.",
    steps: ms
      ? ["Bila saya patut keluar untuk slot Raudhah?", "Bas mana ke Masjid Quba?", "Bagaimana dari hotel ke Jabal Thawr?"]
      : ["When should I leave for my Raudhah slot?", "Which bus should I take to Quba Mosque?", "How do I get from my hotel to Jabal Thawr?"],
    links: [link("Nusuk", "https://www.nusuk.sa/"), link("HHR", "https://sar.hhr.sa/"), link("ikhlas", "https://www.ikhlas.com/")],
  };
}
