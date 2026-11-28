import type { Metadata, Viewport } from "next";
import { Amiri, Fraunces, Outfit } from "next/font/google";
import type { ReactNode } from "react";
import "./globals.css";

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
  display: "swap",
});

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
});

const amiri = Amiri({
  subsets: ["arabic", "latin"],
  weight: ["400", "700"],
  variable: "--font-amiri",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Rihlah — Umrah Companion",
    template: "%s · Rihlah",
  },
  description:
    "A calm command centre for Malaysian Umrah pilgrims. Worship guidance, Rawdah reminders, prayer times, and transport in one companion — without replacing Nusuk, HHR, or your ride apps.",
  applicationName: "Rihlah",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    title: "Rihlah",
    statusBarStyle: "black-translucent",
  },
  icons: {
    icon: "/icon-512.png",
    apple: "/icon-512.png",
  },
};

export const viewport: Viewport = {
  themeColor: "#0e4c3a",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${outfit.variable} ${fraunces.variable} ${amiri.variable}`}>
      <body>{children}</body>
    </html>
  );
}
