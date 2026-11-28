import { toggleActivity } from "@/lib/actions";
import { requireCompanion } from "@/lib/companion";
import { tx, type Lang } from "@/lib/i18n";
import { formatLongDay, formatTime } from "@/lib/time";

export const metadata = { title: "Journey" };

export default async function JourneyPage() {
  const data = await requireCompanion();
  const lang = data.user.language as Lang;
  const done = data.activities.filter((item) => item.completed).length;

  return (
    <div className="stack">
      <section className="panel-dark panel">
        <p className="kicker">{tx(lang, "My journey", "Perjalanan saya")}</p>
        <h1 className="display m-0 mt-1 text-4xl font-medium">
          {data.journey.madinahNights} {tx(lang, "Madinah nights", "malam Madinah")} · {data.journey.makkahNights}{" "}
          {tx(lang, "Makkah nights", "malam Makkah")}
        </h1>
        <p className="soft mt-2">
          {formatLongDay(data.journey.startDate, lang)} → {formatLongDay(data.journey.endDate, lang)} · {data.journey.madinahHotel ?? "—"} / {data.journey.makkahHotel ?? "—"}
        </p>
        <p className="m-0 text-sm text-[#e7c98a]">
          {done}/{data.activities.length} {tx(lang, "marked done", "ditanda selesai")}
        </p>
      </section>
      {data.dates.map((date, index) => {
        const items = data.activities.filter((item) => item.day === date);
        if (items.length === 0) return null;
        return (
          <section key={date} className="panel">
            <p className="kicker">
              {tx(lang, `Day ${index + 1}`, `Hari ${index + 1}`)}
              {date === data.today ? ` · ${tx(lang, "today", "hari ini")}` : ""}
            </p>
            <h2 className="display m-0 mt-1 text-2xl font-medium">{formatLongDay(date, lang)}</h2>
            <div className="timeline mt-3">
              {items.map((item, itemIndex) => (
                <article key={item.id} className={`time-item ${item.completed ? "done" : ""}`}>
                  <div className="rail">
                    <span className="dot" />
                    {itemIndex < items.length - 1 ? <span className="stem" /> : null}
                  </div>
                  <div className="pb-4">
                    <p className="m-0 text-sm text-muted">
                      {formatTime(item.at, lang)} · {item.location}
                    </p>
                    <h3 className="m-0 mt-1 text-lg">{lang === "ms" ? item.titleMs : item.title}</h3>
                    <p className="muted mt-1 text-sm leading-relaxed">{lang === "ms" ? item.detailMs : item.detail}</p>
                    <form className="mt-2" action={toggleActivity.bind(null, item.id, !item.completed)}>
                      <button className="btn btn-ghost btn-sm" type="submit">
                        {item.completed ? tx(lang, "Undo", "Buat asal") : tx(lang, "Mark done", "Tanda selesai")}
                      </button>
                    </form>
                  </div>
                </article>
              ))}
            </div>
          </section>
        );
      })}
      <p className="muted text-sm">
        {tx(
          lang,
          "This is a suggested rhythm, not a ruling. Move a Rawdah time or a train on their own pages when the official app gives you the real one.",
          "Ini rentak yang dicadangkan, bukan hukum. Pindahkan waktu Raudhah atau tren di halaman masing-masing apabila aplikasi rasmi memberi waktu sebenar.",
        )}
      </p>
    </div>
  );
}
