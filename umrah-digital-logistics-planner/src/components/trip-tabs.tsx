"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { slug: "", label: "Overview", glyph: "◉" },
  { slug: "setup", label: "Setup", glyph: "☑" },
  { slug: "plan", label: "Day-by-day", glyph: "▤" },
  { slug: "rites", label: "Umrah guide", glyph: "☾" },
  { slug: "mobility", label: "Mobility", glyph: "⇄" },
  { slug: "routine", label: "Daily routine", glyph: "◷" },
];

export function TripTabs({ tripId }: { tripId: number }) {
  const pathname = usePathname();
  const base = `/trips/${tripId}`;

  return (
    <div className="sticky top-16 z-30 border-b border-ink/10 bg-cream/90 backdrop-blur">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <nav className="no-scrollbar -mb-px flex gap-1 overflow-x-auto py-2">
          {TABS.map((tab) => {
            const href = tab.slug ? `${base}/${tab.slug}` : base;
            const active = tab.slug ? pathname === href || pathname.startsWith(`${href}/`) : pathname === base;
            return (
              <Link
                key={tab.slug || "overview"}
                href={href}
                className={`flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12.5px] font-semibold transition ${
                  active
                    ? "bg-ink text-cream shadow-sm"
                    : "text-ink/60 hover:bg-ink/5 hover:text-ink"
                }`}
              >
                <span aria-hidden="true" className="text-[11px] opacity-70">
                  {tab.glyph}
                </span>
                {tab.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
