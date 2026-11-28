import { togglePermitCheck } from "@/lib/actions";
import { PermitEditor } from "@/components/editors";
import { Countdown } from "@/components/widgets";
import { requireCompanion } from "@/lib/companion";
import { tx, type Lang } from "@/lib/i18n";
import { formatDay, formatTime } from "@/lib/time";

export const metadata = { title: "Raudhah" };

export default async function RaudhahPage() {
  const data = await requireCompanion();
  const lang = data.user.language as Lang;
  const permit = data.permit;

  return (
    <div className="stack">
      <section className="hero-arch">
        <img src="/images/nabawi.jpg" alt="Green dome of the Prophet's Mosque in Madinah" />
        <div className="veil" />
        <div className="hero-copy">
          <p className="kicker">Raudhah</p>
          <h1 className="display m-0 text-4xl font-medium">{tx(lang, "A few quiet minutes. Prepared.", "Beberapa minit yang tenang. Bersedia.")}</h1>
          <p className="mt-2 max-w-xl text-sm text-white/80">
            {tx(
              lang,
              "Nusuk is the only door. Rihlah keeps the countdown, the leave-by, and the list so you are not rebuilding it in the lobby.",
              "Nusuk ialah satu-satunya pintu. Rihlah menyimpan kiraan masa, waktu keluar, dan senarai supaya anda tidak membina semula di lobi.",
            )}
          </p>
        </div>
      </section>

      {permit ? (
        <section className="panel-dark panel">
          <p className="kicker">{permit.status}</p>
          <h2 className="display m-0 mt-1 text-4xl font-medium">{formatTime(permit.slotAt, lang)}</h2>
          <p className="soft">{formatDay(permit.slotAt, lang)}</p>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            <p className="m-0">
              {tx(lang, "Leave hotel", "Keluar hotel")}
              <strong className="mt-1 block text-2xl">{formatTime(permit.leaveBy, lang)}</strong>
            </p>
            <p className="m-0">
              {tx(lang, "Suggested ride", "Cadangan perjalanan")}
              <strong className="mt-1 block text-2xl">{permit.suggestedRide}</strong>
            </p>
          </div>
          <Countdown at={permit.slotAt} lang={lang} label={tx(lang, "Until the slot", "Hingga slot")} />
          <p className="soft mt-3 text-sm">{permit.gateNote}</p>
          {permit.notes ? <p className="mt-2 text-sm">{permit.notes}</p> : null}
          <a className="btn btn-gold mt-4" href="https://www.nusuk.sa/" target="_blank" rel="noreferrer">
            {tx(lang, "Open Nusuk", "Buka Nusuk")}
          </a>
        </section>
      ) : (
        <p className="panel">{tx(lang, "No Rawdah slot yet. Add the time Nusuk gave you.", "Slot Raudhah belum ada. Tambah waktu yang diberikan Nusuk.")}</p>
      )}

      {permit ? (
        <section className="panel">
          <p className="kicker">{tx(lang, "Before you leave", "Sebelum keluar")}</p>
          {permit.checks.map((item) => (
            <form key={item.id} action={togglePermitCheck.bind(null, item.id, !item.completed)}>
              <button className={`check-row ${item.completed ? "done" : ""}`} type="submit">
                <span className="check-box">{item.completed ? "✓" : ""}</span>
                <span className="check-label">{lang === "ms" ? item.labelMs : item.label}</span>
              </button>
            </form>
          ))}
        </section>
      ) : null}

      <section className="panel stack">
        <p className="kicker">{tx(lang, "How the booking actually works", "Bagaimana tempahan benar-benar berfungsi")}</p>
        <ol className="m-0 grid gap-2 pl-5 leading-relaxed">
          <li>{tx(lang, "Open Nusuk only after the visa details match the passport.", "Buka Nusuk hanya selepas butiran visa sepadan dengan pasport.")}</li>
          <li>{tx(lang, "Prophet's Mosque services, then Rawdah for the correct gender. The wrong choice will not scan.", "Perkhidmatan Masjid Nabawi, kemudian Raudhah untuk jantina yang betul. Pilihan yang salah tidak akan diimbas.")}</li>
          <li>{tx(lang, "Book before you fly if you can. Slots disappear quickly, and a missed confirmation can cancel the permit.", "Tempah sebelum terbang jika boleh. Slot hilang dengan cepat, dan pengesahan yang tertinggal boleh membatalkan permit.")}</li>
          <li>{tx(lang, "Screenshot the QR. It may appear only a couple of hours before.", "Tangkap skrin QR. Ia mungkin muncul hanya beberapa jam sebelum.")}</li>
          <li>{tx(lang, "Inside, two rakaat and dua, then leave when the steward asks. The visit is short on purpose.", "Di dalam, dua rakaat dan doa, kemudian keluar apabila petugas meminta. Lawatan sengaja singkat.")}</li>
        </ol>
      </section>

      {permit ? (
        <PermitEditor lang={lang} slotAt={permit.slotAt} status={permit.status} notes={permit.notes} suggestedRide={permit.suggestedRide} />
      ) : (
        <PermitEditor lang={lang} slotAt={new Date().toISOString()} status="planned" notes="" suggestedRide="Bolt" />
      )}
    </div>
  );
}
