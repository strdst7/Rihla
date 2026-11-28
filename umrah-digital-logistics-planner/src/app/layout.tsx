import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import "./globals.css";
import { SiteHeader } from "@/components/site-header";
import { BrandMark } from "@/components/ui";

export const metadata: Metadata = {
  title: "Rihla — Umrah Digital Companion & Logistics Planner",
  description:
    "Plan a smooth Umrah with the seven essential apps: ikhlas.com, Nusuk, HHR Train, Careem, Bolt, MakkahBus and MadinahBus. Pre-departure setup, day-by-day execution, a transport decision matrix and a daily spiritual routine.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-cream text-ink antialiased">
        <SiteHeader />
        {children}
        <footer className="mt-20 border-t border-ink/10 bg-ink text-cream/70">
          <div className="mx-auto grid max-w-7xl gap-8 px-5 py-12 sm:px-8 md:grid-cols-[1.4fr_1fr_1fr]">
            <div>
              <div className="flex items-center gap-2.5">
                <BrandMark className="h-8 w-8" />
                <p className="font-display text-lg text-cream">Rihla — Umrah companion</p>
              </div>
              <p className="mt-3 max-w-sm text-[13px] leading-relaxed">
                A logistics planner built around the official pilgrim stack. Prayer times and Qibla
                are calculated locally; permit, fare and timetable details are planning estimates —
                always confirm in the official apps before you travel.
              </p>
            </div>
            <div className="text-[13px]">
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-gold-soft/80">
                The planner
              </p>
              <ul className="mt-3 space-y-1.5">
                <li>
                  <Link href="/#new-trip" className="hover:text-cream">
                    Create a trip plan
                  </Link>
                </li>
                <li>
                  <Link href="/apps" className="hover:text-cream">
                    The 7-app reference
                  </Link>
                </li>
                <li>
                  <Link href="/#journeys" className="hover:text-cream">
                    Saved journeys
                  </Link>
                </li>
              </ul>
            </div>
            <div className="text-[13px]">
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-gold-soft/80">
                Official sources
              </p>
              <ul className="mt-3 space-y-1.5">
                <li>Nusuk · nusuk.sa</li>
                <li>Haramain High Speed Railway · hhr.sa</li>
                <li>MakkahBus · madinahbus · royal commission services</li>
              </ul>
            </div>
          </div>
          <div className="border-t border-cream/10 py-4 text-center text-[11px] text-cream/45">
            Built for pilgrims travelling with family, elders and children. Times shown in Riyadh
            time (UTC+3).
          </div>
        </footer>
      </body>
    </html>
  );
}
