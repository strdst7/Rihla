export type Stage = "ihram" | "tawaf" | "sai" | "tahallul";

export type CheckTemplate = {
  stage: Stage;
  key: string;
  label: string;
  labelMs: string;
  hint: string;
  hintMs: string;
};

export const stages: { id: Stage; en: string; ms: string; arabic: string }[] = [
  { id: "ihram", en: "Before ihram", ms: "Sebelum ihram", arabic: "إِحْرَام" },
  { id: "tawaf", en: "Tawaf", ms: "Tawaf", arabic: "طَوَاف" },
  { id: "sai", en: "Sa'i", ms: "Sa'i", arabic: "سَعْي" },
  { id: "tahallul", en: "Tahallul", ms: "Tahallul", arabic: "تَحَلُّل" },
];

export const checklistTemplate: CheckTemplate[] = [
  {
    stage: "ihram",
    key: "ghusl",
    label: "Ghusl, or a careful wudu if you cannot shower",
    labelMs: "Ghusl, atau wuduk yang teliti jika tidak dapat mandi",
    hint: "Do this before the niat. A sunnah, not the thing that makes ihram valid.",
    hintMs: "Lakukan sebelum niat. Sunat, bukan syarat yang membatalkan ihram jika tertinggal.",
  },
  {
    stage: "ihram",
    key: "clothes",
    label: "Ihram clothes ready",
    labelMs: "Pakaian ihram sudah sedia",
    hint: "Men: two unstitched white cloths, nothing covering the head. Women: ordinary modest clothes, face uncovered by a tied niqab, hands free of gloves.",
    hintMs: "Lelaki: dua helai kain putih yang tidak berjahit, kepala tidak ditutup. Wanita: pakaian biasa yang menutup aurat, wajah tidak ditutup niqab yang diikat, tangan tanpa sarung tangan.",
  },
  {
    stage: "ihram",
    key: "scent",
    label: "Perfume is off the body",
    labelMs: "Wangian sudah tiada pada badan",
    hint: "Wash with unscented soap. Scented wipes and lotion count. What remains in the cloth from before the niat is a detail to ask your teacher about.",
    hintMs: "Basuh dengan sabun tanpa wangi. Tisu dan losyen berwangian dikira. Kesan pada kain dari sebelum niat ialah perkara untuk ditanya kepada guru.",
  },
  {
    stage: "ihram",
    key: "nails",
    label: "Nails and unwanted hair trimmed before the niat",
    labelMs: "Kuku dan bulu yang tidak diingini dipotong sebelum niat",
    hint: "After the niat, cutting them is one of the restrictions. Do it now, calmly.",
    hintMs: "Selepas niat, memotongnya termasuk larangan. Buat sekarang, dengan tenang.",
  },
  {
    stage: "ihram",
    key: "prayer",
    label: "Two rakaat if the time allows",
    labelMs: "Dua rakaat jika waktu mengizinkan",
    hint: "Skip them in the forbidden times rather than forcing a prayer. Ihram itself does not depend on them.",
    hintMs: "Tinggalkan pada waktu yang dilarang, jangan paksa solat. Ihram tidak bergantung pada dua rakaat ini.",
  },
  {
    stage: "ihram",
    key: "niat",
    label: "Niat at the miqat",
    labelMs: "Niat di miqat",
    hint: "From Madinah, that is Dhul Hulaifah (Abyar Ali), before the train carries you past it. A clear intention to perform Umrah for Allah is the heart of it.",
    hintMs: "Dari Madinah, miqatnya Zulhulaifah (Abyar Ali), sebelum keretapi membawa anda melintasinya. Niat yang jelas untuk umrah kerana Allah ialah intinya.",
  },
  {
    stage: "ihram",
    key: "talbiyah",
    label: "Talbiyah has begun",
    labelMs: "Talbiyah sudah dimulakan",
    hint: "Men recite it aloud without shouting over other people. Women recite it quietly. Keep it on the tongue until tawaf begins.",
    hintMs: "Lelaki melafazkan dengan suara yang kedengaran tanpa menjerit. Wanita melafazkan perlahan. Kekalkan hingga tawaf bermula.",
  },
  {
    stage: "ihram",
    key: "limits",
    label: "The restrictions are understood",
    labelMs: "Larangan ihram difahami",
    hint: "No perfume, no cutting hair or nails, no hunting, no marital intimacy. Men do not wear stitched clothes or cover the head. Sandals that show the ankle area are the usual choice.",
    hintMs: "Tiada wangian, tiada memotong rambut atau kuku, tiada memburu, tiada hubungan suami isteri. Lelaki tidak memakai pakaian berjahit atau menutup kepala. Sandal yang membuka bahagian buku lali ialah pilihan biasa.",
  },
  {
    stage: "tawaf",
    key: "wudu",
    label: "Wudu is holding, and the heart is unhurried",
    labelMs: "Wuduk masih ada, dan hati tidak tergesa",
    hint: "If wudu breaks, step out, renew it, and continue from the last completed round. Do not shove to stay in the inner line.",
    hintMs: "Jika wuduk batal, keluar, perbaharui, dan sambung dari pusingan yang sudah sempurna. Jangan menolak orang untuk kekal di garisan dalam.",
  },
  {
    stage: "tawaf",
    key: "start",
    label: "Started at the Black Stone, Kaaba on the left",
    labelMs: "Bermula di Hajar Aswad, Kaabah di sebelah kiri",
    hint: "Point toward the stone if kissing or touching it would hurt someone. The gesture is enough in a crowd.",
    hintMs: "Isyarat ke arah batu jika mencium atau menyentuhnya akan menyakiti orang lain. Isyarat memadai dalam kesesakan.",
  },
  ...[1, 2, 3, 4, 5, 6, 7].map((round) => ({
    stage: "tawaf" as const,
    key: `tawaf-${round}`,
    label: `Tawaf round ${round}`,
    labelMs: `Pusingan tawaf ${round}`,
    hint:
      round <= 3
        ? "Men may uncover the right shoulder and walk briskly in the first three rounds of the arrival tawaf, if the crowd allows it without harm."
        : "Walk steadily. Make whatever dua you know. There is no fixed sentence you must recite on every round.",
    hintMs:
      round <= 3
        ? "Lelaki boleh membuka bahu kanan dan berjalan agak laju pada tiga pusingan pertama tawaf qudum, jika orang ramai mengizinkan tanpa mudarat."
        : "Berjalan tetap. Baca doa yang anda tahu. Tiada ayat wajib yang mesti diulang setiap pusingan.",
  })),
  {
    stage: "tawaf",
    key: "two-rakaat",
    label: "Two rakaat after tawaf",
    labelMs: "Dua rakaat selepas tawaf",
    hint: "Behind Maqam Ibrahim if you can stand there without blocking anyone. Anywhere else in the mosque is a mercy, not a failure.",
    hintMs: "Di belakang Maqam Ibrahim jika boleh berdiri tanpa menghalang orang. Di tempat lain dalam masjid ialah rahmat, bukan kegagalan.",
  },
  {
    stage: "tawaf",
    key: "zamzam",
    label: "Zamzam, drunk with a quiet dua",
    labelMs: "Zamzam, diminum dengan doa yang tenang",
    hint: "The taps are enough. You do not need a private bottle in the middle of the mataf.",
    hintMs: "Paip yang disediakan memadai. Anda tidak perlu botol peribadi di tengah mataf.",
  },
  {
    stage: "sai",
    key: "safa-start",
    label: "Began at Safa, facing the Kaaba",
    labelMs: "Bermula di Safa, menghadap Kaabah",
    hint: "Remember the verse that Safa and Marwah are among the symbols of Allah, then start with Safa, as the Prophet did.",
    hintMs: "Ingat ayat bahawa Safa dan Marwah adalah antara syiar Allah, kemudian mulakan di Safa seperti yang dilakukan Nabi.",
  },
  ...[1, 2, 3, 4, 5, 6, 7].map((leg) => ({
    stage: "sai" as const,
    key: `sai-${leg}`,
    label: leg % 2 === 1 ? `Sa'i leg ${leg}: toward Marwah` : `Sa'i leg ${leg}: toward Safa`,
    labelMs: leg % 2 === 1 ? `Laluan sa'i ${leg}: ke Marwah` : `Laluan sa'i ${leg}: ke Safa`,
    hint: "One way counts as one. You finish at Marwah, on the seventh. Wheelchairs and the upper corridor are valid ways to complete it.",
    hintMs: "Sekali jalan dikira satu. Anda tamat di Marwah, pada yang ketujuh. Kerusi roda dan lorong atas sah untuk menyempurnakannya.",
  })),
  {
    stage: "sai",
    key: "green",
    label: "Green lights noted",
    labelMs: "Lampu hijau diambil perhatian",
    hint: "Men jog between the green markers if they can do it without pushing. Women walk. Skip the jog entirely if the corridor is packed.",
    hintMs: "Lelaki berlari kecil antara tanda hijau jika boleh tanpa menolak. Wanita berjalan. Tinggalkan lari kecil jika lorong sesak.",
  },
  {
    stage: "tahallul",
    key: "hair",
    label: "Hair is cut",
    labelMs: "Rambut dipendekkan",
    hint: "Men: shaving the head is preferred, trimming is enough. Women: a fingertip of hair, not a visible restyle. Barbers sit just outside the mosque.",
    hintMs: "Lelaki: bercukur lebih afdal, memendekkan memadai. Wanita: sehujung jari rambut, bukan potongan yang ketara. Tukang gunting ada di luar masjid.",
  },
  {
    stage: "tahallul",
    key: "clothes-off",
    label: "Ihram clothes changed",
    labelMs: "Pakaian ihram ditukar",
    hint: "After the hair is cut, the restrictions lift. Change somewhere decent, then eat and sit down.",
    hintMs: "Selepas rambut dipotong, larangan terangkat. Tukar di tempat yang sesuai, kemudian makan dan duduk.",
  },
  {
    stage: "tahallul",
    key: "complete",
    label: "Umrah marked complete",
    labelMs: "Umrah ditanda selesai",
    hint: "Tawaf al-wada is a Hajj farewell, not an Umrah obligation. A last visit to the Haram is love, not a missing pillar.",
    hintMs: "Tawaf wada ialah perpisahan haji, bukan kewajipan umrah. Lawatan terakhir ke Haram ialah kasih, bukan rukun yang tertinggal.",
  },
];

