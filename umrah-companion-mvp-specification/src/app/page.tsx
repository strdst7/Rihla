import { createDemo } from "@/lib/actions";
import { getUser } from "@/lib/session";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

const apps = ["ikhlas", "Nusuk", "HHR Train", "Careem", "Bolt", "Makkah Bus", "Madinah Bus"];

export default async function HomePage() {
  const user = await getUser();
  if (user) redirect("/dashboard");

  return (
    <main>
      <header className="landing-wrap flex items-center justify-between py-5">
        <a href="#top" className="flex items-center gap-2 no-underline">
          <span className="brand-mark" aria-hidden="true">
            <svg viewBox="0 0 48 48" width="22" height="22">
              <path d="M24 8c-6 7-9 12-9 18 0 6 4 10 9 10s9-4 9-10c0-6-3-11-9-18z" fill="none" stroke="currentColor" strokeWidth="1.7" />
            </svg>
          </span>
          <span className="display text-2xl">Rihlah</span>
        </a>
        <a className="btn btn-primary btn-sm" href="/onboarding">
          Begin
        </a>
      </header>

      <section className="landing-wrap grid items-center gap-8 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <p className="kicker">For Malaysian pilgrims</p>
          <h1 className="display mt-2 text-5xl leading-none font-medium md:text-7xl">
            One calm companion for the whole Umrah.
          </h1>
          <p className="arabic mt-4 text-3xl text-emerald">رِحْلَةٌ مُبَارَكَة</p>
          <p className="mt-4 max-w-xl text-lg leading-relaxed text-muted">
            Stop juggling seven apps in the heat. Rihlah holds the worship sequence, the Rawdah reminder, the prayer times, and the way to the next door — then hands you back to Nusuk, HHR, Careem, or Bolt for the official step.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <a className="btn btn-primary" href="/onboarding">
              Begin my journey
            </a>
            <form action={createDemo}>
              <button className="btn btn-gold" type="submit">
                Preview Aisyah&apos;s family trip
              </button>
            </form>
          </div>
          <p className="mt-3 text-sm text-muted">No password to forget in the hotel lobby. The plan stays on this phone.</p>
        </div>
        <div className="hero-arch min-h-[28rem]">
          <img src="/images/haram.jpg" alt="Aerial view of Masjid al-Haram and the Kaaba at warm light" />
          <div className="veil" />
          <div className="hero-copy flex h-full min-h-[28rem] flex-col justify-end">
            <p className="kicker">Example day</p>
            <p className="display mt-2 text-4xl">Today · Madinah</p>
            <div className="mt-4 grid grid-cols-3 gap-2 text-sm">
              <div>
                <span className="block text-[#e7c98a]">Fajr</span>5:08
              </div>
              <div>
                <span className="block text-[#e7c98a]">Dhuhr</span>12:12
              </div>
              <div>
                <span className="block text-[#e7c98a]">Asr</span>3:35
              </div>
            </div>
            <div className="mt-4 rounded-2xl bg-white/10 p-3 backdrop-blur">
              <p className="m-0 text-sm text-[#e7c98a]">Next</p>
              <p className="m-0 text-lg">Raudhah permit · 8:00 PM</p>
              <p className="m-0 text-sm text-white/75">Leave the hotel 7:00 PM · Bolt if the bags are still out</p>
            </div>
            <p className="mt-3 text-sm text-white/70">HHR tomorrow · 9:10 AM · check in 8:30</p>
          </div>
        </div>
      </section>

      <section className="landing-wrap mt-16 grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
        <div>
          <p className="kicker">The friction</p>
          <h2 className="display mt-2 text-4xl font-medium">Seven apps. One sacred attention.</h2>
        </div>
        <div>
          <div className="scattered">
            {apps.map((app) => (
              <span key={app}>{app}</span>
            ))}
          </div>
          <p className="mt-4 leading-relaxed">
            Rihlah does not replace them. It is the orchestration layer: what to do now, which official app to open, and when to leave so you are not negotiating it in a queue.
          </p>
        </div>
      </section>

      <section className="landing-wrap mt-16">
        <p className="kicker">Five modules, ready now</p>
        <div className="module-grid mt-4">
          {[
            ["Journey dashboard", "City, prayer times, the next rite, and the next train on one screen."],
            ["Umrah checklist", "Ihram, a 7-round tawaf counter, sa'i, and tahallul — with the duas beside the step."],
            ["Prayer & Quran", "Umm al-Qura times, qibla, short surahs saved on the phone, a silent tasbih."],
            ["Raudhah assistant", "Countdown, leave-by, preparation list, and a door back to Nusuk."],
            ["Mobility hub", "Walk, Bolt, Careem, city bus, or HHR, chosen from distance, age, and bags."],
          ].map(([title, body], index) => (
            <article key={title} className="panel">
              <p className="kicker">0{index + 1}</p>
              <h3 className="display mt-2 text-2xl font-medium">{title}</h3>
              <p className="muted mt-2 text-sm leading-relaxed">{body}</p>
            </article>
          ))}
          <article className="panel">
            <p className="kicker">Also in the companion</p>
            <h3 className="display mt-2 text-2xl font-medium">Days, trains, and a daily card</h3>
            <p className="muted mt-2 text-sm leading-relaxed">
              A generated itinerary, an HHR ticket pocket, and a simple today list you can screenshot for the phone that is not carrying the app.
            </p>
          </article>
        </div>
      </section>

      <section className="landing-wrap mt-16 grid gap-4 lg:grid-cols-2">
        <img className="h-72 w-full rounded-[1.6rem] object-cover" src="/images/nabawi.jpg" alt="The green dome and minarets of Al-Masjid an-Nabawi" />
        <div className="persona-grid">
          {[
            ["First Umrah", "Step-by-step rites, the miqat before the train, and a talbiyah you can read without searching."],
            ["Family", "A meeting point, a larger car when the bags are out, and a daily card to share."],
            ["Elderly", "Large type, shorter walks, an earlier leave for Rawdah, and a silent counter."],
          ].map(([title, body]) => (
            <article key={title} className="panel">
              <h3 className="m-0">{title}</h3>
              <p className="muted mt-2 text-sm">{body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="landing-wrap mt-16 panel-dark panel">
        <p className="kicker">How a journey starts</p>
        <ol className="mt-4 grid gap-3 md:grid-cols-4">
          {["Name the group", "Set the nights", "Name the hotels", "Walk the days"].map((step, index) => (
            <li key={step} className="list-none">
              <span className="text-[#e7c98a]">0{index + 1}</span>
              <p className="display m-0 text-2xl">{step}</p>
            </li>
          ))}
        </ol>
        <div className="mt-6 flex flex-wrap gap-3">
          <a className="btn btn-gold" href="/onboarding">
            Build my plan
          </a>
          <form action={createDemo}>
            <button className="btn btn-ghost" type="submit">
              Open the sample family
            </button>
          </form>
        </div>
      </section>

      <footer className="landing-wrap mt-12 text-sm text-muted">
        <p>
          Rihlah is a companion, not a mufti and not an official permit or ticket. Confirm rites with your teacher, slots in Nusuk, and trains on sar.hhr.sa. Prayer times are calculated, not the mosque iqamah. Hotel and station pins are planning estimates.
        </p>
        <p>Photographs: Rushdi Fatani and Yasir Gürbüz via Pexels. The example times on this page are an illustration; the dashboard uses today&apos;s calculated times.</p>
      </footer>
    </main>
  );
}
