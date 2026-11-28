import Link from "next/link";
import { logout } from "@/lib/actions";
import { ProfileForm } from "@/components/editors";
import { requireCompanion } from "@/lib/companion";
import { tx, type Lang } from "@/lib/i18n";

export const metadata = { title: "Profile" };

export default async function ProfilePage() {
  const data = await requireCompanion();
  const lang = data.user.language as Lang;
  const rites = data.checklist.filter((item) => item.completed).length;
  const pages = data.quran.pagesRead;

  return (
    <div className="stack">
      <section className="panel-dark panel">
        <p className="kicker">{tx(lang, "Profile", "Profil")}</p>
        <h1 className="display m-0 mt-1 text-4xl font-medium">{data.user.name}</h1>
        <p className="soft mt-2">
          {data.user.groupType} · {data.user.groupSize} {tx(lang, "people", "orang")} · {data.user.luggageCount} {tx(lang, "bags", "beg")}
        </p>
        <div className="mt-4 grid grid-cols-3 gap-3">
          <div className="stat">
            <b>{rites}</b>
            <span className="soft text-sm">{tx(lang, "rites ticked", "manasik ditanda")}</span>
          </div>
          <div className="stat">
            <b>{pages}</b>
            <span className="soft text-sm">{tx(lang, "pages today", "muka hari ini")}</span>
          </div>
          <div className="stat">
            <b>{data.dayCount}</b>
            <span className="soft text-sm">{tx(lang, "days", "hari")}</span>
          </div>
        </div>
      </section>

      <ProfileForm
        lang={lang}
        name={data.user.name}
        groupType={data.user.groupType}
        groupSize={data.user.groupSize}
        walkingTolerance={data.user.walkingTolerance}
        luggageCount={data.user.luggageCount}
        largeText={data.user.largeText}
        makkahHotelId={data.journey.makkahHotelId ?? "pullman-zamzam"}
        madinahHotelId={data.journey.madinahHotelId ?? "anwar-movenpick"}
      />

      <section className="panel stack">
        <p className="kicker">{tx(lang, "If something goes wrong", "Jika sesuatu berlaku")}</p>
        <p className="m-0 leading-relaxed">
          {tx(
            lang,
            "Call 911, the unified Saudi emergency number, and tell the hotel desk. For consular help, the Embassy of Malaysia in Riyadh publishes +966 11 488 7100, and the Consulate General in Jeddah publishes +966 12 672 7740. Confirm the current number on Wisma Putra before you travel.",
            "Hubungi 911, nombor kecemasan bersepadu Saudi, dan beritahu kaunter hotel. Untuk bantuan konsular, Kedutaan Malaysia di Riyadh menerbitkan +966 11 488 7100, dan Konsulat Jeneral di Jeddah menerbitkan +966 12 672 7740. Sahkan nombor semasa di Wisma Putra sebelum berlepas.",
          )}
        </p>
        <a href="https://www.kln.gov.my/web/sau_riyadh/home" target="_blank" rel="noreferrer">
          kln.gov.my
        </a>
        <p className="muted m-0 text-sm">
          {tx(
            lang,
            "Add Rihlah to your home screen before the flight. Short surahs and duas stay on the phone if the basement of the mosque has no signal.",
            "Tambah Rihlah ke skrin utama sebelum penerbangan. Surah pendek dan doa kekal dalam telefon jika tingkat bawah masjid tiada isyarat.",
          )}
        </p>
      </section>

      <div className="flex flex-wrap gap-2">
        <Link className="btn btn-ghost" href="/onboarding">
          {tx(lang, "Start a new journey", "Mula perjalanan baharu")}
        </Link>
        <form action={logout}>
          <button className="btn btn-clay" type="submit">
            {tx(lang, "Leave this device", "Keluar dari peranti ini")}
          </button>
        </form>
      </div>
    </div>
  );
}