export const permitTemplate = [
  {
    key: "qr",
    label: "Nusuk QR saved as a screenshot",
    labelMs: "QR Nusuk disimpan sebagai tangkapan skrin",
  },
  {
    key: "wudu",
    label: "Wudu done at the hotel",
    labelMs: "Wuduk dibuat di hotel",
  },
  {
    key: "dress",
    label: "Modest clothes and easy sandals",
    labelMs: "Pakaian sopan dan sandal yang mudah ditanggal",
  },
  {
    key: "phone",
    label: "Phone silent, brightness up",
    labelMs: "Telefon senyap, kecerahan tinggi",
  },
  {
    key: "bag",
    label: "Large bag left behind",
    labelMs: "Beg besar ditinggalkan",
  },
  {
    key: "water",
    label: "Water for the wait outside the queue",
    labelMs: "Air untuk menunggu di luar barisan",
  },
  {
    key: "gate",
    label: "Gate on the permit checked, not guessed",
    labelMs: "Pintu pada permit disemak, bukan diteka",
  },
  {
    key: "pray",
    label: "Two rakaat and dua, then leave when guided",
    labelMs: "Dua rakaat dan doa, kemudian keluar apabila dipimpin",
  },
];

export const duas = [
  {
    id: "talbiyah",
    title: "Talbiyah",
    titleMs: "Talbiyah",
    arabic:
      "لَبَّيْكَ اللَّهُمَّ لَبَّيْكَ، لَبَّيْكَ لَا شَرِيكَ لَكَ لَبَّيْكَ، إِنَّ الْحَمْدَ وَالنِّعْمَةَ لَكَ وَالْمُلْكَ، لَا شَرِيكَ لَكَ",
    gloss: "Here I am, Allah, here I am. Here I am, You have no partner, here I am. Truly praise, blessing, and sovereignty are Yours. You have no partner.",
    glossMs: "Aku datang menyahut, ya Allah, aku datang. Aku datang, tiada sekutu bagi-Mu, aku datang. Sesungguhnya segala puji, nikmat, dan kerajaan adalah milik-Mu. Tiada sekutu bagi-Mu.",
    when: "From the niat until tawaf begins.",
    whenMs: "Dari niat hingga tawaf bermula.",
  },
  {
    id: "niat",
    title: "A simple niat",
    titleMs: "Niat yang ringkas",
    arabic: "لَبَّيْكَ اللَّهُمَّ عُمْرَةً",
    gloss: "Here I am, Allah, for Umrah. Say it in Arabic or in a language you understand. The intention in the heart is the point.",
    glossMs: "Aku datang menyahut, ya Allah, untuk umrah. Lafazkan dalam Arab atau bahasa yang anda faham. Niat di hati ialah pokoknya.",
    when: "At the miqat, as you enter ihram.",
    whenMs: "Di miqat, ketika memasuki ihram.",
  },
  {
    id: "tawaf",
    title: "Between the Yemeni corner and the Black Stone",
    titleMs: "Antara rukun Yamani dan Hajar Aswad",
    arabic: "رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ",
    gloss: "Our Lord, give us good in this world and good in the next, and protect us from the punishment of the Fire. Other personal duas, in Malay or English, are welcome on the rest of the round.",
    glossMs: "Wahai Tuhan kami, berilah kami kebaikan di dunia dan kebaikan di akhirat, dan lindungilah kami dari azab neraka. Doa peribadi yang lain, dalam Melayu atau Inggeris, dialu-alukan pada bahagian pusingan yang lain.",
    when: "Whenever you can say it without losing the people you are walking with.",
    whenMs: "Bila-bila anda dapat membacanya tanpa kehilangan orang yang berjalan bersama anda.",
  },
  {
    id: "safa",
    title: "At Safa and Marwah",
    titleMs: "Di Safa dan Marwah",
    arabic:
      "لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ",
    gloss: "There is no god but Allah alone, without partner. His is the sovereignty and the praise, and He is able over all things. Then ask for whatever you carried here in your chest.",
    glossMs: "Tiada tuhan melainkan Allah, esa, tiada sekutu bagi-Nya. Bagi-Nya kerajaan dan bagi-Nya segala puji, dan Dia Maha Berkuasa atas setiap sesuatu. Kemudian mintalah apa yang anda bawa dalam dada.",
    when: "Face the Kaaba from Safa, and again from Marwah.",
    whenMs: "Hadap Kaabah dari Safa, dan sekali lagi dari Marwah.",
  },
  {
    id: "rawdah",
    title: "A dua for the Rawdah",
    titleMs: "Doa untuk Raudhah",
    arabic: "اللَّهُمَّ صَلِّ عَلَىٰ مُحَمَّدٍ وَعَلَىٰ آلِ مُحَمَّدٍ",
    gloss: "Allah, send blessings upon Muhammad and the family of Muhammad. You will only have a few minutes. Pray two rakaat, send salawat, and ask for the people who asked you to remember them.",
    glossMs: "Ya Allah, limpahkan selawat ke atas Muhammad dan ke atas keluarga Muhammad. Anda hanya ada beberapa minit. Solat dua rakaat, berselawat, dan doakan orang yang meminta anda mengingati mereka.",
    when: "Inside the Rawdah, then leave when the steward asks.",
    whenMs: "Di dalam Raudhah, kemudian keluar apabila petugas meminta.",
  },
];

