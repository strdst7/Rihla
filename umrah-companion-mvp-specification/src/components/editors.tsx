"use client";

import { useState } from "react";
import { addPlanItem, savePermit, saveRail, updateProfile } from "@/lib/actions";
import type { JourneyInput } from "@/lib/planner";
import { hotelsIn } from "@/lib/places";
import { tx, type Lang } from "@/lib/i18n";
import { toDatetimeLocal } from "@/lib/time";

export function PermitEditor({
  lang,
  slotAt,
  status,
  notes,
  suggestedRide,
}: {
  lang: Lang;
  slotAt: string;
  status: string;
  notes: string;
  suggestedRide: string;
}) {
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);

  return (
    <form
      className="panel stack"
      onSubmit={async (event) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        setPending(true);
        const result = await savePermit({
          slotAt: String(form.get("slotAt") ?? ""),
          status: String(form.get("status") ?? "planned"),
          notes: String(form.get("notes") ?? ""),
          suggestedRide: String(form.get("ride") ?? "Bolt"),
        });
        setPending(false);
        setMessage(result && "error" in result ? tx(lang, "Check the time.", "Semak waktu.") : tx(lang, "Saved. The leave-by time moved with it.", "Disimpan. Waktu keluar ikut berubah."));
      }}
    >
      <p className="kicker">{tx(lang, "Your real slot", "Slot sebenar anda")}</p>
      <label className="field">
        <span>{tx(lang, "Nusuk time", "Waktu Nusuk")}</span>
        <input name="slotAt" type="datetime-local" defaultValue={toDatetimeLocal(slotAt)} required />
      </label>
      <div className="grid-2">
        <label className="field">
          <span>{tx(lang, "Status", "Status")}</span>
          <select name="status" defaultValue={status}>
            <option value="planned">{tx(lang, "Planned", "Dirancang")}</option>
            <option value="approved">{tx(lang, "Approved", "Diluluskan")}</option>
            <option value="used">{tx(lang, "Used", "Sudah digunakan")}</option>
            <option value="missed">{tx(lang, "Missed", "Terlepas")}</option>
          </select>
        </label>
        <label className="field">
          <span>{tx(lang, "Suggested ride", "Cadangan perjalanan")}</span>
          <input name="ride" defaultValue={suggestedRide} />
        </label>
      </div>
      <label className="field">
        <span>{tx(lang, "Note", "Nota")}</span>
        <textarea name="notes" defaultValue={notes} />
      </label>
      <button className="btn btn-primary" disabled={pending} type="submit">
        {pending ? tx(lang, "Saving…", "Menyimpan…") : tx(lang, "Update permit", "Kemas kini permit")}
      </button>
      {message ? <p className="m-0 text-sm">{message}</p> : null}
    </form>
  );
}

export function RailEditor({
  lang,
  fromCity,
  toCity,
  departAt,
  pnr,
  coach,
  seat,
  status,
}: {
  lang: Lang;
  fromCity: string;
  toCity: string;
  departAt: string;
  pnr: string;
  coach: string;
  seat: string;
  status: string;
}) {
  const [message, setMessage] = useState("");
  return (
    <form
      className="panel stack"
      onSubmit={async (event) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        const result = await saveRail({
          fromCity: String(form.get("fromCity") ?? "madinah"),
          toCity: String(form.get("toCity") ?? "makkah"),
          departAt: String(form.get("departAt") ?? ""),
          pnr: String(form.get("pnr") ?? ""),
          coach: String(form.get("coach") ?? ""),
          seat: String(form.get("seat") ?? ""),
          status: String(form.get("status") ?? "planned"),
        });
        setMessage(result && "error" in result ? tx(lang, "Check the departure time.", "Semak waktu berlepas.") : tx(lang, "Ticket saved.", "Tiket disimpan."));
      }}
    >
      <p className="kicker">{tx(lang, "Paste your HHR booking", "Tampal tempahan HHR")}</p>
      <div className="grid-2">
        <label className="field">
          <span>{tx(lang, "From", "Dari")}</span>
          <select name="fromCity" defaultValue={fromCity}>
            <option value="madinah">Madinah</option>
            <option value="makkah">Makkah</option>
            <option value="jeddah">Jeddah</option>
          </select>
        </label>
        <label className="field">
          <span>{tx(lang, "To", "Ke")}</span>
          <select name="toCity" defaultValue={toCity}>
            <option value="makkah">Makkah</option>
            <option value="madinah">Madinah</option>
            <option value="jeddah">Jeddah</option>
          </select>
        </label>
        <label className="field">
          <span>{tx(lang, "Departure", "Berlepas")}</span>
          <input name="departAt" type="datetime-local" defaultValue={departAt ? toDatetimeLocal(departAt) : ""} required />
        </label>
        <label className="field">
          <span>{tx(lang, "Status", "Status")}</span>
          <select name="status" defaultValue={status || "planned"}>
            <option value="planned">{tx(lang, "Planned", "Dirancang")}</option>
            <option value="confirmed">{tx(lang, "Confirmed", "Disahkan")}</option>
            <option value="used">{tx(lang, "Used", "Sudah digunakan")}</option>
          </select>
        </label>
        <label className="field">
          <span>PNR</span>
          <input name="pnr" defaultValue={pnr} />
        </label>
        <label className="field">
          <span>{tx(lang, "Coach / seat", "Gerabak / tempat duduk")}</span>
          <input name="coach" defaultValue={coach} placeholder="4" />
        </label>
        <label className="field">
          <span>{tx(lang, "Seats", "Tempat duduk")}</span>
          <input name="seat" defaultValue={seat} />
        </label>
      </div>
      <button className="btn btn-primary" type="submit">
        {tx(lang, "Save ticket", "Simpan tiket")}
      </button>
      {message ? <p className="m-0 text-sm">{message}</p> : null}
    </form>
  );
}

