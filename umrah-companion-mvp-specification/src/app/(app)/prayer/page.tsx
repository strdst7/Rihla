import { PrayerBoard } from "@/components/prayer-board";
import { requireCompanion } from "@/lib/companion";
import { cityLabel, type Lang } from "@/lib/i18n";

export const metadata = { title: "Prayer" };

export default async function PrayerPage() {
  const data = await requireCompanion();
  const lang = data.user.language as Lang;
  return (
    <PrayerBoard
      lang={lang}
      city={cityLabel(data.prayerCity, lang)}
      prayers={data.prayers}
      nextKey={data.nextPrayer.key}
      nextAt={data.nextPrayer.at}
      qibla={data.qibla}
      qiblaPlace={data.qiblaPlace}
      quran={data.quran}
      tasbih={data.tasbih}
    />
  );
}
