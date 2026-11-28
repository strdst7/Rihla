import { GuideBoard } from "@/components/guide-board";
import { requireCompanion } from "@/lib/companion";
import type { Lang } from "@/lib/i18n";

export const metadata = { title: "Umrah" };

export default async function GuidePage() {
  const data = await requireCompanion();
  return <GuideBoard items={data.checklist} lang={data.user.language as Lang} />;
}
