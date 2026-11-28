"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  Bell,
  BookOpen,
  CalendarCheck2,
  Check,
  ChevronDown,
  ChevronRight,
  CircleHelp,
  ClipboardCheck,
  LayoutDashboard,
  Map,
  MapPin,
  Menu,
  PanelLeft,
  Route,
  Settings2,
  Sparkles,
  X,
} from "lucide-react";
import {
  type CompanionState,
  type View,
  names,
  stateSchema,
} from "@/lib/model";
import { CompanionContext, type ModalName } from "./context";
import { Brand, Mosque } from "./ui";
import Dashboard from "./Dashboard";
import Guide from "./Guide";
import PrayerHub from "./PrayerHub";
import { Mobility, Raudhah } from "./Logistics";
import { DailyPlan, Journey } from "./Journey";
import Dialogs from "./Dialogs";
const workspaceNav = [
  { id: "dashboard" as View, label: "Dashboard", icon: LayoutDashboard },
  { id: "journey" as View, label: "My Journey", icon: Map },
  { id: "plan" as View, label: "Daily Plan", icon: CalendarCheck2 },
];
const toolNav = [
  { id: "guide" as View, label: "Umrah Checklist", icon: ClipboardCheck },
  { id: "prayer" as View, label: "Prayer & Quran", icon: BookOpen },
  { id: "raudhah" as View, label: "Raudhah Assistant", icon: Mosque },
  { id: "mobility" as View, label: "Mobility Hub", icon: Route },
];
const STORAGE = "umrah-companion-workspace-v1";
export default function Companion({
  initial,
  initialTime,
}: {
  initial: CompanionState;
  initialTime: string;
}) {
  const [state, setState] = useState(initial);
  const [now, setNow] = useState(new Date(initialTime));
  const [view, setView] = useState<View>("dashboard");
  const [tab, setTab] = useState("");
  const [modal, setModal] = useState<ModalName>(null);
  const [modalDate, setModalDate] = useState("");
  const [drawer, setDrawer] = useState(false);
  const [message, setMessage] = useState("");
  const [sync, setSync] = useState("Opening your workspace");
  const live = useRef(initial);
  const ready = useRef(false);
  const changed = useRef(false);
  const queue = useRef<Promise<void>>(Promise.resolve());
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const writeCache = (data: CompanionState, dirty: boolean) => {
    try {
      localStorage.setItem(STORAGE, JSON.stringify({ data, dirty }));
    } catch {}
  };
  const toast = useCallback((text: string) => {
    setMessage(text);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setMessage(""), 3800);
  }, []);
  const persist = useCallback((value: CompanionState) => {
    setSync("Saving to your workspace…");
    queue.current = queue.current.then(async () => {
      try {
        const r = await fetch("/api/companion", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(value),
        });
        if (!r.ok) throw Error();
        if (live.current === value) {
          writeCache(value, false);
          setSync("Saved to your workspace");
        }
      } catch {
        setSync("Saved on this device · sync pending");
      }
    });
  }, []);
  const update = useCallback(
    (fn: (s: CompanionState) => CompanionState) => {
      const next = fn(live.current);
      live.current = next;
      changed.current = true;
      setState(next);
      writeCache(next, true);
      if (saveTimer.current) clearTimeout(saveTimer.current);
      if (ready.current)
        saveTimer.current = setTimeout(() => persist(next), 180);
    },
    [persist],
  );
  const go = useCallback((v: View, t = "") => {
    setView(v);
    setTab(t);
    setDrawer(false);
    setModal(null);
    const h = `#${v}${t ? `/${t}` : ""}`;
    if (window.location.hash !== h) window.location.hash = h;
    window.scrollTo({ top: 0, behavior: "instant" });
  }, []);
  const open = useCallback((m: ModalName, date = "") => {
    setDrawer(false);
    setModalDate(date);
    setModal(m);
  }, []);
  useEffect(() => {
    let mounted = true;
    const qp = new URLSearchParams(location.search);
    const outcome = qp.get("account");
    if (outcome) {
      if (outcome === "connected" || outcome === "signed-out") {
        try {
          localStorage.removeItem(STORAGE);
        } catch {}
      }
      toast(
        outcome === "connected"
          ? "Your account is connected."
          : outcome === "signed-out"
            ? "Signed out on this device."
            : "Sign-in was not completed. Your device workspace is still available.",
      );
      qp.delete("account");
      history.replaceState(
        null,
        "",
        location.pathname +
          (qp.size ? "?" + qp.toString() : "") +
          location.hash,
      );
    }
    const load = async () => {
      let cached: { data: CompanionState; dirty: boolean } | null = null;
      try {
        const stored = JSON.parse(localStorage.getItem(STORAGE) || "null");
        if (stored && stateSchema.safeParse(stored.data).success)
          cached = stored;
      } catch {}
      try {
        const r = await fetch("/api/companion", { cache: "no-store" });
        if (!r.ok) throw Error();
        const remote = stateSchema.parse(await r.json());
        if (!mounted) return;
        ready.current = true;
        const next = changed.current
          ? live.current
          : cached?.dirty
            ? cached.data
            : remote;
        live.current = next;
        setState(next);
        if (cached?.dirty || changed.current) persist(next);
        else {
          writeCache(next, false);
          setSync("Saved to your workspace");
        }
      } catch {
        if (!mounted) return;
        if (cached && !changed.current) {
          live.current = cached.data;
          setState(cached.data);
        }
        ready.current = false;
        setSync("Saved on this device · sync pending");
      }
    };
    void load();
    const nav = () => {
      const [v, t = ""] = location.hash.slice(1).split("/");
      setView(v in names ? (v as View) : "dashboard");
      setTab(t);
      setDrawer(false);
      setModal(null);
      window.scrollTo({ top: 0, behavior: "instant" });
    };
    nav();
    window.addEventListener("hashchange", nav);
    window.addEventListener("online", load);
    const clock = setInterval(() => setNow(new Date()), 20000);
    if ("serviceWorker" in navigator)
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    return () => {
      mounted = false;
      clearInterval(clock);
      window.removeEventListener("hashchange", nav);
      window.removeEventListener("online", load);
    };
  }, [persist, toast]);
  useEffect(() => {
    document.title = `${names[view]} · Umrah Companion`;
  }, [view]);
  useEffect(() => {
    const p = state.permit;
    const at = Date.parse(`${p.date}T${p.time}:00+03:00`);
    if (
      p.reminder &&
      p.status === "Confirmed" &&
      +now >= at - p.leaveMinutes * 60000 &&
      +now < at
    ) {
      const key = `umrah-reminder-${p.date}-${p.time}`;
      try {
        if (!sessionStorage.getItem(key)) {
          toast("Time to leave your hotel for your Raudhah visit.");
          sessionStorage.setItem(key, "1");
        }
      } catch {}
    }
  }, [now, state.permit, toast]);
  useEffect(() => {
    if (!drawer) return;
    const old = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDrawer(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = old;
      window.removeEventListener("keydown", onKey);
    };
  }, [drawer]);
  const initials = state.profile.name
    .split(/\s+/)
    .slice(0, 2)
    .map((n) => n[0])
    .join("")
    .toUpperCase();
  const navItems = (items: typeof workspaceNav | typeof toolNav) =>
    items.map((n) => (
      <button
        key={n.id}
        className={`nav-item ${view === n.id ? "active" : ""}`}
        aria-current={view === n.id ? "page" : undefined}
        onClick={() => go(n.id)}
      >
        <n.icon size={18} />
        <span>{n.label}</span>
        {view === n.id && <span className="active-dot" />}
      </button>
    ));
  return (
    <CompanionContext.Provider
      value={{
        state,
        now,
        update,
        go,
        view,
        tab,
        open,
        modal,
        modalDate,
        toast,
        sync,
      }}
    >
      <div
        className={`app-shell ${state.profile.largeText ? "large-text" : ""}`}
      >
        <a
          className="skip-link"
          href="#main-workspace"
          onClick={(e) => {
            e.preventDefault();
            document.getElementById("main-workspace")?.focus();
          }}
        >
          Skip to content
        </a>
        {drawer && (
          <button
            className="drawer-backdrop"
            aria-label="Close navigation"
            onClick={() => setDrawer(false)}
          />
        )}
        <aside className={`sidebar ${drawer ? "is-open" : ""}`}>
          <div className="brand-row">
            <button
              onClick={() => go("dashboard")}
              aria-label="Umrah Companion home"
            >
              <Brand />
            </button>
            <button
              className="drawer-close icon-button"
              aria-label="Close menu"
              onClick={() => setDrawer(false)}
            >
              <X size={18} />
            </button>
          </div>
          <nav className="side-nav" aria-label="Main navigation">
            <div className="nav-label">WORKSPACE</div>
            {navItems(workspaceNav)}
            <div className="nav-divider" />
            <div className="nav-label">PILGRIM TOOLS</div>
            {navItems(toolNav)}
          </nav>
          <div className="sidebar-lower">
            <div className="reflection">
              <span>
                <Sparkles size={13} />
                DAILY REFLECTION
              </span>
              <p>“So remember Me; I will remember you.”</p>
              <small>
                Quran <i>·</i> 2:152
              </small>
              <div className="reflection-ornament">✧</div>
            </div>
            <div className="side-actions">
              <button onClick={() => open("help")}>
                <CircleHelp size={17} />
                Help & information
              </button>
              <button onClick={() => open("profile")}>
                <Settings2 size={17} />
                Profile settings
              </button>
            </div>
          </div>
          <div className="sidebar-footer">
            <span className="footer-mark">✧</span> Designed for your journey
          </div>
        </aside>
        <div className="workspace">
          <header className="topbar">
            <div className="top-left">
              <button
                className="mobile-menu icon-button"
                aria-label="Open navigation"
                aria-expanded={drawer}
                onClick={() => setDrawer(true)}
              >
                <Menu size={21} />
              </button>
              <span className="breadcrumb-icon">
                <PanelLeft size={17} />
              </span>
              <span className="crumb-root">Workspace</span>
              <ChevronRight size={12} className="crumb-arrow" />
              <strong>{names[view]}</strong>
            </div>
            <div className="top-actions">
              <button
                className="city-chip"
                onClick={() => open("profile")}
                aria-label="Change current city"
              >
                <span className="green-dot" />
                <MapPin size={13} />
                {state.profile.city}
                <span className="city-country">, Saudi Arabia</span>
              </button>
              <span className="top-divider" />
              <button
                className="bell-button icon-button"
                onClick={() => open("notifications")}
                aria-label="Open journey reminders"
              >
                <Bell size={18} />
                <i />
              </button>
              <button
                className="avatar-button"
                onClick={() => open("profile")}
                aria-label="Edit pilgrim profile"
              >
                <span>{initials}</span>
                <ChevronDown size={12} />
              </button>
            </div>
          </header>
          <main
            className="workspace-inner"
            id="main-workspace"
            tabIndex={-1}
            key={view}
          >
            {view === "dashboard" ? (
              <Dashboard />
            ) : view === "guide" ? (
              <Guide />
            ) : view === "prayer" ? (
              <PrayerHub />
            ) : view === "raudhah" ? (
              <Raudhah />
            ) : view === "mobility" ? (
              <Mobility key={state.profile.city} />
            ) : view === "journey" ? (
              <Journey />
            ) : (
              <DailyPlan />
            )}
          </main>
        </div>
        <nav className="bottom-nav" aria-label="Mobile quick navigation">
          {[workspaceNav[0], ...toolNav].map((n, i) => (
            <button
              key={n.id}
              className={view === n.id ? "active" : ""}
              onClick={() => go(n.id)}
            >
              <n.icon size={20} />
              <span>
                {["Home", "Checklist", "Prayer", "Raudhah", "Mobility"][i]}
              </span>
            </button>
          ))}
        </nav>
        {modal && <Dialogs key={modal} />}{" "}
        {message && (
          <div className="toast" role="status">
            <span>
              <Check size={13} />
            </span>
            {message}
            <button aria-label="Dismiss message" onClick={() => setMessage("")}>
              <X size={13} />
            </button>
          </div>
        )}
      </div>
    </CompanionContext.Provider>
  );
}
