"use client";

import { useMemo, useState } from "react";
import { setTracker, toggleChecklist } from "@/lib/actions";
import { duas, stages, type Stage } from "@/lib/content";
import { tx, type Lang } from "@/lib/i18n";

type Item = {
  id: string;
  stage: string;
  itemKey: string;
  label: string;
  labelMs: string;
  hint: string;
  hintMs: string;
  completed: boolean;
};

export function GuideBoard({ items, lang }: { items: Item[]; lang: Lang }) {
  const [stage, setStage] = useState<Stage>("ihram");
  const [rows, setRows] = useState(items);
  const visible = rows.filter((item) => item.stage === stage);
  const done = rows.filter((item) => item.completed).length;
  const ratio = Math.round((done / Math.max(1, rows.length)) * 100);
  const trackerPrefix = stage === "tawaf" ? "tawaf-" : stage === "sai" ? "sai-" : null;
  const rounds = trackerPrefix ? visible.filter((item) => item.itemKey.startsWith(trackerPrefix)) : [];
  const roundCount = rounds.filter((item) => item.completed).length;

  const dua = useMemo(() => {
    if (stage === "ihram") return duas.filter((item) => item.id === "niat" || item.id === "talbiyah");
    if (stage === "tawaf") return duas.filter((item) => item.id === "tawaf");
    if (stage === "sai") return duas.filter((item) => item.id === "safa");
    return [];
  }, [stage]);

  async function toggle(item: Item) {
    const completed = !item.completed;
    setRows((current) => current.map((row) => (row.id === item.id ? { ...row, completed } : row)));
    await toggleChecklist(item.id, completed);
  }

  async function setRounds(count: number) {
    if (!trackerPrefix) return;
    setRows((current) =>
      current.map((row) => {
        if (!row.itemKey.startsWith(trackerPrefix)) return row;
        const n = Number(row.itemKey.split("-")[1]);
        return { ...row, completed: n <= count };
      }),
    );
    await setTracker(stage === "sai" ? "sai" : "tawaf", count);
  }

  return (
    <div className="stack">
      <section className="panel-dark panel">
        <p className="kicker">{tx(lang, "Manasik", "Manasik")}</p>
        <div className="mt-2 flex items-end justify-between gap-4">
          <div>
            <h1 className="display m-0 text-4xl font-medium">{tx(lang, "Umrah, one round at a time.", "Umrah, satu pusingan demi satu.")}</h1>
            <p className="soft mt-2 max-w-xl">
              {tx(
                lang,
                "A classroom reminder, not a fatwa. If your ustaz or ikhlas teacher taught a detail differently, follow them.",
                "Peringatan kelas, bukan fatwa. Jika ustaz atau guru ikhlas anda mengajar butiran yang berbeza, ikut mereka.",
              )}
            </p>
          </div>
          <div className="stat text-right">
            <b>{ratio}%</b>
            <span className="soft text-sm">{tx(lang, "of the list", "senarai")}</span>
          </div>
        </div>
      </section>

      <div className="chip-row" role="tablist">
        {stages.map((item) => (
          <button
            key={item.id}
            className={`chip ${stage === item.id ? "on" : "quiet"}`}
            type="button"
            onClick={() => setStage(item.id)}
            aria-pressed={stage === item.id}
          >
            <span className="arabic">{item.arabic}</span>
            {item[lang]}
          </button>
        ))}
      </div>

      {rounds.length > 0 ? (
        <section className="panel stack">
          <div className="flex items-end justify-between">
            <div>
              <p className="kicker">{stage === "tawaf" ? "Tawaf" : "Sa'i"}</p>
              <h2 className="display m-0 text-3xl font-medium">
                {roundCount} / 7
              </h2>
            </div>
            <button className="btn btn-ghost btn-sm" type="button" onClick={() => setRounds(0)}>
              {tx(lang, "Reset", "Set semula")}
            </button>
          </div>
          <div className="round-grid" aria-label={tx(lang, "Rounds", "Pusingan")}>
            {rounds.map((item, index) => (
              <button
                key={item.id}
                className={`round-btn ${item.completed ? "done" : ""} ${index === roundCount ? "now" : ""}`}
                type="button"
                onClick={() => setRounds(item.completed && index + 1 === roundCount ? index : index + 1)}
              >
                {index + 1}
              </button>
            ))}
          </div>
          <p className="muted m-0 text-sm">
            {tx(
              lang,
              "Tap the round you just finished. Undo by tapping the last completed number.",
              "Ketik pusingan yang baru selesai. Buat asal dengan mengetik nombor terakhir yang selesai.",
            )}
          </p>
          <div className="flex gap-2">
            <button className="btn btn-primary" type="button" onClick={() => setRounds(Math.min(7, roundCount + 1))} disabled={roundCount >= 7}>
              {tx(lang, "I finished this round", "Saya habis pusingan ini")}
            </button>
          </div>
        </section>
      ) : null}

      <section className="panel">
        {visible
          .filter((item) => !trackerPrefix || !item.itemKey.startsWith(trackerPrefix))
          .map((item) => (
            <button key={item.id} className={`check-row ${item.completed ? "done" : ""}`} type="button" onClick={() => toggle(item)}>
              <span className="check-box" aria-hidden="true">
                {item.completed ? "✓" : ""}
              </span>
              <span>
                <strong className="check-label block">{lang === "ms" ? item.labelMs : item.label}</strong>
                <span className="muted mt-1 block text-sm">{lang === "ms" ? item.hintMs : item.hint}</span>
              </span>
            </button>
          ))}
      </section>

      {dua.map((item) => (
        <article key={item.id} className="panel stack">
          <p className="kicker">{lang === "ms" ? item.whenMs : item.when}</p>
          <h3 className="m-0">{lang === "ms" ? item.titleMs : item.title}</h3>
          <p className="arabic m-0 text-right text-2xl leading-loose">{item.arabic}</p>
          <p className="m-0 leading-relaxed">{lang === "ms" ? item.glossMs : item.gloss}</p>
        </article>
      ))}

      <p className="muted text-sm">
        {tx(
          lang,
          "For a class, a recorded dua, or your package details, open ikhlas. Rihlah keeps the sequence so you are not hunting for it in the mataf.",
          "Untuk kelas, rakaman doa, atau butiran pakej, buka ikhlas. Rihlah menyimpan urutan supaya anda tidak mencarinya di mataf.",
        )}{" "}
        <a href="https://www.ikhlas.com/" target="_blank" rel="noreferrer">
          ikhlas.com
        </a>
      </p>
    </div>
  );
}
