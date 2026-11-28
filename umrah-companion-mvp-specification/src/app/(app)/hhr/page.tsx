import { RailEditor } from "@/components/editors";
import { Countdown } from "@/components/widgets";
import { requireCompanion } from "@/lib/companion";
import { railReminders } from "@/lib/content";
import { cityLabel, tx, type Lang } from "@/lib/i18n";
import { formatDay, formatTime } from "@/lib/time";

export const metadata = { title: "HHR" };

export default async function HhrPage() {
  const data = await requireCompanion();
  const lang = data.user.language as Lang;
  const rail = data.rail;

  return (
    <div className="stack">
      <section className="hero-arch min-h-56">
        <img src="/images/train.jpg" alt="A high-speed train at a modern station, used as atmosphere rather than a photo of the Haramain train" />
        <div className="veil" />
        <div className="hero-copy">
          <p className="kicker">Haramain</p>
          <h1 className="display m-0 text-4xl font-medium">{tx(lang, "The train, kept beside the prayer times.", "Tren, disimpan di sebelah waktu solat.")}</h1>
          <p className="mt-2 max-w-xl text-sm text-white/75">
            {tx(lang, "Book and show the real ticket in HHR. This pocket is the reminder, the check-in, and the ihram warning.", "Tempah dan tunjuk tiket sebenar dalam HHR. Poket ini ialah peringatan, daftar masuk, dan amaran ihram.")}
          </p>
        </div>
      </section>

      {rail ? (
        <article className="ticket stack">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="kicker">{rail.status}</p>
              <h2 className="display m-0 text-3xl font-medium">
                {cityLabel(rail.fromCity, lang)} → {cityLabel(rail.toCity, lang)}
              </h2>
            </div>
            <p className="m-0 text-right text-sm">
              {rail.pnr || tx(lang, "No PNR yet", "PNR belum ada")}
              <span className="mt-1 block text-muted">
                {rail.coach ? `${tx(lang, "Coach", "Gerabak")} ${rail.coach}` : ""} {rail.seat}
              </span>
            </p>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <p className="m-0">
              <span className="block text-sm text-muted">{tx(lang, "Check in", "Daftar masuk")}</span>
              <strong>{formatTime(rail.checkInAt, lang)}</strong>
            </p>
            <p className="m-0">
              <span className="block text-sm text-muted">{tx(lang, "Departs", "Berlepas")}</span>
              <strong>{formatTime(rail.departAt, lang)}</strong>
            </p>
            <p className="m-0">
              <span className="block text-sm text-muted">{tx(lang, "Arrives", "Tiba")}</span>
              <strong>{formatTime(rail.arriveAt, lang)}</strong>
            </p>
          </div>
          <p className="m-0 text-sm text-muted">{formatDay(rail.departAt, lang)} · {tx(lang, "About 2 hours 20 minutes on a direct Madinah–Makkah train. Confirm the live time in HHR.", "Kira-kira 2 jam 20 minit pada tren terus Madinah–Makkah. Sahkan waktu semasa dalam HHR.")}</p>
          <Countdown at={rail.departAt} lang={lang} label={tx(lang, "Departure in", "Berlepas dalam")} />
          <a className="btn btn-primary" href="https://sar.hhr.sa/" target="_blank" rel="noreferrer">
            {tx(lang, "Open HHR", "Buka HHR")}
          </a>
        </article>
      ) : (
        <p className="panel">{tx(lang, "No inter-city train in this plan yet. Add one if your package uses Haramain.", "Tren antara bandar belum ada dalam pelan ini. Tambah jika pakej anda menggunakan Haramain.")}</p>
      )}

      <section className="panel">
        <p className="kicker">{tx(lang, "Before the platform", "Sebelum platform")}</p>
        <ul className="mt-2 grid gap-2 pl-5">
          {railReminders.map((item) => (
            <li key={item.en}>{lang === "ms" ? item.ms : item.en}</li>
          ))}
        </ul>
        <p className="muted text-sm">
          {tx(lang, "Makkah station is in Ar Rusayfah, a few kilometres from the Haram. Madinah station is in Al Hadra. Take a car with the bags. The platform is usually posted about 30 minutes prior.", "Stesen Makkah di Ar Rusayfah, beberapa kilometer dari Haram. Stesen Madinah di Al Hadra. Naik kereta dengan beg. Platform biasanya diumumkan kira-kira 30 minit sebelum.")}
        </p>
      </section>

      <RailEditor
        lang={lang}
        fromCity={rail?.fromCity ?? "madinah"}
        toCity={rail?.toCity ?? "makkah"}
        departAt={rail?.departAt ?? ""}
        pnr={rail?.pnr ?? ""}
        coach={rail?.coach ?? ""}
        seat={rail?.seat ?? ""}
        status={rail?.status ?? "planned"}
      />
    </div>
  );
}
