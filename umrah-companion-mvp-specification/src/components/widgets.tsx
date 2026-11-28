"use client";

import { useEffect, useState } from "react";
import { askConcierge } from "@/lib/actions";
import { tx, type Lang } from "@/lib/i18n";

function remaining(at: string, lang: Lang): string {
  const diff = new Date(at).getTime() - Date.now();
  if (diff <= 0) return tx(lang, "Now", "Sekarang");
  const minutes = Math.max(1, Math.floor(diff / 60000));
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);
  if (days > 0) return tx(lang, `${days}d ${hours % 24}h`, `${days} hari ${hours % 24} jam`);
  if (hours > 0) return tx(lang, `${hours}h ${minutes % 60}m`, `${hours} jam ${minutes % 60} min`);
  return tx(lang, `${minutes}m`, `${minutes} min`);
}

export function Countdown({
  at,
  label,
  lang,
}: {
  at: string;
  label: string;
  lang: Lang;
}) {
  const [text, setText] = useState(() => remaining(at, lang));

  useEffect(() => {
    const tick = () => setText(remaining(at, lang));
    tick();
    const id = window.setInterval(tick, 30000);
    return () => window.clearInterval(id);
  }, [at, lang]);

  return (
    <p className="m-0 text-sm">
      <span className="muted">{label}</span> <strong suppressHydrationWarning>{text}</strong>
    </p>
  );
}

const prompts = {
  en: [
    "When should I leave for my Raudhah slot?",
    "Which bus should I take to Quba Mosque?",
    "How do I get from my hotel to Jabal Thawr?",
  ],
  ms: [
    "Bila saya patut keluar untuk slot Raudhah?",
    "Bas mana ke Masjid Quba?",
    "Bagaimana dari hotel ke Jabal Thawr?",
  ],
};

export function Concierge({ lang }: { lang: Lang }) {
  const [question, setQuestion] = useState("");
  const [pending, setPending] = useState(false);
  const [answer, setAnswer] = useState<Awaited<ReturnType<typeof askConcierge>> | null>(null);

  async function ask(value: string) {
    const trimmed = value.trim();
    if (!trimmed) return;
    setQuestion(trimmed);
    setPending(true);
    const result = await askConcierge(trimmed);
    setAnswer(result);
    setPending(false);
  }

  const spoken = answer && "answer" in answer ? answer.answer : null;

  return (
    <section className="panel stack">
      <div>
        <p className="kicker">{tx(lang, "Ask Rihlah", "Tanya Rihlah")}</p>
        <h2 className="display m-0 mt-1 text-3xl font-medium">
          {tx(lang, "A quiet answer from your plan.", "Jawapan yang tenang dari pelan anda.")}
        </h2>
        <p className="muted mt-2 text-sm">
          {tx(
            lang,
            "Not a mufti, and not a live fare. It reads your permit, ticket, and hotel, then points you to the official app.",
            "Bukan mufti, dan bukan tambang semasa. Ia baca permit, tiket, dan hotel anda, kemudian tunjuk aplikasi rasmi.",
          )}
        </p>
      </div>
      <div className="chip-row">
        {prompts[lang].map((prompt) => (
          <button key={prompt} className="chip quiet" type="button" onClick={() => ask(prompt)}>
            {prompt}
          </button>
        ))}
      </div>
      <form
        className="grid-2"
        onSubmit={(event) => {
          event.preventDefault();
          void ask(question);
        }}
      >
        <label className="field" style={{ gridColumn: "1 / -1" }}>
          <span>{tx(lang, "Your question", "Soalan anda")}</span>
          <input value={question} onChange={(event) => setQuestion(event.target.value)} placeholder={prompts[lang][0]} />
        </label>
        <button className="btn btn-primary" type="submit" disabled={pending}>
          {pending ? tx(lang, "Looking…", "Mencari…") : tx(lang, "Ask", "Tanya")}
        </button>
      </form>
      {spoken ? (
        <div className="stack">
          <h3 className="m-0 text-xl">{spoken.title}</h3>
          <p className="m-0 leading-relaxed">{spoken.body}</p>
          <ol className="m-0 grid gap-1 pl-5">
            {spoken.steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
          <div className="chip-row">
            {spoken.links.map((item) => (
              <a key={item.href + item.label} className="app-chip" href={item.href}>
                {item.label}
              </a>
            ))}
          </div>
        </div>
      ) : null}
    </section>
  );
}
