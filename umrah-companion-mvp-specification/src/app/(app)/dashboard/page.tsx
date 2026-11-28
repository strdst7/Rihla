import Link from "next/link";
import { Concierge, Countdown } from "@/components/widgets";
import { requireCompanion } from "@/lib/companion";
import { officialApps } from "@/lib/places";
import { cityLabel, prayerName, tx, type Lang } from "@/lib/i18n";
import { formatDay, formatTime, hijriLabel, riyadhParts } from "@/lib/time";

export const metadata = { title: "Today" };

const shortcuts = [
  { href: "/guide", en: "Umrah checklist", ms: "Senarai umrah" },
  { href: "/raudhah", en: "Raudhah", ms: "Raudhah" },
  { href: "/prayer", en: "Prayer & Quran", ms: "Solat & Quran" },
  { href: "/transport", en: "Mobility", ms: "Pergerakan" },
  { href: "/hhr", en: "HHR ticket", ms: "Tiket HHR" },
  { href: "/plan", en: "Daily plan", ms: "Pelan harian" },
];

export default async function DashboardPage() {
  const data = await requireCompanion();
  const lang = data.user.language as Lang;
  const inTrip = data.dates.includes(data.today);
  const dayLabel = inTrip
    ? tx(lang, `Day ${data.dayIndex + 1} of ${data.dayCount}`, `Hari ${data.dayIndex + 1} daripada ${data.dayCount}`)
    : data.today < data.journey.startDate
      ? tx(lang, "Before you fly", "Sebelum terbang")
      : tx(lang, "After the journey", "Selepas perjalanan");
  const city = data.phase === "transit" ? "transit" : data.prayerCity;
  const photo = data.prayerCity === "makkah" ? "/images/haram.jpg" : "/images/nabawi.jpg";
  const photoAlt = data.prayerCity === "makkah" ? "Masjid al-Haram" : "Al-Masjid an-Nabawi";
  const now = new Date().getTime();
  const upcoming = data.activities.find((item) => !item.completed && new Date(item.at).getTime() >= now - 60 * 60000) ?? data.activities.find((item) => item.day === data.today);
  const todayPlan = data.plans.filter((item) => item.planDate === data.today);
  const planDone = todayPlan.filter((item) => item.completed).length;
  const keys = ["fajr", "dhuhr", "asr", "maghrib", "isha"] as const;
  const hour = riyadhParts().hour;
  const greeting = hour < 11 ? tx(lang, "A quiet morning", "Pagi yang tenang") : hour < 16 ? tx(lang, "Guard the heat", "Jaga waktu panas") : tx(lang, "The evening is kinder", "Petang lebih lembut");

  return (
    <div className="dash-grid stack">
      <div className="stack">
        {data.user.isDemo ? (
          <p className="panel m-0 text-sm">
            {tx(
              lang,
              "Sample family journey for Aisyah Rahman. The permit, ticket, and fares are illustrations. Replace them with yours, or start your own plan.",
              "Perjalanan keluarga contoh untuk Aisyah Rahman. Permit, tiket, dan tambang ialah ilustrasi. Ganti dengan milik anda, atau mula pelan sendiri.",
            )}
          </p>
        ) : null}
        <section className="hero-arch">
          <img src={photo} alt={photoAlt} />
          <div className="veil" />
          <div className="hero-copy">
            <p className="kicker">{greeting}</p>
            <h1 className="display m-0 mt-1 text-4xl font-medium md:text-5xl">
              {tx(lang, "Assalamualaikum", "Assalamualaikum")}, {data.user.name.split(" ")[0]}
            </h1>
            <p className="mt-2 text-lg">
              {cityLabel(city, lang)} · {dayLabel}
            </p>
            <p className="m-0 text-sm text-white/75">{hijriLabel(data.today, lang)} · {formatDay(data.today, lang)}</p>
            <div className="prayer-strip mt-4">
              {keys.map((key) => (
                <div key={key} className={`prayer-pill ${key === data.nextPrayer.key ? "next" : ""}`}>
                  <strong>{prayerName(key, lang)}</strong>
                  <em>{formatTime(data.prayers[key], lang)}</em>
                </div>
              ))}
            </div>
            <div className="mt-3">
              <Countdown at={data.nextPrayer.at} lang={lang} label={tx(lang, `${prayerName(data.nextPrayer.key, lang)} in`, `${prayerName(data.nextPrayer.key, lang)} dalam`)} />
            </div>
          </div>
        </section>

        <section className="grid-2">
          <article className="panel">
            <p className="kicker">{tx(lang, "Next activity", "Aktiviti seterusnya")}</p>
            {upcoming ? (
              <>
                <h2 className="display m-0 mt-1 text-2xl font-medium">{lang === "ms" ? upcoming.titleMs : upcoming.title}</h2>
                <p className="muted mt-1 text-sm">
                  {formatTime(upcoming.at, lang)} · {upcoming.location}
                </p>
                <p className="mt-2 text-sm leading-relaxed">{lang === "ms" ? upcoming.detailMs : upcoming.detail}</p>
                <Link className="btn btn-ghost btn-sm mt-3" href="/journey">
                  {tx(lang, "Open the journey", "Buka perjalanan")}
                </Link>
              </>
            ) : (
              <p>{tx(lang, "Nothing scheduled. Rest is a plan.", "Tiada yang dijadualkan. Rehat juga pelan.")}</p>
            )}
          </article>
          <article className="panel">
            <p className="kicker">{tx(lang, "Next transport", "Pengangkutan seterusnya")}</p>
            {data.rail ? (
              <>
                <h2 className="display m-0 mt-1 text-2xl font-medium">
                  HHR · {cityLabel(data.rail.fromCity, lang)} → {cityLabel(data.rail.toCity, lang)}
                </h2>
                <p className="mt-2">
                  {formatDay(data.rail.departAt, lang)} · {formatTime(data.rail.departAt, lang)}
                </p>
                <p className="muted text-sm">
                  {tx(lang, "Check in", "Daftar masuk")} {formatTime(data.rail.checkInAt, lang)}
                </p>
                <Link className="btn btn-ghost btn-sm mt-3" href="/hhr">
                  {tx(lang, "Ticket pocket", "Poket tiket")}
                </Link>
              </>
            ) : (
              <p className="muted">{tx(lang, "No train saved yet.", "Tiket tren belum disimpan.")}</p>
            )}
          </article>
        </section>

        {data.permit ? (
          <section className="panel-dark panel">
            <p className="kicker">Raudhah · {data.permit.status}</p>
            <div className="mt-2 flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="display m-0 text-3xl font-medium">{formatTime(data.permit.slotAt, lang)}</h2>
                <p className="soft m-0">{formatDay(data.permit.slotAt, lang)}</p>
              </div>
              <div>
                <p className="m-0">
                  {tx(lang, "Leave hotel", "Keluar hotel")} · {formatTime(data.permit.leaveBy, lang)}
                </p>
                <p className="soft m-0">
                  {tx(lang, "Suggested", "Cadangan")} · {data.permit.suggestedRide}
                </p>
              </div>
            </div>
            <Countdown at={data.permit.slotAt} lang={lang} label={tx(lang, "Slot in", "Slot dalam")} />
            <Link className="btn btn-gold btn-sm mt-3" href="/raudhah">
              {tx(lang, "Prepare", "Bersedia")}
            </Link>
          </section>
        ) : null}

        <section>
          <div className="chip-row">
            {shortcuts.map((item) => (
              <Link key={item.href} className="chip" href={item.href}>
                {item[lang]}
              </Link>
            ))}
          </div>
        </section>
      </div>

      <div className="stack">
        <section className="panel">
          <div className="flex items-center justify-between">
            <p className="kicker">{tx(lang, "Today", "Hari ini")}</p>
            <span className="text-sm text-muted">
              {planDone}/{todayPlan.length}
            </span>
          </div>
          {todayPlan.length === 0 ? (
            <p className="muted">{tx(lang, "No card for this date.", "Tiada kad untuk tarikh ini.")}</p>
          ) : (
            <ul className="m-0 mt-2 list-none p-0">
              {todayPlan.slice(0, 6).map((item) => (
                <li key={item.id} className="flex justify-between gap-3 border-b border-line py-2 text-sm">
                  <span className={item.completed ? "text-muted line-through" : ""}>{lang === "ms" ? item.titleMs : item.title}</span>
                  <span className="text-muted">{item.timeLabel}</span>
                </li>
              ))}
            </ul>
          )}
          <Link className="btn btn-ghost btn-sm mt-3" href="/plan">
            {tx(lang, "Full daily plan", "Pelan harian penuh")}
          </Link>
        </section>
        <Concierge lang={lang} />
        <section className="panel">
          <p className="kicker">{tx(lang, "Official apps", "Aplikasi rasmi")}</p>
          <div className="mt-3 grid gap-2">
            {officialApps.map((app) => (
              <a key={app.key} className="flex items-center justify-between no-underline" href={app.href} target="_blank" rel="noreferrer">
                <span>
                  <strong className="block">{app.name}</strong>
                  <span className="text-sm text-muted">{lang === "ms" ? app.blurbMs : app.blurb}</span>
                </span>
                <span aria-hidden="true">↗</span>
              </a>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