export type Surah = {
  id: number;
  name: string;
  arabicName: string;
  meaning: string;
  meaningMs: string;
  verses: string[];
};

export const surahs: Surah[] = [
  {
    id: 1,
    name: "Al-Fatihah",
    arabicName: "الفَاتِحَة",
    meaning: "The opening of the Quran, recited in every rakaat. A prayer for guidance on the straight path.",
    meaningMs: "Pembuka Quran, dibaca pada setiap rakaat. Doa memohon petunjuk ke jalan yang lurus.",
    verses: [
      "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ",
      "الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ",
      "الرَّحْمَٰنِ الرَّحِيمِ",
      "مَالِكِ يَوْمِ الدِّينِ",
      "إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ",
      "اهْدِنَا الصِّرَاطَ الْمُسْتَقِيمَ",
      "صِرَاطَ الَّذِينَ أَنْعَمْتَ عَلَيْهِمْ غَيْرِ الْمَغْضُوبِ عَلَيْهِمْ وَلَا الضَّالِّينَ",
    ],
  },
  {
    id: 112,
    name: "Al-Ikhlas",
    arabicName: "الإِخْلَاص",
    meaning: "A short surah on the oneness of Allah. Often recited with Al-Falaq and An-Nas in the sunnah prayers.",
    meaningMs: "Surah pendek tentang keesaan Allah. Sering dibaca bersama Al-Falaq dan An-Nas dalam solat sunat.",
    verses: ["قُلْ هُوَ اللَّهُ أَحَدٌ", "اللَّهُ الصَّمَدُ", "لَمْ يَلِدْ وَلَمْ يُولَدْ", "وَلَمْ يَكُن لَّهُ كُفُوًا أَحَدٌ"],
  },
  {
    id: 113,
    name: "Al-Falaq",
    arabicName: "الفَلَق",
    meaning: "Seeking protection with the Lord of daybreak from envy and from harm in the dark.",
    meaningMs: "Memohon perlindungan kepada Tuhan yang menerbitkan fajar, dari hasad dan mudarat dalam gelap.",
    verses: [
      "قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ",
      "مِن شَرِّ مَا خَلَقَ",
      "وَمِن شَرِّ غَاسِقٍ إِذَا وَقَبَ",
      "وَمِن شَرِّ النَّفَّاثَاتِ فِي الْعُقَدِ",
      "وَمِن شَرِّ حَاسِدٍ إِذَا حَسَدَ",
    ],
  },
  {
    id: 114,
    name: "An-Nas",
    arabicName: "النَّاس",
    meaning: "Seeking protection with the Lord of people from the whisper that withdraws and returns.",
    meaningMs: "Memohon perlindungan kepada Tuhan manusia dari bisikan yang berundur lalu kembali.",
    verses: [
      "قُلْ أَعُوذُ بِرَبِّ النَّاسِ",
      "مَلِكِ النَّاسِ",
      "إِلَٰهِ النَّاسِ",
      "مِن شَرِّ الْوَسْوَاسِ الْخَنَّاسِ",
      "الَّذِي يُوَسْوِسُ فِي صُدُورِ النَّاسِ",
      "مِنَ الْجِنَّةِ وَالنَّاسِ",
    ],
  },
  {
    id: 108,
    name: "Al-Kawthar",
    arabicName: "الكَوْثَر",
    meaning: "Abundance given to the Prophet, and a call to prayer and sacrifice.",
    meaningMs: "Kelimpahan yang diberikan kepada Nabi, dan seruan kepada solat serta korban.",
    verses: ["إِنَّا أَعْطَيْنَاكَ الْكَوْثَرَ", "فَصَلِّ لِرَبِّكَ وَانْحَرْ", "إِنَّ شَانِئَكَ هُوَ الْأَبْتَرُ"],
  },
  {
    id: 103,
    name: "Al-Asr",
    arabicName: "العَصْر",
    meaning: "Time is a witness. People are in loss except those who believe, do good, and counsel each other to truth and patience.",
    meaningMs: "Masa menjadi saksi. Manusia dalam kerugian kecuali yang beriman, beramal, dan saling menasihati kepada kebenaran dan sabar.",
    verses: [
      "وَالْعَصْرِ",
      "إِنَّ الْإِنسَانَ لَفِي خُسْرٍ",
      "إِلَّا الَّذِينَ آمَنُوا وَعَمِلُوا الصَّالِحَاتِ وَتَوَاصَوْا بِالْحَقِّ وَتَوَاصَوْا بِالصَّبْرِ",
    ],
  },
  {
    id: 109,
    name: "Al-Kafirun",
    arabicName: "الكَافِرُون",
    meaning: "A clear line: worship is not mixed. Useful when the day has been noisy and you want a short, firm reading.",
    meaningMs: "Garisan yang jelas: ibadah tidak dicampur. Sesuai apabila hari sudah bising dan anda mahu bacaan yang pendek lagi tegas.",
    verses: [
      "قُلْ يَا أَيُّهَا الْكَافِرُونَ",
      "لَا أَعْبُدُ مَا تَعْبُدُونَ",
      "وَلَا أَنتُمْ عَابِدُونَ مَا أَعْبُدُ",
      "وَلَا أَنَا عَابِدٌ مَّا عَبَدتُّمْ",
      "وَلَا أَنتُمْ عَابِدُونَ مَا أَعْبُدُ",
      "لَكُمْ دِينُكُمْ وَلِيَ دِينِ",
    ],
  },
  {
    id: 110,
    name: "An-Nasr",
    arabicName: "النَّصْر",
    meaning: "Help and an opening come, and the response is praise and seeking forgiveness.",
    meaningMs: "Datangnya bantuan dan kemenangan, dan jawapannya ialah puji serta istighfar.",
    verses: [
      "إِذَا جَاءَ نَصْرُ اللَّهِ وَالْفَتْحُ",
      "وَرَأَيْتَ النَّاسَ يَدْخُلُونَ فِي دِينِ اللَّهِ أَفْوَاجًا",
      "فَسَبِّحْ بِحَمْدِ رَبِّكَ وَاسْتَغْفِرْهُ ۚ إِنَّهُ كَانَ تَوَّابًا",
    ],
  },
];

