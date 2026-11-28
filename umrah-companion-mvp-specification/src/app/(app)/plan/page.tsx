import { togglePlan } from "@/lib/actions";
import { PlanAdder } from "@/components/editors";
import { requireCompanion } from "@/lib/companion";
import { tx, type Lang } from "@/lib/i18n";
import { formatLongDay } from "@/lib/time";

export const metadata = { title: "Today" };

export default async function PlanPage({ searchParams }: { searchParams: Promise<{ date?: string }> }) {
  const data = await requireCompanion();
  const lang = data.user.language as Lang;
  const query = await searchParams;
  const date = query.date && data.dates.includes(query.date) ? query.date : data.dates.includes(data.today) ? data.today : data.journey.startDate;
  const items = data.plans.filter((item) => item.planDate === date);
  const done = items.filter((item) => item.completed).length;

  return (
    <div className="stack">
      <section className="panel-dark panel">
        <p className="kicker">{tx(lang, "Daily plan", "Pelan harian")}</p>
        <h1 className="display m-0 mt-1 text-4xl font-medium">{formatLongDay(date, lang)}</h1>
        <p className="soft mt-2">
          {done}/{items.length} {tx(lang, "done. Screenshot this card for an elder's phone.", "selesai. Tangkap skrin kad ini untuk telefon orang tua.")}
        </p>
      </section>
      <div className="chip-row">
        {data.dates.map((item, index) => (
          <a key={item} className={`chip ${item === date ? "on" : "quiet"}`} href={`/plan?date=${item}`}>
            {tx(lang, `D${index + 1}`, `H${index + 1}`)}
          </a>
        ))}
      </div>
      <section className="panel">
        {items.map((item) => (
          <form key={item.id} action={togglePlan.bind(null, item.id, !item.completed)}>
            <button className={`check-row ${item.completed ? "done" : ""}`} type="submit">
              <span className="check-box">{item.completed ? "✓" : ""}</span>
              <span>
                <strong className="check-label block">{lang === "ms" ? item.titleMs : item.title}</strong>
                <span className="text-sm text-muted">{item.timeLabel}</span>
              </span>
            </button>
          </form>
        ))}
      </section>
      <PlanAdder lang={lang} date={date} />
    </div>
  );
}
