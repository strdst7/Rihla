"use client";

import Link from "next/link";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="grid min-h-screen place-items-center px-6">
      <section className="panel max-w-md stack">
        <p className="kicker">Rihlah</p>
        <h1 className="display m-0 text-4xl font-medium">Something slipped.</h1>
        <p className="muted m-0">The companion could not finish that step. Try again, or return home.</p>
        <div className="flex gap-2">
          <button className="btn btn-primary" type="button" onClick={reset}>
            Try again
          </button>
          <Link className="btn btn-ghost" href="/">
            Home
          </Link>
        </div>
      </section>
    </main>
  );
}