export const tasbihPhrases = [
  { id: "subhanallah", arabic: "سُبْحَانَ اللَّهِ", label: "Subhanallah", labelMs: "Subhanallah", target: 33 },
  { id: "alhamdulillah", arabic: "الْحَمْدُ لِلَّهِ", label: "Alhamdulillah", labelMs: "Alhamdulillah", target: 33 },
  { id: "allahuakbar", arabic: "اللَّهُ أَكْبَرُ", label: "Allahu Akbar", labelMs: "Allahu Akbar", target: 33 },
  { id: "salawat", arabic: "اللَّهُمَّ صَلِّ عَلَىٰ مُحَمَّدٍ", label: "Salawat", labelMs: "Selawat", target: 10 },
  { id: "istighfar", arabic: "أَسْتَغْفِرُ اللَّهَ", label: "Astaghfirullah", labelMs: "Astaghfirullah", target: 100 },
];

export const railReminders = [
  {
    en: "Passport for every traveller, not a photo of one passport.",
    ms: "Pasport setiap orang, bukan gambar satu pasport.",
  },
  {
    en: "One bag around 25 kg is the usual allowance. Check your ticket before you overpack.",
    ms: "Satu beg sekitar 25 kg ialah elaun biasa. Semak tiket sebelum mengemas berlebihan.",
  },
  {
    en: "If this train is toward Makkah, ihram and the niat happen at the miqat, not on the platform after you have passed it.",
    ms: "Jika tren ini menuju Makkah, ihram dan niat berlaku di miqat, bukan di platform selepas anda melintasinya.",
  },
  {
    en: "Be at the station 40 minutes early. The platform is usually posted about 30 minutes before departure.",
    ms: "Berada di stesen 40 minit awal. Platform biasanya diumumkan kira-kira 30 minit sebelum berlepas.",
  },
  {
    en: "Keep the e-ticket in HHR, and a screenshot beside it.",
    ms: "Simpan e-tiket dalam HHR, dan satu tangkapan skrin di sisinya.",
  },
];
