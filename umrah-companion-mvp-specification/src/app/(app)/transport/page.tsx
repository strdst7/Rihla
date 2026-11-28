import { MobilityBoard } from "@/components/mobility-board";
import { Concierge } from "@/components/widgets";
import { requireCompanion } from "@/lib/companion";
import type { Lang } from "@/lib/i18n";
import type { JourneyInput } from "@/lib/planner";

export const metadata = { title: "Move" };

export default async function TransportPage() {
  const data = await requireCompanion();
  const fromId = data.activeHotel?.id ?? (data.prayerCity === "makkah" ? "haram" : "nabawi");
  return (
    <div className="stack">
      <MobilityBoard
        lang={data.user.language as Lang}
        fromId={fromId}
        groupSize={data.user.groupSize}
        luggageCount={data.user.luggageCount}
        walkingTolerance={data.user.walkingTolerance as JourneyInput["walkingTolerance"]}
        groupType={data.user.groupType}
      />
      <Concierge lang={data.user.language as Lang} />
    </div>
  );
}
