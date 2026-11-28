"use client";
import { useEffect, useState } from "react";
import { LogOut, ShieldCheck } from "lucide-react";
import { useCompanion } from "./context";
export default function Account() {
  const { state, toast } = useCompanion();
  const [account, setAccount] = useState<{
    enabled: boolean;
    email: string | null;
  } | null>(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    const c = new AbortController();
    fetch("/api/auth/session", { signal: c.signal, cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then(setAccount)
      .catch(() => {});
    return () => c.abort();
  }, []);
  if (!account?.enabled) return null;
  const connect = async (provider: "google" | "apple") => {
    setBusy(true);
    try {
      const r = await fetch("/api/companion", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(state),
      });
      if (!r.ok) throw Error();
      location.assign(`/api/auth/${provider}`);
    } catch {
      setBusy(false);
      toast("Connect to the internet to save your journey before signing in.");
    }
  };
  return (
    <div className="account-panel">
      {account.email ? (
        <>
          <div className="field-label">
            <ShieldCheck size={16} />
            <strong>Connected account</strong>
          </div>
          <p>{account.email}</p>
          <button
            type="button"
            className="text-button"
            disabled={busy}
            onClick={async () => {
              setBusy(true);
              try {
                const r = await fetch("/api/auth/signout", { method: "POST" });
                if (!r.ok) throw Error();
                localStorage.removeItem("umrah-companion-workspace-v1");
                location.assign("/?account=signed-out");
              } catch {
                setBusy(false);
                toast("Sign-out failed. Please try again.");
              }
            }}
          >
            <LogOut size={13} />
            Sign out on this device
          </button>
        </>
      ) : (
        <>
          <strong>Keep your journey across devices</strong>
          <p>Connect an account to save your personal workspace.</p>
          <div className="button-row">
            <button
              className="btn secondary"
              type="button"
              disabled={busy}
              onClick={() => connect("google")}
            >
              Continue with Google
            </button>
            <button
              className="btn secondary"
              type="button"
              disabled={busy}
              onClick={() => connect("apple")}
            >
              Continue with Apple
            </button>
          </div>
        </>
      )}
    </div>
  );
}
