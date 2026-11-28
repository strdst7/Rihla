import Companion from "@/components/Companion";
import { createState } from "@/lib/model";
export const dynamic = "force-dynamic";
export default function Home() {
  const now = new Date();
  return (
    <Companion initial={createState(now)} initialTime={now.toISOString()} />
  );
}
