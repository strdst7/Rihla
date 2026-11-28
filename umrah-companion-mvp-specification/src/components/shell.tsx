"use client";

import { BookOpen, House, Menu, MoonStar, Route } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { setLanguage, setLargeText } from "@/lib/actions";
import { nav, tx, type Lang } from "@/lib/i18n";

const links = [
  { href: "/dashboard", key: "home", icon: House },
  { href: "/journey", key: "journey", icon: Route },
  { href: "/guide", key: "guide", icon: BookOpen },
  { href: "/prayer", key: "prayer", icon: MoonStar },
  { href: "/more", key: "more", icon: Menu },
] as const;

function Mark() {
  return (
    <svg viewBox="0 0 48 48" className="brand-mark" aria-hidden="true">
      <path
        d="M24 8c-6 7-9 12-9 18 0 6 4 10 9 10s9-4 9-10c0-6-3-11-9-18z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <path d="M24 22.5l1.3 2.7 3 .4-2.2 2.1.5 3-2.6-1.4-2.6 1.4.5-3-2.2-2.1 3-.4z" fill="currentColor" />
    </svg>
  );
}

export function Shell({
  lang,
  large,
  name,
  city,
  demo,
  children,
}: {
  lang: Lang;
  large: boolean;
  name: string;
  city: string;
  demo: boolean;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const active = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <div className="app-frame" data-large={large ? "true" : "false"} lang={lang}>
      <aside className="side-nav">
        <Link href="/dashboard" className="mb-4 flex items-center gap-3 no-underline">
          <Mark />
          <span>
            <strong className="display block text-2xl font-medium">Rihlah</strong>
            <span className="arabic text-lg text-[#e7c98a]">رِحْلَة</span>
          </span>
        </Link>
        <p className="mb-4 px-2 text-sm text-[#f6f1e7]/70">
          {name}
          <span className="mt-1 block text-[#e7c98a]">{city}</span>
        </p>
        {links.map((item) => {
          const Icon = item.icon;
          return (
            <Link key={item.href} href={item.href} className={`side-link ${active(item.href) ? "active" : ""}`}>
              <Icon size={18} />
              {nav[item.key][lang]}
            </Link>
          );
        })}
        <div className="mt-auto grid gap-2 px-2 pt-8 text-sm text-[#f6f1e7]/70">
          <p>{tx(lang, "A companion, not a replacement for Nusuk or HHR.", "Teman, bukan pengganti Nusuk atau HHR.")}</p>
          {demo ? <p>{tx(lang, "Sample journey", "Perjalanan contoh")}</p> : null}
        </div>
      </aside>
      <div className="app-main">
        <header className="topbar">
          <Link href="/dashboard" className="flex items-center gap-2 no-underline lg:hidden">
            <Mark />
            <span className="display text-2xl">Rihlah</span>
          </Link>
          <p className="m-0 hidden text-sm text-muted lg:block">
            {tx(lang, "Today in", "Hari ini di")} <strong>{city}</strong>
          </p>
          <div className="ml-auto flex items-center gap-2">
            <button
              className="btn btn-ghost btn-sm"
              type="button"
              onClick={() => setLargeText(!large)}
              aria-pressed={large}
            >
              Aa
            </button>
            <button
              className="btn btn-ghost btn-sm"
              type="button"
              onClick={() => setLanguage(lang === "en" ? "ms" : "en")}
            >
              {lang === "en" ? "BM" : "EN"}
            </button>
          </div>
        </header>
        <div className="app-content">{children}</div>
      </div>
      <nav className="tabbar" aria-label={tx(lang, "Primary", "Utama")}>
        {links.map((item) => {
          const Icon = item.icon;
          return (
            <Link key={item.href} href={item.href} className={`tab-link ${active(item.href) ? "active" : ""}`}>
              <Icon size={18} />
              {nav[item.key][lang]}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
