import Link from "next/link";
import { BrandMark } from "@/components/ui";

export default function NotFound() {
  return (
    <main className="mx-auto grid min-h-[60vh] max-w-2xl place-items-center px-5 py-16 text-center">
      <div>
        <div className="mx-auto flex justify-center">
          <BrandMark className="h-12 w-12" />
        </div>
        <p className="eyebrow mt-4">Page not found</p>
        <h1 className="mt-2 text-3xl text-ink">This route is not part of the plan</h1>
        <p className="mx-auto mt-2 max-w-md text-[13.5px] leading-relaxed text-ink/60">
          The trip you are looking for may have been deleted, or the link is incomplete. Head back to
          the console to open a saved journey or build a new one.
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          <Link href="/" className="btn-primary">
            Back to the plan console
          </Link>
          <Link href="/apps" className="btn-ghost">
            The 7 apps
          </Link>
        </div>
      </div>
    </main>
  );
}
