"use client";
import { useEffect, useRef, type ReactNode } from "react";
import { ArrowUpRight, Check, X, type LucideIcon } from "lucide-react";
import { useCompanion } from "./context";
export function Kaaba({
  size = 24,
  className = "",
}: {
  size?: number;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M4 11.5 20 5l16 6.5v19L20 37 4 30.5z"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      <path
        d="m4 11.5 16 6.2 16-6.2M20 17.7V37M4 16l16 6.2L36 16M4 19l16 6.2L36 19"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path d="m26 25 5-2v9l-5 2z" fill="currentColor" />
      <path
        d="m8 23 1.5.6m2 1 1.5.6m2 1 1.5.6m6-1.4 1.4-.5"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}
export function Mosque({
  size = 24,
  className = "",
}: {
  size?: number;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinejoin="round"
      strokeLinecap="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M3 27h26M5 27V11h3v16M4.5 11l2-5 2 5M24 27V11h3v16m-3.5-16 2-5 2 5M10 18c0-4 5-5 6-9 1 4 6 5 6 9zM11 18v9m10-9v9m-7 0v-4c0-2 2-3 2-3s2 1 2 3v4M16 9V6" />
    </svg>
  );
}
export function Brand() {
  return (
    <div className="brand">
      <div className="brand-mark">
        <Kaaba size={43} />
        <i>✦</i>
      </div>
      <div className="brand-words">
        <strong>Umrah</strong>
        <span>COMPANION</span>
      </div>
    </div>
  );
}
export function IconTile({
  icon: Icon,
  tone = "gold",
  size = 18,
}: {
  icon: LucideIcon | typeof Mosque | typeof Kaaba;
  tone?: string;
  size?: number;
}) {
  return (
    <span className={`icon-tile ${tone}`}>
      <Icon size={size} />
    </span>
  );
}
export function PageHeading({
  title,
  subtitle,
  children,
  eyebrow,
}: {
  title: string;
  subtitle: string;
  children?: ReactNode;
  eyebrow?: string;
}) {
  return (
    <div className="page-heading">
      <div>
        {eyebrow && <div className="eyebrow">{eyebrow}</div>}
        <h1>{title}</h1>
        <p>{subtitle}</p>
      </div>
      {children}
    </div>
  );
}
export function LinkButton({
  href,
  children,
  variant = "secondary",
  className = "",
}: {
  href: string;
  children: ReactNode;
  variant?: string;
  className?: string;
}) {
  return (
    <a
      className={`btn ${variant} ${className}`}
      href={href}
      target="_blank"
      rel="noopener noreferrer"
    >
      {children}
      <ArrowUpRight size={15} />
    </a>
  );
}
export function CheckRow({
  checked,
  title,
  detail,
  onClick,
}: {
  checked: boolean;
  title: string;
  detail?: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      className={`check-row ${checked ? "checked" : ""}`}
      onClick={onClick}
    >
      <span className="checkbox">{checked && <Check size={14} />}</span>
      <span>
        <strong>{title}</strong>
        {detail && <small>{detail}</small>}
      </span>
    </button>
  );
}
export function Dialog({
  title,
  desc,
  children,
}: {
  title: string;
  desc?: string;
  children: ReactNode;
}) {
  const { open } = useCompanion();
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = ref.current;
    el?.showModal();
    const old = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      el?.close();
      document.body.style.overflow = old;
    };
  }, []);
  return (
    <dialog
      ref={ref}
      className="dialog"
      aria-labelledby="dialog-title"
      onCancel={(e) => {
        e.preventDefault();
        open(null);
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          const r = e.currentTarget.getBoundingClientRect();
          if (
            e.clientX < r.left ||
            e.clientX > r.right ||
            e.clientY < r.top ||
            e.clientY > r.bottom
          )
            open(null);
        }
      }}
    >
      <div className="dialog-heading">
        <div className="eyebrow">UMRAH COMPANION</div>
        <button
          className="icon-button"
          onClick={() => open(null)}
          aria-label="Close dialog"
        >
          <X size={19} />
        </button>
      </div>
      <h2 id="dialog-title">{title}</h2>
      {desc && <p className="dialog-desc">{desc}</p>}
      {children}
    </dialog>
  );
}
export function ProgressBar({
  value,
  tone = "gold",
}: {
  value: number;
  tone?: string;
}) {
  return (
    <div
      className={`progress-bar ${tone}`}
      role="progressbar"
      aria-valuenow={Math.round(Math.min(100, value))}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label="Completion"
    >
      <i style={{ width: `${Math.min(100, Math.max(0, value))}%` }} />
    </div>
  );
}
export function downloadCalendar(
  title: string,
  date: string,
  time: string,
  place: string,
  before: number,
) {
  const start = new Date(`${date}T${time}:00+03:00`);
  const stamp = (d: Date) =>
    d
      .toISOString()
      .replace(/[-:]/g, "")
      .replace(/\.\d{3}/, "");
  const esc = (v: string) =>
    v
      .replace(/\\/g, "\\\\")
      .replace(/\n/g, "\\n")
      .replace(/[,;]/g, (c) => "\\" + c);
  const content = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Umrah Companion//Journey//EN",
    "BEGIN:VEVENT",
    `UID:${crypto.randomUUID()}@umrah-companion`,
    `DTSTAMP:${stamp(new Date())}`,
    `DTSTART:${stamp(start)}`,
    `DTEND:${stamp(new Date(+start + 1800000))}`,
    `SUMMARY:${esc(title)}`,
    `LOCATION:${esc(place)}`,
    "BEGIN:VALARM",
    `TRIGGER:-PT${before}M`,
    "ACTION:DISPLAY",
    `DESCRIPTION:${esc(title)}`,
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
  const url = URL.createObjectURL(
    new Blob([content], { type: "text/calendar;charset=utf-8" }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = "umrah-journey-reminder.ics";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
