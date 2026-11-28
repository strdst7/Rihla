import Link from "next/link";
import { requireCompanion } from "@/lib/companion";
import { officialApps } from "@/lib/places";
import { tx, type Lang } from "@/lib/i18n";

export const metadata = { title: "More" };

const modules = [
  { href: "/raudhah", en: "Raudhah assistant", ms: "Pembantu Raudhah", note: "Nusuk countdown and the leave-by.", noteMs: "Kiraan masa Nusuk dan waktu keluar." },
  { href: "/transport", en: "Mobility hub", ms: "Hab pergerakan", note: "Walk, Bolt, Careem, bus, or train.", noteMs: "Jalan, Bolt, Careem, bas, atau tren." },
  { href: "/hhr", en: "Inter-city train", ms: "Tren antara bandar", note: "Haramain ticket pocket.", noteMs: "Poket tiket Haramain." },
  { href: "/plan", en: "Smart daily plan", ms: "Pelan harian", note: "The short list for today.", noteMs: "Senarai ringkas untuk hari ini." },
  { href: "/journey", en: "Full itinerary", ms: "Jadual penuh", note: "Every suggested day.", noteMs: "Setiap hari yang dicadangkan." },
  { href: "/profile", en: "Profile", ms: "Profil", note: "Text size, hotels, emergency.", noteMs: "Saiz tulisan, hotel, kecemasan." },
];

export default async function MorePage() {
  const data = await requireCompanion();
  const lang = data.user.language as Lang;
  return (
    <div className="stack">
      <section>
        <p className="kicker">{tx(lang, "The rest of the companion", "Selebihnya teman ini")}</p>
        <h1 className="display m-0 mt-1 text-4xl font-medium">{tx(lang, "Everything else, still one tap.", "Yang lain, masih satu ketikan.")}</h1>
      </section>
      <div className="more-grid">
        {modules.map((item) => (
          <Link key={item.href} href={item.href} className="panel no-underline">
            <strong className="block text-lg">{item[lang === "ms" ? "ms" : "en"]}</strong>
            <span className="muted mt-1 block text-sm">{lang === "ms" ? item.noteMs : item.note}</span>
          </Link>
        ))}
      </div>
      <section className="panel">
        <p className="kicker">{tx(lang, "Open the official app", "Buka aplikasi rasmi")}</p>
        <div className="mt-3 grid gap-3">
          {officialApps.map((app) => (
            <a key={app.key} href={app.href} target="_blank" rel="noreferrer" className="no-underline">
              <strong>{app.name}</strong>
              <span className="mt-1 block text-sm text-muted">{lang === "ms" ? app.blurbMs : app.blurb}</span>
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}
