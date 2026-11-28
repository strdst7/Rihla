import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { Shell } from "@/components/shell";
import { loadCompanion } from "@/lib/companion";
import { cityLabel, type Lang } from "@/lib/i18n";
import { getUser } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function CompanionLayout({ children }: { children: ReactNode }) {
  const user = await getUser();
  if (!user) redirect("/");
  const data = await loadCompanion(user.id);
  if (!data) redirect("/onboarding");
  const lang = data.user.language as Lang;
  const city = data.phase === "transit" ? cityLabel("transit", lang) : cityLabel(data.prayerCity, lang);

  return (
    <Shell lang={lang} large={data.user.largeText} name={data.user.name} city={city} demo={data.user.isDemo}>
      {children}
    </Shell>
  );
}