export function PlanAdder({ lang, date }: { lang: Lang; date: string }) {
  const [message, setMessage] = useState("");
  return (
    <form
      className="panel grid-2"
      onSubmit={async (event) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        const result = await addPlanItem({
          planDate: date,
          title: String(form.get("title") ?? ""),
          timeLabel: String(form.get("time") ?? ""),
        });
        setMessage(result && "error" in result ? tx(lang, "Add a short task.", "Tambah tugasan yang ringkas.") : tx(lang, "Added.", "Ditambah."));
        if (result && "ok" in result) event.currentTarget.reset();
      }}
    >
      <label className="field">
        <span>{tx(lang, "Add to this day", "Tambah pada hari ini")}</span>
        <input name="title" placeholder={tx(lang, "Buy dates after Asr", "Beli kurma selepas Asar")} />
      </label>
      <label className="field">
        <span>{tx(lang, "When", "Bila")}</span>
        <input name="time" placeholder="Asr" />
      </label>
      <button className="btn btn-ghost" type="submit">
        {tx(lang, "Add", "Tambah")}
      </button>
      {message ? <p className="m-0 text-sm">{message}</p> : null}
    </form>
  );
}

export function ProfileForm({
  lang,
  name,
  groupType,
  groupSize,
  walkingTolerance,
  luggageCount,
  largeText,
  makkahHotelId,
  madinahHotelId,
}: {
  lang: Lang;
  name: string;
  groupType: string;
  groupSize: number;
  walkingTolerance: string;
  luggageCount: number;
  largeText: boolean;
  makkahHotelId: string;
  madinahHotelId: string;
}) {
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);
  return (
    <form
      className="panel stack"
      onSubmit={async (event) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        setPending(true);
        const result = await updateProfile({
          name: String(form.get("name") ?? ""),
          groupType: String(form.get("groupType") ?? "solo") as JourneyInput["groupType"],
          groupSize: Number(form.get("groupSize") ?? 1),
          walkingTolerance: String(form.get("walking") ?? "moderate") as JourneyInput["walkingTolerance"],
          luggageCount: Number(form.get("luggage") ?? 0),
          language: lang,
          largeText: form.get("large") === "on",
          makkahHotelId: String(form.get("makkahHotel") ?? ""),
          madinahHotelId: String(form.get("madinahHotel") ?? ""),
        });
        setPending(false);
        setMessage(result && "ok" in result ? tx(lang, "Profile saved. This plan is yours now.", "Profil disimpan. Pelan ini milik anda sekarang.") : tx(lang, "Add a name.", "Tambah nama."));
      }}
    >
      <label className="field">
        <span>{tx(lang, "Name", "Nama")}</span>
        <input name="name" defaultValue={name} required />
      </label>
      <div className="grid-2">
        <label className="field">
          <span>{tx(lang, "Travelling as", "Bersama")}</span>
          <select name="groupType" defaultValue={groupType}>
            <option value="solo">{tx(lang, "Solo", "Bersendirian")}</option>
            <option value="family">{tx(lang, "Family", "Keluarga")}</option>
            <option value="elderly">{tx(lang, "Elderly pilgrim", "Jemaah warga emas")}</option>
            <option value="group">{tx(lang, "Group", "Kumpulan")}</option>
          </select>
        </label>
        <label className="field">
          <span>{tx(lang, "People", "Orang")}</span>
          <input name="groupSize" type="number" min={1} max={30} defaultValue={groupSize} />
        </label>
        <label className="field">
          <span>{tx(lang, "Walking", "Berjalan")}</span>
          <select name="walking" defaultValue={walkingTolerance}>
            <option value="low">{tx(lang, "Short walks only", "Jalan singkat sahaja")}</option>
            <option value="moderate">{tx(lang, "Moderate", "Sederhana")}</option>
            <option value="high">{tx(lang, "Happy to walk", "Selesa berjalan")}</option>
          </select>
        </label>
        <label className="field">
          <span>{tx(lang, "Bags", "Beg")}</span>
          <input name="luggage" type="number" min={0} max={20} defaultValue={luggageCount} />
        </label>
        <label className="field">
          <span>{tx(lang, "Makkah hotel", "Hotel Makkah")}</span>
          <select name="makkahHotel" defaultValue={makkahHotelId}>
            {hotelsIn("makkah").map((hotel) => (
              <option key={hotel.id} value={hotel.id}>
                {hotel.name}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>{tx(lang, "Madinah hotel", "Hotel Madinah")}</span>
          <select name="madinahHotel" defaultValue={madinahHotelId}>
            {hotelsIn("madinah").map((hotel) => (
              <option key={hotel.id} value={hotel.id}>
                {hotel.name}
              </option>
            ))}
          </select>
        </label>
      </div>
      <label className="flex items-center gap-2">
        <input name="large" type="checkbox" defaultChecked={largeText} />
        {tx(lang, "Large text", "Tulisan besar")}
      </label>
      <button className="btn btn-primary" disabled={pending} type="submit">
        {tx(lang, "Save profile", "Simpan profil")}
      </button>
      {message ? <p className="m-0 text-sm">{message}</p> : null}
    </form>
  );
}
