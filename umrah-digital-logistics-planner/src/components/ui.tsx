import Link from "next/link";
import type { ReactNode } from "react";
import { APP_BY_KEY, type AppKey } from "@/lib/apps";

export function BrandMark({ className = "h-9 w-9" }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="brand-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#e7d5a2" />
          <stop offset="100%" stopColor="#c8a44d" />
        </linearGradient>
      </defs>
      <circle cx="24" cy="24" r="22.5" fill="none" stroke="url(#brand-gold)" strokeOpacity="0.45" />
      <path
        d="M24 5.5 30.4 17.6 42.5 24 30.4 30.4 24 42.5 17.6 30.4 5.5 24 17.6 17.6Z"
        fill="none"
        stroke="url(#brand-gold)"
        strokeWidth="1.4"
      />
      <path
        d="M24 15c4 0 7 3.1 7 7v11h-3.4V22a3.6 3.6 0 0 0-7.2 0v11H17V22c0-3.9 3-7 7-7Z"
        fill="url(#brand-gold)"
      />
    </svg>
  );
}

export function AppChip({ appKey, subtle = false }: { appKey: AppKey; subtle?: boolean }) {
  const app = APP_BY_KEY[appKey];
  if (!app) return null;
  return (
    <span
      className={`chip ring-1 ring-inset ${
        subtle ? "bg-ink/5 text-ink/75 ring-ink/10" : app.chip
      }`}
      title={app.tagline}
    >
      <span aria-hidden="true" className="text-[10px]">
        {app.glyph}
      </span>
      {app.name}
    </span>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  lead,
  right,
}: {
  eyebrow?: string;
  title: string;
  lead?: string;
  right?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div className="max-w-2xl">
        {eyebrow ? <p className="eyebrow">{eyebrow}</p> : null}
        <h2 className="mt-1.5 text-2xl text-ink sm:text-[1.75rem]">{title}</h2>
        {lead ? <p className="mt-2 text-sm leading-relaxed text-ink/65">{lead}</p> : null}
      </div>
      {right}
    </div>
  );
}

export function ProgressBar({
  value,
  total,
  tone = "forest",
}: {
  value: number;
  total: number;
  tone?: "forest" | "gold";
}) {
  const pct = total > 0 ? Math.round((value / total) * 100) : 0;
  return (
    <div className="h-1.5 w-full overflow-hidden rounded-full bg-ink/10">
      <div
        className={`h-full rounded-full transition-all ${tone === "gold" ? "bg-gold" : "bg-fern"}`}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

export function Stat({
  label,
  value,
  hint,
  dark = false,
}: {
  label: string;
  value: ReactNode;
  hint?: string;
  dark?: boolean;
}) {
  return (
    <div>
      <p className={`text-[10px] font-bold uppercase tracking-[0.16em] ${dark ? "text-gold-soft/80" : "text-ink/45"}`}>
        {label}
      </p>
      <p className={`mt-1 text-lg font-semibold ${dark ? "text-cream" : "text-ink"}`}>{value}</p>
      {hint ? <p className={`mt-0.5 text-[11px] ${dark ? "text-cream/55" : "text-ink/50"}`}>{hint}</p> : null}
    </div>
  );
}

const CALLOUT_TONES = {
  gold: "border-gold/40 bg-gold/10 text-ink",
  fern: "border-fern/25 bg-mist text-ink",
  clay: "border-clay/30 bg-clay/10 text-ink",
} as const;

export function Callout({
  title,
  children,
  tone = "gold",
}: {
  title: string;
  children: ReactNode;
  tone?: keyof typeof CALLOUT_TONES;
}) {
  return (
    <div className={`rounded-xl border px-4 py-3 text-[13px] leading-relaxed ${CALLOUT_TONES[tone]}`}>
      <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-ink/60">{title}</p>
      <div className="mt-1 text-ink/75">{children}</div>
    </div>
  );
}

export function AppLink({ appKey }: { appKey: AppKey }) {
  const app = APP_BY_KEY[appKey];
  return (
    <a
      href={app.url}
      target="_blank"
      rel="noreferrer noopener"
      className="inline-flex items-center gap-1 text-[11px] font-semibold text-fern underline decoration-fern/30 underline-offset-2 hover:decoration-fern"
    >
      Open {app.name} <span aria-hidden="true">↗</span>
    </a>
  );
}

export function EmptyState({
  title,
  body,
  cta,
  href,
}: {
  title: string;
  body: string;
  cta?: string;
  href?: string;
}) {
  return (
    <div className="card flex flex-col items-center gap-2 px-6 py-10 text-center">
      <p className="display text-lg text-ink">{title}</p>
      <p className="max-w-sm text-sm text-ink/60">{body}</p>
      {cta && href ? (
        <Link href={href} className="btn-primary mt-2">
          {cta}
        </Link>
      ) : null}
    </div>
  );
}
