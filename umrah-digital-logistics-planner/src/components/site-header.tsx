"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BrandMark } from "@/components/ui";

const LINKS = [
  { href: "/", label: "Plan console" },
  { href: "/apps", label: "The 7 apps" },
];

export function SiteHeader() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 border-b border-ink/10 bg-cream/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-5 sm:px-8">
        <Link href="/" className="flex items-center gap-2.5">
          <BrandMark className="h-9 w-9" />
          <span className="leading-tight">
            <span className="block font-display text-[1.05rem] font-semibold tracking-tight text-ink">
              Rihla
            </span>
            <span className="block text-[9.5px] font-bold uppercase tracking-[0.22em] text-fern/70">
              Umrah companion
            </span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 sm:flex">
          {LINKS.map((link) => {
            const active = link.href === "/" ? pathname === "/" : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`rounded-full px-3.5 py-1.5 text-[13px] font-semibold transition ${
                  active ? "bg-ink text-cream" : "text-ink/70 hover:bg-ink/5 hover:text-ink"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <Link href="/#new-trip" className="btn-primary text-[12.5px]">
          <span aria-hidden="true">＋</span> New trip plan
        </Link>
      </div>
    </header>
  );
}
