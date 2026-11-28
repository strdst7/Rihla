"use client";
import { useState } from "react";
import {
  ArrowRight,
  BookOpen,
  Check,
  ChevronDown,
  Footprints,
  Minus,
  RotateCcw,
  Scissors,
} from "lucide-react";
import { useCompanion } from "./context";
import {
  CheckRow,
  IconTile,
  Kaaba,
  LinkButton,
  PageHeading,
  ProgressBar,
} from "./ui";
const prep = [
  ["Understand the steps", "Review the four stages of your Umrah."],
  [
    "Prepare your essentials",
    "Pack suitable clothing, comfortable footwear, and your documents.",
  ],
  [
    "Prepare for Ihram",
    "Perform ghusl if possible and put on your Ihram clothing.",
  ],
  [
    "Make your intention",
    "Enter Ihram at or before your miqat with niyyah and talbiyah.",
  ],
];
export default function Guide() {
  const { state, update, toast } = useCompanion();
  const g = state.guide;
  const stages = [
    g.preparation.every(Boolean),
    g.tawaf === 7,
    g.sai === 7,
    g.tahallul,
  ];
  const [active, setActive] = useState(
    Math.max(
      0,
      stages.findIndex((v) => !v),
    ),
  );
  const percent = Math.round(
    (g.preparation.filter(Boolean).length / 4 +
      g.tawaf / 7 +
      g.sai / 7 +
      Number(g.tahallul)) *
      25,
  );
  const meta = [
    {
      title: "Before Ihram",
      desc: "Prepare your body and your intention",
      icon: Kaaba,
      tone: "gold",
    },
    {
      title: "Tawaf",
      desc: "Seven circuits around the Kaaba",
      icon: RotateCcw,
      tone: "sage",
    },
    {
      title: "Sa’i",
      desc: "Seven passages between Safa and Marwah",
      icon: Footprints,
      tone: "blue",
    },
    {
      title: "Tahallul",
      desc: "Complete your Umrah and leave Ihram",
      icon: Scissors,
      tone: "lilac",
    },
  ];
  return (
    <>
      <PageHeading
        eyebrow="WORSHIP COMPANION"
        title="Umrah checklist"
        subtitle="One step at a time, with intention and peace of mind."
      />
      <div className="guide-summary">
        <IconTile icon={Kaaba} tone="gold" size={31} />
        <div>
          <span className="eyebrow">YOUR RITUAL PROGRESS</span>
          <h2>
            {stages.every(Boolean)
              ? "Umrah complete. Taqabbal Allah."
              : `${stages.filter(Boolean).length} of 4 stages complete`}
          </h2>
        </div>
        <div className="summary-progress">
          <strong>{percent}%</strong>
          <ProgressBar value={percent} />
        </div>
      </div>
      <div className="module-columns">
        <div className="stage-list">
          {meta.map((m, i) => (
            <section
              className={`panel stage ${active === i ? "expanded" : ""}`}
              key={m.title}
            >
              <button
                className="stage-header"
                onClick={() => setActive(active === i ? -1 : i)}
                aria-expanded={active === i}
              >
                <IconTile icon={m.icon} tone={m.tone} size={22} />
                <span>
                  <small>STAGE 0{i + 1}</small>
                  <strong>{m.title}</strong>
                </span>
                {stages[i] ? (
                  <span className="badge sage">
                    <Check size={12} />
                    Complete
                  </span>
                ) : (
                  <span className="stage-count">
                    {i === 0
                      ? `${g.preparation.filter(Boolean).length}/4`
                      : i === 1
                        ? `${g.tawaf}/7`
                        : i === 2
                          ? `${g.sai}/7`
                          : "1 step"}
                  </span>
                )}
                <ChevronDown
                  size={16}
                  className={active === i ? "flipped" : ""}
                />
              </button>
              {active === i && (
                <div className="stage-body">
                  <p className="muted">{m.desc}.</p>
                  {i === 0 ? (
                    <div className="checklist">
                      {prep.map(([title, detail], j) => (
                        <CheckRow
                          key={title}
                          title={title}
                          detail={detail}
                          checked={g.preparation[j]}
                          onClick={() =>
                            update((s) => ({
                              ...s,
                              guide: {
                                ...s.guide,
                                preparation: s.guide.preparation.map((v, k) =>
                                  j === k ? !v : v,
                                ),
                              },
                            }))
                          }
                        />
                      ))}
                    </div>
                  ) : i === 3 ? (
                    <>
                      <p>
                        After completing Sa’i, cut or shorten your hair as
                        appropriate. Ask your group guide if you are unsure.
                      </p>
                      <CheckRow
                        title="Hair cut or trimmed"
                        detail="Mark your final stage as complete."
                        checked={g.tahallul}
                        onClick={() =>
                          update((s) => ({
                            ...s,
                            guide: { ...s.guide, tahallul: !s.guide.tahallul },
                          }))
                        }
                      />
                    </>
                  ) : (
                    <div className="round-tracker">
                      <p>
                        {i === 1
                          ? "Begin at the Black Stone line and keep the Kaaba on your left. Each complete circuit is one round."
                          : "Begin at Safa. Each one-way passage counts as one, ending the seventh at Marwah."}
                      </p>
                      <div className="rounds">
                        {Array.from({ length: 7 }, (_, j) => (
                          <span
                            key={j}
                            className={
                              j < (i === 1 ? g.tawaf : g.sai) ? "done" : ""
                            }
                          >
                            {j < (i === 1 ? g.tawaf : g.sai) ? (
                              <Check size={17} />
                            ) : (
                              j + 1
                            )}
                          </span>
                        ))}
                      </div>
                      <h3>
                        {(i === 1 ? g.tawaf : g.sai) === 7
                          ? "All seven completed"
                          : i === 1
                            ? `Next: round ${g.tawaf + 1}`
                            : `Next: ${g.sai % 2 === 0 ? "Safa → Marwah" : "Marwah → Safa"}`}
                      </h3>
                      <div className="button-row">
                        <button
                          className="btn primary"
                          disabled={(i === 1 ? g.tawaf : g.sai) === 7}
                          onClick={() => {
                            const key = i === 1 ? "tawaf" : "sai";
                            update((s) => ({
                              ...s,
                              guide: {
                                ...s.guide,
                                [key]: Math.min(7, s.guide[key] + 1),
                              },
                            }));
                            toast(
                              i === 1
                                ? "Tawaf round recorded"
                                : "Sa’i passage recorded",
                            );
                          }}
                        >
                          <Check size={15} />
                          Complete {i === 1 ? "round" : "passage"}
                        </button>
                        <button
                          className="btn secondary"
                          disabled={(i === 1 ? g.tawaf : g.sai) === 0}
                          onClick={() => {
                            const key = i === 1 ? "tawaf" : "sai";
                            update((s) => ({
                              ...s,
                              guide: {
                                ...s.guide,
                                [key]: Math.max(0, s.guide[key] - 1),
                              },
                            }));
                          }}
                        >
                          <Minus size={14} />
                          Undo one
                        </button>
                      </div>
                    </div>
                  )}
                  {stages[i] && i < 3 && (
                    <button
                      className="text-button stage-next"
                      onClick={() => setActive(i + 1)}
                    >
                      Continue to {meta[i + 1].title}
                      <ArrowRight size={15} />
                    </button>
                  )}
                </div>
              )}
            </section>
          ))}
        </div>
        <aside>
          <section className="panel padded guidance-card">
            <IconTile icon={BookOpen} tone="gold" size={23} />
            <div className="eyebrow">A GENTLE REMINDER</div>
            <h2>Focus on your worship</h2>
            <p>
              Your progress is saved after each step. Take your time, and return
              whenever you’re ready.
            </p>
            <div className="hairline" />
            <p className="small">
              This checklist is a practical companion. Follow your mutawwif or a
              trusted scholar for personal religious guidance.
            </p>
            <LinkButton href="https://ikhlas.com" variant="text">
              Explore IKHLAS
            </LinkButton>
          </section>
        </aside>
      </div>
    </>
  );
}
