import Link from "next/link";
import { compassLabel, PRAYER_LABELS, PRAYER_ORDER, type PrayerTimes } from "@/lib/prayer";

export function QiblaCompass({
  bearing,
  place,
  dark = false,
}: {
  bearing: number;
  place: string;
  dark?: boolean;
}) {
  const ticks = Array.from({ length: 72 }, (_, i) => i * 5);
  return (
    <div className="flex items-center gap-4">
      <svg viewBox="0 0 120 120" className="h-[104px] w-[104px] shrink-0" aria-hidden="true">
        <circle
          cx="60"
          cy="60"
          r="55"
          fill="none"
          stroke={dark ? "rgba(248,244,234,0.2)" : "rgba(7,37,29,0.15)"}
        />
        <circle
          cx="60"
          cy="60"
          r="42"
          fill="none"
          stroke={dark ? "rgba(200,164,77,0.35)" : "rgba(200,164,77,0.5)"}
          strokeDasharray="2 4"
        />
        {ticks.map((deg) => {
          const major = deg % 45 === 0;
          const rad = (deg - 90) * (Math.PI / 180);
          const r1 = major ? 48 : 51;
          const r2 = 55;
          return (
            <line
              key={deg}
              x1={60 + r1 * Math.cos(rad)}
              y1={60 + r1 * Math.sin(rad)}
              x2={60 + r2 * Math.cos(rad)}
              y2={60 + r2 * Math.sin(rad)}
              stroke={dark ? "rgba(248,244,234,0.3)" : "rgba(7,37,29,0.28)"}
              strokeWidth={major ? 1.4 : 0.7}
            />
          );
        })}
        {[
          ["N", 0],
          ["E", 90],
          ["S", 180],
          ["W", 270],
        ].map(([label, deg]) => {
          const rad = (Number(deg) - 90) * (Math.PI / 180);
          return (
            <text
              key={label}
              x={60 + 36 * Math.cos(rad)}
              y={60 + 36 * Math.sin(rad) + 3}
              textAnchor="middle"
              fontSize="8"
              fontWeight="700"
              fill={dark ? "rgba(248,244,234,0.55)" : "rgba(7,37,29,0.45)"}
            >
              {label}
            </text>
          );
        })}
        <g transform={`rotate(${bearing} 60 60)`}>
          <line x1="60" y1="60" x2="60" y2="24" stroke="#c8a44d" strokeWidth="2.6" strokeLinecap="round" />
          <polygon points="60,16 64.5,27 55.5,27" fill="#c8a44d" />
          <path d="M55.5 18h9v-4h-9z" fill="#14624a" stroke="#e7d5a2" strokeWidth="0.7" />
          <circle cx="60" cy="60" r="4" fill={dark ? "#f8f4ea" : "#07251d"} />
        </g>
      </svg>
      <div>
        <p className={`text-[10px] font-bold uppercase tracking-[0.16em] ${dark ? "text-gold-soft/80" : "text-ink/45"}`}>
          Qibla from {place}
        </p>
        <p className={`display mt-1 text-2xl ${dark ? "text-cream" : "text-ink"}`}>
          {bearing.toFixed(0)}° {compassLabel(bearing)}
        </p>
        <p className={`mt-1 text-[11.5px] leading-relaxed ${dark ? "text-cream/55" : "text-ink/50"}`}>
          Face this bearing from true north. Verify the live compass in ikhlas.com once you are in
          your room.
        </p>
      </div>
    </div>
  );
}

export function PrayerPanel({
  cityLabel,
  dateISO,
  times,
  bearing,
  compact = false,
}: {
  cityLabel: string;
  dateISO: string;
  times: PrayerTimes;
  bearing: number;
  compact?: boolean;
}) {
  return (
    <div className="card p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="eyebrow">ikhlas.com · waktu solat</p>
          <p className="mt-1 text-[15px] font-semibold text-ink">
            {cityLabel} · {dateISO}
          </p>
        </div>
        <Link href="/apps" className="text-[11px] font-semibold text-fern hover:underline">
          Times guide
        </Link>
      </div>
      <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-6">
        {PRAYER_ORDER.map((name) => (
          <div key={name} className="rounded-lg bg-mist/70 px-2 py-1.5">
            <p className="text-[9.5px] font-bold uppercase tracking-[0.1em] text-ink/45">
              {PRAYER_LABELS[name]}
            </p>
            <p className="text-[13px] font-semibold text-ink">{times[name]}</p>
          </div>
        ))}
      </div>
      {!compact ? (
        <div className="mt-4 border-t border-ink/10 pt-3">
          <QiblaCompass bearing={bearing} place={cityLabel} />
        </div>
      ) : null}
      <p className="mt-3 text-[10.5px] leading-relaxed text-ink/40">
        Calculated locally (Umm al-Qura convention, Riyadh time UTC+3). Confirm the official schedule
        and iqamah times in ikhlas.com.
      </p>
    </div>
  );
}
