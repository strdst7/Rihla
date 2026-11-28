import { OnboardingWizard } from "@/components/onboarding-wizard";
import { riyadhToday } from "@/lib/time";

export const dynamic = "force-dynamic";

export const metadata = { title: "Begin" };

export default function OnboardingPage() {
  return <OnboardingWizard today={riyadhToday()} />;
}
