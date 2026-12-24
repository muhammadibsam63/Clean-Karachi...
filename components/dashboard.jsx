"use client";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faGauge, faTrash, faBell, faAward, faUsers, faGear, faUser, faClipboardList, faCircleCheck, faTruckFast, faChartLine, faSitemap, faRecycle, faTree, faEnvelope, faShieldHalved, faFileLines, faCamera, faSpinner, faPlus, faMagnifyingGlass, faDownload, faLeaf, faHandHoldingHeart, faBuildingColumns, faBars, faXmark, faChevronDown, faRightFromBracket, faArrowUp, faArrowDown } from "@fortawesome/free-solid-svg-icons";
import { api, useFetch, useToast, EmptyState, SkeletonCards, StatusBadge, Badge, ActionButton, Modal, uploadImage, fmtDate, fmtDateTime } from "./ui";
import { ROLE_LABELS, AREAS, REPORT_CATEGORIES, CAMPAIGN_TYPES, MATERIAL_CATEGORIES, ROLES } from "@/lib/constants";
import { ResponsiveContainer, BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, Tooltip, CartesianGrid, Legend } from "recharts";

const MapView = dynamic(() => import("./map").then((m) => m.MapView), { ssr: false, loading: () => <div className="skeleton h-80" /> });
const GOLD_SHADES = ["#D6AD55", "#F4D184", "#A98239", "#A1A1A1", "#696969", "#8a6d2f", "#e8cf96", "#3a3a3a"];
const chartStyle = { background: "#111111", border: "1px solid rgba(214,173,85,.35)", borderRadius: 2, color: "#F8F8F8", fontFamily: "Inter,sans-serif", fontSize: 12 };

const NAV = {
  citizen: [["overview", "Overview", faGauge], ["reports", "My Reports", faTrash], ["campaigns", "Campaigns & Volunteering", faHandHoldingHeart], ["collections", "Collection Requests", faTruckFast], ["rewards", "Rewards", faAward], ["notifications", "Notifications", faBell], ["profile", "Profile & Settings", faUser]],
  collection_team: [["overview", "Overview", faGauge], ["tasks", "Assigned Tasks", faClipboardList], ["history", "Task History", faCircleCheck], ["performance", "Performance", faChartLine], ["notifications", "Notifications", faBell], ["profile", "Profile & Settings", faUser]],
  municipal_authority: [["overview", "Overview", faGauge], ["reports", "Incoming Reports", faTrash], ["verify", "Verify Evidence", faCircleCheck], ["teams", "Collection Teams", faTruckFast], ["campaigns", "Campaigns", faUsers], ["volunteers", "Volunteers", faHandHoldingHeart], ["organizations", "Organizations", faSitemap], ["collections", "Collection Requests", faClipboardList], ["analytics", "Analytics", faChartLine], ["notifications", "Notifications", faBell], ["profile", "Profile & Settings", faUser]],
  organization: [["overview", "Overview", faGauge], ["orgprofile", "Organization Profile", faSitemap], ["campaigns", "My Campaigns", faUsers], ["volunteers", "Volunteers", faHandHoldingHeart], ["initiatives", "Green Initiatives", faTree], ["impact", "Impact Reports", faChartLine], ["notifications", "Notifications", faBell], ["profile", "Profile & Settings", faUser]],
  super_admin: [["overview", "Platform Overview", faGauge], ["users", "Users & Roles", faUsers], ["reports", "Complaints", faTrash], ["teams", "Collection Teams", faTruckFast], ["organizations", "Organizations", faSitemap], ["campaigns", "Campaigns", faBuildingColumns], ["centers", "Recycling Centers", faRecycle], ["categories", "Waste Categories", faClipboardList], ["content", "CMS Content", faFileLines], ["messages", "Contact Messages", faEnvelope], ["analytics", "Analytics", faChartLine], ["audit", "Audit Logs", faShieldHalved], ["settings", "Platform Settings", faGear], ["notifications", "Notifications", faBell], ["profile", "Profile & Settings", faUser]],
};


const SPACE = "'Space Grotesk','Manrope',sans-serif";
const GOLD_BORDER = "rgba(214,173,85,.14)";

/* Client-side table sorting (presentational only — data/actions unchanged). */
function useSort(defaultKey, defaultDir = -1) {
  const [sort, setSort] = useState({ key: defaultKey, dir: defaultDir });
  const toggle = (key) => setSort((cur) => cur.key === key ? { key, dir: -cur.dir } : { key, dir: 1 });
  const apply = (rows, accessors) => [...rows].sort((a, b) => {
    const get = accessors[sort.key] || ((r) => r[sort.key]);
    const va = get(a); const vb = get(b);
    const cmp = typeof va === "number" && typeof vb === "number" ? va - vb : String(va ?? "").localeCompare(String(vb ?? ""));
    return cmp * sort.dir;
  });
  return { sort, toggle, apply };
}
const SortTh = ({ label, sortKey, sort, onSort, className = "" }) => (
  <th className={className} aria-sort={sort.key === sortKey ? (sort.dir === 1 ? "ascending" : "descending") : undefined}>
    <button type="button" onClick={() => onSort(sortKey)} className="inline-flex items-center gap-1.5 uppercase tracking-[0.12em] transition hover:text-[#F4D184]"
      style={{ fontFamily: SPACE, color: sort.key === sortKey ? "#F4D184" : undefined }}>
      {label}
      <FontAwesomeIcon icon={sort.key === sortKey ? (sort.dir === 1 ? faArrowUp : faArrowDown) : faArrowDown} className="text-[9px]" style={{ opacity: sort.key === sortKey ? 1 : .3 }} />
    </button>
  </th>
);

function Shell({ role, children }) {
  const params = useSearchParams();
  const tab = params.get("tab") || "overview";
  const { data: me, loading } = useFetch("/api/auth/me");
  const notifs = useFetch("/api/notifications");
  const router = useRouter();
  const toast = useToast();
  const [drawer, setDrawer] = useState(false);
  const [menu, setMenu] = useState(""); // "bell" | "profile" | ""
  const [query, setQuery] = useState("");
  const mainRef = useRef(null);
  const barRef = useRef(null);
  const base = { citizen: "/citizen", collection_team: "/team", municipal_authority: "/authority", organization: "/organization", super_admin: "/admin" }[role];

  useEffect(() => {
    if (!loading && me !== null) {
      if (!me.user) router.replace("/login");
      else if (me.user.role !== role) router.replace({ citizen: "/citizen", collection_team: "/team", municipal_authority: "/authority", organization: "/organization", super_admin: "/admin" }[me.user.role]);
    }
  }, [me, loading, role, router]);

  useEffect(() => { setDrawer(false); setMenu(""); setQuery(""); }, [tab]);

  useEffect(() => {
    if (!menu && !drawer) return undefined;
    const onKey = (e) => { if (e.key === "Escape") { setMenu(""); setDrawer(false); } };
    const onDown = (e) => { if (menu && barRef.current && !barRef.current.contains(e.target)) setMenu(""); };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onDown);
    return () => { document.removeEventListener("keydown", onKey); document.removeEventListener("mousedown", onDown); };
  }, [menu, drawer]);

  /* GSAP entrance for KPI panels + cards on each tab; reduced-motion safe, cleaned up. */
  useEffect(() => {
    if (loading || !me?.user || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    let ctx; let cancelled = false;
    const t = setTimeout(() => {
      import("gsap").then(({ gsap }) => {
        if (cancelled || !mainRef.current) return;
        const targets = mainRef.current.querySelectorAll(".ck-kpi, .card");
        if (!targets.length) return;
        ctx = gsap.context(() => {
          gsap.fromTo(targets, { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: .55, stagger: .035, ease: "power3.out", clearProps: "transform,opacity" });
        }, mainRef);
      }).catch(() => {});
    }, 40);
    return () => { cancelled = true; clearTimeout(t); ctx?.revert(); };
  }, [tab, loading, me]);

  if (loading || !me?.user || me.user.role !== role) return <div className="mx-auto max-w-7xl px-4 py-16"><SkeletonCards /></div>;
  const user = me.user;
  const activeLabel = (NAV[role].find(([k]) => k === tab) || NAV[role][0])[1];
  const unread = notifs.data?.unread || 0;
  const searchHits = query.trim() ? NAV[role].filter(([, label]) => label.toLowerCase().includes(query.trim().toLowerCase())) : [];
  const logout = async () => {
    try { await api("/api/auth/logout", { method: "POST" }); toast("Signed out successfully."); router.push("/"); router.refresh(); }
    catch (e) { toast(e.message, "error"); }
  };
  const markAllRead = async () => {
    try { await api("/api/notifications", { method: "PATCH", body: JSON.stringify({ all: true }) }); toast("All notifications marked as read."); notifs.reload(); }
    catch (e) { toast(e.message, "error"); }
  };

  const sidebar = (
    <div className="flex h-full flex-col" style={{ background: "linear-gradient(175deg,#111111,#050505 70%)", border: `1px solid ${GOLD_BORDER}`, borderRadius: 2 }}>
      <div className="px-5 pb-5 pt-6" style={{ borderBottom: `1px solid ${GOLD_BORDER}` }}>
        <p className="flex items-center gap-2.5 text-[9px] font-bold uppercase" style={{ color: "#A98239", letterSpacing: ".32em", fontFamily: SPACE }}>
          <span className="flex h-8 w-8 items-center justify-center text-sm" style={{ background: "linear-gradient(135deg,#F4D184,#A98239)", color: "#050505", borderRadius: 2 }}><FontAwesomeIcon icon={faLeaf} /></span>
          Clean Karachi
        </p>
        <div className="mt-5 flex items-center gap-3">
          {user.avatar ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={user.avatar} alt="" className="h-12 w-12 shrink-0 object-cover" style={{ border: "1px solid rgba(214,173,85,.55)", borderRadius: 2 }} />
            : <span className="font-display flex h-12 w-12 shrink-0 items-center justify-center text-lg font-extrabold" style={{ background: "linear-gradient(135deg,#F4D184,#A98239)", color: "#050505", borderRadius: 2 }}>{user.name.slice(0, 1)}</span>}
          <div className="min-w-0">
            <p className="truncate font-bold" style={{ color: "#F8F8F8" }}>{user.name}</p>
            <p className="truncate text-xs" style={{ color: "#696969" }}>{user.email}</p>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <span className="badge badge-gold" style={{ borderRadius: 2 }}>{ROLE_LABELS[role]}</span>
          <span className="badge" style={{ borderRadius: 2 }}>{user.points} pts</span>
        </div>
      </div>
      <nav className="flex-1 overflow-y-auto px-3 py-4" aria-label="Dashboard">
        <p className="px-2 pb-2 text-[9px] font-bold uppercase" style={{ color: "#696969", letterSpacing: ".3em", fontFamily: SPACE }}>Console</p>
        <div className="space-y-1">
          {NAV[role].map(([key, label, icon], i) => {
            const active = tab === key;
            return (
              <Link key={key} href={`${base}?tab=${key}`} onClick={() => setDrawer(false)} aria-current={active ? "page" : undefined}
                className="group relative flex items-center gap-3 px-3 py-2.5 text-sm font-semibold transition"
                style={{
                  borderRadius: 2,
                  background: active ? "linear-gradient(90deg,rgba(214,173,85,.18),rgba(214,173,85,.03))" : "transparent",
                  color: active ? "#F4D184" : "#A1A1A1",
                }}>
                <span aria-hidden className="absolute left-0 top-0 h-full transition-all duration-300"
                  style={{ width: active ? 3 : 0, background: "linear-gradient(180deg,#F4D184,#A98239)" }} />
                <FontAwesomeIcon icon={icon} className="w-4 shrink-0 transition group-hover:text-[#F4D184]" style={{ color: active ? "#F4D184" : "#A98239" }} />
                <span className="min-w-0 flex-1 truncate">{label}</span>
                <span className="text-[9px] font-bold" style={{ color: active ? "#D6AD55" : "#3f3f3f", fontFamily: SPACE }}>{String(i + 1).padStart(2, "0")}</span>
              </Link>
            );
          })}
        </div>
      </nav>
      <div className="px-5 py-4" style={{ borderTop: `1px solid ${GOLD_BORDER}` }}>
        <p className="text-[9px] font-bold uppercase" style={{ color: "#696969", letterSpacing: ".26em", fontFamily: SPACE }}>Report · Respond · Restore</p>
      </div>
    </div>
  );

  const searchBox = (id) => (
    <div className="relative min-w-0 flex-1 sm:max-w-xs">
      <FontAwesomeIcon icon={faMagnifyingGlass} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm" style={{ color: "#696969" }} />
      <input id={id} value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search this console…"
        className="input !py-2.5 !pl-10 text-sm" style={{ borderRadius: 2 }} aria-label="Search dashboard sections" />
      {query.trim() && (
        <div className="absolute left-0 right-0 top-full z-40 mt-2 overflow-hidden" style={{ background: "#111111", border: "1px solid rgba(214,173,85,.35)", borderRadius: 2, boxShadow: "0 30px 60px -20px rgba(0,0,0,.9)" }}>
          {searchHits.length ? searchHits.map(([key, label, icon]) => (
            <Link key={key} href={`${base}?tab=${key}`} onClick={() => setQuery("")}
              className="flex items-center gap-3 px-4 py-3 text-sm font-semibold transition hover:bg-[rgba(214,173,85,.1)]" style={{ color: "#F8F8F8", borderBottom: `1px solid ${GOLD_BORDER}` }}>
              <FontAwesomeIcon icon={icon} style={{ color: "#D6AD55" }} />{label}
            </Link>
          )) : <p className="px-4 py-3 text-sm" style={{ color: "#A1A1A1" }}>No section matches “{query}”.</p>}
        </div>
      )}
    </div>
  );

  return (
    <div className="mx-auto grid w-full max-w-[1440px] grid-cols-[minmax(0,1fr)] gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[272px_minmax(0,1fr)] lg:gap-8 lg:py-10" style={{ color: "#F8F8F8" }}>
      <aside className="hidden min-w-0 lg:sticky lg:top-24 lg:block lg:max-h-[calc(100dvh-120px)] lg:self-start">{sidebar}</aside>

      {/* Mobile drawer */}
      {drawer && (
        <div className="fixed inset-0 z-[160] lg:hidden" role="dialog" aria-modal="true" aria-label="Dashboard menu">
          <div className="absolute inset-0" style={{ background: "rgba(5,5,5,.82)", backdropFilter: "blur(5px)" }} onClick={() => setDrawer(false)} />
          <div className="absolute bottom-0 left-0 top-0 w-[min(86vw,320px)] overflow-y-auto p-3" style={{ background: "#050505" }}>
            <button aria-label="Close menu" onClick={() => setDrawer(false)}
              className="mb-3 flex h-10 w-10 items-center justify-center" style={{ color: "#F4D184", border: `1px solid ${GOLD_BORDER}`, borderRadius: 2, background: "#111111" }}>
              <FontAwesomeIcon icon={faXmark} />
            </button>
            {sidebar}
          </div>
        </div>
      )}

      <div className="min-w-0">
        {/* Premium topbar */}
        <div ref={barRef} className="sticky top-3 z-30 mb-7 px-4 py-3.5 sm:px-5"
          style={{ background: "rgba(10,10,10,.9)", border: `1px solid ${GOLD_BORDER}`, borderTop: "2px solid #D6AD55", borderRadius: 2, backdropFilter: "blur(10px)", boxShadow: "0 24px 55px -28px rgba(0,0,0,.9)" }}>
          <div className="flex items-center gap-3">
            <button aria-label="Open dashboard menu" onClick={() => setDrawer(true)}
              className="flex h-10 w-10 shrink-0 items-center justify-center lg:hidden" style={{ color: "#F4D184", border: `1px solid ${GOLD_BORDER}`, borderRadius: 2, background: "#111111" }}>
              <FontAwesomeIcon icon={faBars} />
            </button>
            <div className="min-w-0 flex-1 lg:flex-none">
              <p className="truncate text-[9px] font-bold uppercase" style={{ color: "#A98239", letterSpacing: ".3em", fontFamily: SPACE }}>{ROLE_LABELS[role]} Console</p>
              <p className="font-display truncate text-base font-extrabold uppercase tracking-tight">{activeLabel}</p>
            </div>
            <div className="hidden min-w-0 flex-1 justify-center sm:flex">{searchBox("ck-dash-search")}</div>
            <div className="relative shrink-0">
              <button aria-label={`Notifications${unread ? `, ${unread} unread` : ""}`} aria-expanded={menu === "bell"} onClick={() => setMenu(menu === "bell" ? "" : "bell")}
                className="relative flex h-10 w-10 items-center justify-center transition hover:text-[#F4D184]" style={{ color: "#A1A1A1", border: `1px solid ${GOLD_BORDER}`, borderRadius: 2, background: "#111111" }}>
                <FontAwesomeIcon icon={faBell} />
                {unread > 0 && <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center px-1 text-[10px] font-extrabold" style={{ background: "#D6AD55", color: "#050505", borderRadius: 2 }}>{unread > 99 ? "99+" : unread}</span>}
              </button>
              {menu === "bell" && (
                <div className="absolute right-0 top-full z-40 mt-2 w-[min(88vw,340px)] overflow-hidden" style={{ background: "#111111", border: "1px solid rgba(214,173,85,.35)", borderRadius: 2, boxShadow: "0 34px 70px -22px rgba(0,0,0,.92)" }}>
                  <div className="flex items-center justify-between px-4 py-3" style={{ borderBottom: `1px solid ${GOLD_BORDER}` }}>
                    <p className="text-[10px] font-bold uppercase" style={{ color: "#F4D184", letterSpacing: ".24em", fontFamily: SPACE }}>Notifications · {unread} unread</p>
                    {unread > 0 && <button onClick={markAllRead} className="text-xs font-semibold hover:underline" style={{ color: "#D6AD55" }}>Mark all read</button>}
                  </div>
                  {notifs.data?.items?.length ? notifs.data.items.slice(0, 5).map((n) => (
                    <Link key={n._id} href={n.link || `${base}?tab=notifications`} onClick={() => setMenu("")}
                      className="flex gap-3 px-4 py-3 transition hover:bg-[rgba(214,173,85,.07)]" style={{ borderBottom: `1px solid ${GOLD_BORDER}` }}>
                      <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full" style={{ background: n.read ? "#3f3f3f" : "#D6AD55" }} />
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-bold">{n.title}</span>
                        <span className="block truncate text-xs" style={{ color: "#A1A1A1" }}>{n.message}</span>
                        <span className="mt-0.5 block text-[11px]" style={{ color: "#696969" }}>{fmtDateTime(n.createdAt)}</span>
                      </span>
                    </Link>
                  )) : <p className="px-4 py-5 text-sm" style={{ color: "#A1A1A1" }}>No notifications yet.</p>}
                  <Link href={`${base}?tab=notifications`} onClick={() => setMenu("")} className="block px-4 py-3 text-center text-xs font-bold uppercase tracking-widest transition hover:text-[#F4D184]" style={{ color: "#D6AD55", fontFamily: SPACE }}>View all notifications</Link>
                </div>
              )}
            </div>
            <div className="relative shrink-0">
              <button aria-label="Profile menu" aria-expanded={menu === "profile"} onClick={() => setMenu(menu === "profile" ? "" : "profile")}
                className="flex items-center gap-2.5 py-1.5 pl-1.5 pr-2.5 transition hover:border-[#D6AD55]" style={{ border: `1px solid ${GOLD_BORDER}`, borderRadius: 2, background: "#111111" }}>
                {user.avatar ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={user.avatar} alt="" className="h-8 w-8 object-cover" style={{ borderRadius: 2 }} />
                  : <span className="font-display flex h-8 w-8 items-center justify-center text-sm font-extrabold" style={{ background: "linear-gradient(135deg,#F4D184,#A98239)", color: "#050505", borderRadius: 2 }}>{user.name.slice(0, 1)}</span>}
                <span className="hidden max-w-[120px] truncate text-sm font-bold md:block">{user.name}</span>
                <FontAwesomeIcon icon={faChevronDown} className="text-[10px]" style={{ color: "#A98239" }} />
              </button>
              {menu === "profile" && (
                <div className="absolute right-0 top-full z-40 mt-2 w-64 overflow-hidden" style={{ background: "#111111", border: "1px solid rgba(214,173,85,.35)", borderRadius: 2, boxShadow: "0 34px 70px -22px rgba(0,0,0,.92)" }}>
                  <div className="px-4 py-3.5" style={{ borderBottom: `1px solid ${GOLD_BORDER}` }}>
                    <p className="truncate font-bold">{user.name}</p>
                    <p className="truncate text-xs" style={{ color: "#696969" }}>{user.email}</p>
                    <span className="badge badge-gold mt-2.5" style={{ borderRadius: 2 }}>{ROLE_LABELS[role]}</span>
                  </div>
                  <Link href={`${base}?tab=profile`} onClick={() => setMenu("")} className="flex items-center gap-3 px-4 py-3 text-sm font-semibold transition hover:bg-[rgba(214,173,85,.08)]"><FontAwesomeIcon icon={faUser} style={{ color: "#D6AD55" }} />Profile &amp; Settings</Link>
                  <Link href="/" onClick={() => setMenu("")} className="flex items-center gap-3 px-4 py-3 text-sm font-semibold transition hover:bg-[rgba(214,173,85,.08)]" style={{ borderTop: `1px solid ${GOLD_BORDER}` }}><FontAwesomeIcon icon={faLeaf} style={{ color: "#D6AD55" }} />Back to public site</Link>
                  <button onClick={logout} className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm font-semibold transition hover:bg-[rgba(220,38,38,.08)]" style={{ borderTop: `1px solid ${GOLD_BORDER}`, color: "#F8F8F8" }}>
                    <FontAwesomeIcon icon={faRightFromBracket} style={{ color: "#DC2626" }} />Sign out
                  </button>
                </div>
              )}
            </div>
          </div>
          <div className="mt-3 flex sm:hidden">{searchBox("ck-dash-search-mobile")}</div>
        </div>

        <div ref={mainRef} className="min-w-0 fade-up" key={tab}>{children(tab, user)}</div>
      </div>
    </div>
  );
}

const StatCards = ({ items }) => (
  <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
    {items.map(([label, value, sub], i) => {
      const hero = i === 0;
      return (
        <div key={label} className="ck-kpi relative min-w-0 overflow-hidden p-5 sm:p-6"
          style={{
            borderRadius: 2,
            background: hero ? "linear-gradient(140deg,#F4D184,#D6AD55 58%,#A98239)" : i % 2 ? "linear-gradient(155deg,#191919,#0A0A0A)" : "linear-gradient(155deg,#111111,#0A0A0A)",
            border: `1px solid ${hero ? "rgba(244,209,132,.8)" : GOLD_BORDER}`,
            color: hero ? "#050505" : "#F8F8F8",
            boxShadow: hero ? "0 26px 55px -26px rgba(214,173,85,.65)" : "0 22px 45px -30px rgba(0,0,0,.9)",
          }}>
          <span aria-hidden className="absolute right-4 top-4 text-[10px] font-bold" style={{ color: hero ? "rgba(5,5,5,.55)" : "#3f3f3f", fontFamily: SPACE }}>{String(i + 1).padStart(2, "0")}</span>
          <span aria-hidden className="mb-4 block h-[2px] w-9" style={{ background: hero ? "#050505" : "linear-gradient(90deg,#F4D184,#A98239)" }} />
          <p className="break-words font-extrabold leading-none tracking-tight" style={{ fontFamily: SPACE, fontSize: "clamp(1.7rem,3.4vw,2.6rem)", color: hero ? "#050505" : "#F4D184" }}>{value ?? "—"}</p>
          <p className="mt-2.5 text-[11px] font-bold uppercase" style={{ letterSpacing: ".16em", color: hero ? "rgba(5,5,5,.78)" : "#F8F8F8", fontFamily: SPACE }}>{label}</p>
          {sub && <p className="mt-1 text-xs" style={{ color: hero ? "rgba(5,5,5,.62)" : "#696969" }}>{sub}</p>}
        </div>
      );
    })}
  </div>
);
const H = ({ children, sub }) => (
  <div className="mb-7 min-w-0">
    <p aria-hidden className="mb-2 flex items-center gap-3 text-[9px] font-bold uppercase" style={{ color: "#A98239", letterSpacing: ".32em", fontFamily: SPACE }}>
      <span className="inline-block h-px w-8" style={{ background: "#D6AD55" }} />Clean Karachi Console
    </p>
    <h1 className="font-display break-words text-3xl font-extrabold uppercase leading-[.98] tracking-tight sm:text-4xl" style={{ color: "#F8F8F8" }}>{children}</h1>
    {sub && <p className="mt-2.5 max-w-2xl text-sm leading-relaxed" style={{ color: "#A1A1A1" }}>{sub}</p>}
  </div>
);

function NotificationsTab() {
  const { data, loading, reload } = useFetch("/api/notifications");
  const toast = useToast();
  const mark = async (body, msg) => { await api("/api/notifications", { method: "PATCH", body: JSON.stringify(body) }); toast(msg); reload(); };
  return (<>
    <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
      <H sub={`${data?.unread || 0} unread`}>Notifications</H>
      <ActionButton className="btn-ghost" onClick={() => mark({ all: true }, "All notifications marked as read.")}>Mark All as Read</ActionButton>
    </div>
    {loading ? <SkeletonCards n={2} /> : data?.items?.length ? (
      <div className="space-y-3">{data.items.map((n) => (
        <div key={n._id} className={`card flex items-start gap-4 p-5 ${n.read ? "opacity-70" : "border-gold/40"}`}>
          <span className={`mt-1 h-2.5 w-2.5 shrink-0 rounded-full ${n.read ? "bg-mute" : "bg-gold"}`} />
          <div className="flex-1"><p className="font-bold">{n.title}</p><p className="mt-0.5 text-sm text-sub">{n.message}</p><p className="mt-1.5 text-xs text-mute">{fmtDateTime(n.createdAt)}</p></div>
          {!n.read && <ActionButton className="btn-ghost !px-3 !py-2 text-xs" onClick={() => mark({ id: n._id }, "Marked as read.")}>Mark read</ActionButton>}
          {n.link && <Link href={n.link} className="btn-ghost !px-3 !py-2 text-xs">Open</Link>}
        </div>
      ))}</div>
    ) : <EmptyState icon={faBell} title="No notifications yet" text="Report updates, assignments, campaign news and rewards will appear here." />}
  </>);
}

function ProfileTab({ user }) {
  const toast = useToast();
  const [form, setForm] = useState({ name: user.name, phone: user.phone || "", area: user.area || AREAS[0], avatar: user.avatar || "", notificationPrefs: user.notificationPrefs || { email: true, inApp: true } });
  const [pw, setPw] = useState({ currentPassword: "", newPassword: "" });
  const [busy, setBusy] = useState(false);
  const save = async (e) => { e.preventDefault(); setBusy(true); try { await api("/api/profile", { method: "PATCH", body: JSON.stringify(form) }); toast("Profile saved successfully."); } catch (err) { toast(err.message, "error"); } finally { setBusy(false); } };
  const changePw = async (e) => { e.preventDefault(); setBusy(true); try { const d = await api("/api/auth/change-password", { method: "POST", body: JSON.stringify(pw) }); toast(d.message); setPw({ currentPassword: "", newPassword: "" }); } catch (err) { toast(err.message, "error"); } finally { setBusy(false); } };
  return (<>
    <H sub="Profile picture, contact details, notification preferences and password.">Profile &amp; Settings</H>
    <div className="grid gap-6 lg:grid-cols-2">
      <form onSubmit={save} className="card space-y-4 border-t-2 border-t-[#D6AD55] p-6">
        <div className="flex items-center gap-4">
          {form.avatar ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={form.avatar} alt="Profile" className="h-20 w-20 rounded-sm border border-gold/50 object-cover" />
            : <span className="font-display flex h-20 w-20 items-center justify-center rounded-sm bg-gold text-3xl font-extrabold text-ink">{user.name.slice(0, 1)}</span>}
          <label className="btn-ghost cursor-pointer text-sm"><FontAwesomeIcon icon={faCamera} /> Upload Photo
            <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={async (e) => { const f = e.target.files[0]; if (!f) return; try { const url = await uploadImage(f); setForm({ ...form, avatar: url }); toast("Photo ready — press Save Profile to keep it."); } catch (err) { toast(err.message, "error"); } }} />
          </label>
        </div>
        <div><label className="label">Full name</label><input required className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
        <div><label className="label">Email (cannot be changed here)</label><input disabled className="input opacity-60" value={user.email} /></div>
        <div className="grid grid-cols-2 gap-3">
          <div><label className="label">Phone</label><input className="input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
          <div><label className="label">Area</label><select className="input" value={form.area} onChange={(e) => setForm({ ...form, area: e.target.value })}>{AREAS.map((a) => <option key={a}>{a}</option>)}</select></div>
        </div>
        <div className="space-y-2.5 rounded-sm border border-line bg-ink2 p-4">
          <p className="text-sm font-bold">Notification preferences</p>
          {[["inApp", "In-app notifications"], ["email", "Email notifications (when provider configured)"]].map(([k, label]) => (
            <label key={k} className="flex cursor-pointer items-center justify-between text-sm text-sub">{label}
              <input type="checkbox" className="h-5 w-5 accent-[#D6AD55]" checked={!!form.notificationPrefs[k]} onChange={(e) => setForm({ ...form, notificationPrefs: { ...form.notificationPrefs, [k]: e.target.checked } })} /></label>
          ))}
        </div>
        <button disabled={busy} className="btn-gold w-full justify-center">{busy ? <><FontAwesomeIcon icon={faSpinner} spin /> Saving…</> : "Save Profile"}</button>
      </form>
      <form onSubmit={changePw} className="card h-fit space-y-4 border-t-2 border-t-[#D6AD55] p-6">
        <h3 className="font-display text-lg font-bold">Change password</h3>
        <div><label className="label">Current password</label><input required type="password" autoComplete="current-password" className="input" value={pw.currentPassword} onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} /></div>
        <div><label className="label">New password (minimum 6 characters)</label><input required type="password" autoComplete="new-password" className="input" value={pw.newPassword} onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} /></div>
        <button disabled={busy} className="btn-ghost w-full justify-center">{busy ? <><FontAwesomeIcon icon={faSpinner} spin /> Updating…</> : "Update Password"}</button>
        <p className="text-xs leading-relaxed text-mute">Account role: {ROLE_LABELS[user.role]} · Email verified: {user.emailVerified ? "Yes" : "Pending"} · Reward points: {user.points}</p>
      </form>
    </div>
  </>);
}

function ReportDetailModal({ report, onClose }) {
  const { data, loading } = useFetch(report ? `/api/reports/${report._id}` : "/api/stats");
  if (!report) return null;
  return (
    <Modal open onClose={onClose} title={`${report.reportId} — ${report.title}`}>
      {loading ? <div className="skeleton h-48" /> : (
        <div className="space-y-4 text-sm">
          <div className="flex flex-wrap gap-2"><StatusBadge status={report.status} /><Badge>{report.category}</Badge><Badge>{report.area}</Badge><Badge>Severity: {report.severity}</Badge></div>
          <p className="leading-relaxed text-sub">{report.description}</p>
          {report.landmark && <p className="text-sub">Landmark: {report.landmark}</p>}
          {!!report.images?.length && <div className="grid grid-cols-3 gap-2">{report.images.map((src, i) => /* eslint-disable-next-line @next/next/no-img-element */ <img key={i} src={src} alt="Report evidence" className="h-24 w-full rounded-sm border border-line object-cover" />)}</div>}
          <div>
            <p className="mb-3 font-bold">Status timeline</p>
            <div className="space-y-3">
              {(data?.history || []).map((h, i) => (
                <div key={i} className="flex gap-3"><span className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-gold" />
                  <div><p className="font-semibold">{h.from ? `${h.from} → ` : ""}{h.to}</p>
                    <p className="text-xs text-mute">{fmtDateTime(h.createdAt)}{h.by ? ` · by ${h.by.name} (${ROLE_LABELS[h.by.role] || h.by.role})` : ""}{h.note ? ` · ${h.note}` : ""}</p></div></div>
              ))}
            </div>
          </div>
          {report.rejectionReason && <p className="rounded-sm border border-danger/40 bg-danger/10 px-4 py-3">Rejection reason: {report.rejectionReason}</p>}
          {report.resolutionNote && <p className="rounded-sm border border-gold/40 bg-gold/10 px-4 py-3">Resolution: {report.resolutionNote}</p>}
        </div>
      )}
    </Modal>
  );
}

function ReportsTable({ reports, actions }) {
  const [selected, setSelected] = useState(null);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const { sort, toggle, apply } = useSort("createdAt", -1);
  const statuses = useMemo(() => [...new Set((reports || []).map((r) => r.status).filter(Boolean))], [reports]);
  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = (reports || []).filter((r) =>
      (!statusFilter || r.status === statusFilter) &&
      (!q || [r.reportId, r.title, r.category, r.area, r.status, r.reporter?.name].join(" ").toLowerCase().includes(q)));
    return apply(filtered, {
      title: (r) => r.title || "", status: (r) => r.status || "",
      createdAt: (r) => new Date(r.createdAt || 0).getTime(),
    });
  }, [reports, query, statusFilter, sort]); // eslint-disable-line
  if (!reports?.length) return <EmptyState icon={faTrash} title="No reports here yet" text="Waste reports will appear here as soon as they are submitted." action={<Link href="/report-waste" className="btn-gold mt-5">Report Waste</Link>} />;
  return (<>
    <div className="mb-4 flex flex-wrap items-center gap-3">
      <div className="relative min-w-[200px] flex-1 sm:max-w-sm">
        <FontAwesomeIcon icon={faMagnifyingGlass} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm" style={{ color: "#696969" }} />
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Filter by ID, title, area, reporter…" className="input !py-2.5 !pl-10 text-sm" style={{ borderRadius: 2 }} aria-label="Filter reports" />
      </div>
      <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="input !w-auto !py-2.5 text-sm" style={{ borderRadius: 2 }} aria-label="Filter by status">
        <option value="">All statuses</option>
        {statuses.map((st) => <option key={st}>{st}</option>)}
      </select>
      <p className="text-xs font-bold uppercase tracking-widest" style={{ color: "#696969", fontFamily: SPACE }}>{shown.length} / {reports.length} reports</p>
    </div>
    <div className="card table-wrap" style={{ borderRadius: 2, borderTop: "2px solid #D6AD55" }}>
      <table className="tbl"><thead><tr>
        <SortTh label="Report" sortKey="title" sort={sort} onSort={toggle} />
        <th>Category / Area</th>
        <SortTh label="Status" sortKey="status" sort={sort} onSort={toggle} />
        <SortTh label="Submitted" sortKey="createdAt" sort={sort} onSort={toggle} />
        <th>Actions</th>
      </tr></thead>
        <tbody>{shown.length ? shown.map((r) => (
          <tr key={r._id}>
            <td><p className="font-bold" style={{ color: "#F4D184", fontFamily: SPACE }}>{r.reportId}</p><p className="max-w-[260px] truncate font-medium">{r.title}</p><p className="text-xs text-mute">Severity {r.severity}{r.reporter?.name ? ` · ${r.reporter.name}` : ""}</p></td>
            <td className="text-sub">{r.category}<span className="block text-xs text-mute">{r.area}</span></td>
            <td><StatusBadge status={r.status} /></td>
            <td className="text-sub">{fmtDate(r.createdAt)}</td>
            <td><div className="flex flex-wrap gap-1.5">
              <button onClick={() => setSelected(r)} className="btn-ghost !px-3 !py-1.5 text-xs" style={{ borderRadius: 2 }}>Details</button>
              {actions && actions(r)}
            </div></td>
          </tr>
        )) : (
          <tr><td colSpan={5} className="py-10 text-center text-sm" style={{ color: "#A1A1A1" }}>
            No reports match this filter. <button type="button" className="font-bold hover:underline" style={{ color: "#F4D184" }} onClick={() => { setQuery(""); setStatusFilter(""); }}>Clear filters</button>
          </td></tr>
        )}</tbody></table>
    </div>
    <ReportDetailModal report={selected} onClose={() => setSelected(null)} />
  </>);
}

/* ---------------- CITIZEN ---------------- */
function CitizenDashboard() {
  return <Shell role="citizen">{(tab, user) => <CitizenTab tab={tab} user={user} />}</Shell>;
}
function CitizenTab({ tab, user }) {
  const reports = useFetch("/api/reports?mine=1&limit=50");
  const rewards = useFetch("/api/rewards");
  const volunteer = useFetch("/api/volunteers");
  const collections = useFetch("/api/collection-requests");
  const items = reports.data?.items || [];
  if (tab === "notifications") return <NotificationsTab />;
  if (tab === "profile") return <ProfileTab user={user} />;
  if (tab === "reports") return (<><div className="mb-6 flex flex-wrap justify-between gap-3"><H sub="Track every status change with a full timeline.">My Reports</H><Link href="/report-waste" className="btn-gold h-fit"><FontAwesomeIcon icon={faPlus} /> New Report</Link></div>
    {reports.loading ? <SkeletonCards n={2} /> : <ReportsTable reports={items} />}</>);
  if (tab === "rewards") return (<><H sub="Points are awarded server-side only for verified contributions.">Rewards &amp; Badges</H>
    <StatCards items={[["Total Points", rewards.data?.points], ["This Month", rewards.data?.monthly], ["Badges Earned", rewards.data?.badges?.length || 0], ["Resolved Reports", items.filter((r) => r.status === "Resolved").length]]} />
    <div className="mt-6 grid gap-6 lg:grid-cols-2">
      <div className="card p-6"><h3 className="font-display mb-4 text-[13px] font-extrabold uppercase tracking-[0.16em] text-[#F4D184]">Achievement badges</h3>
        {rewards.data?.badges?.length ? rewards.data.badges.map((b) => <p key={b._id} className="mb-3 flex items-center gap-3"><FontAwesomeIcon icon={faAward} className="text-xl text-gold" /><span><b>{b.badge}</b><span className="block text-xs text-mute">{b.description}</span></span></p>)
          : <p className="text-sm text-mute">No badges yet. Earn 50 verified points for Eco Starter.</p>}</div>
      <div className="card p-6"><h3 className="font-display mb-4 text-[13px] font-extrabold uppercase tracking-[0.16em] text-[#F4D184]">Points history</h3>
        {rewards.data?.transactions?.length ? rewards.data.transactions.map((t) => <div key={t._id} className="flex justify-between border-b border-line py-2.5 text-sm last:border-0"><span>{t.reason}<span className="block text-xs text-mute">{fmtDate(t.createdAt)}</span></span><b className="text-gold">+{t.points}</b></div>)
          : <p className="text-sm text-mute">No transactions yet. A resolved report earns 50 points; verified campaign attendance earns 25.</p>}</div>
    </div></>);
  if (tab === "campaigns") return (<><H sub="Your volunteer profile, registrations and verified attendance.">Campaigns &amp; Volunteering</H>
    {volunteer.data?.profile ? <div className="card mb-6 p-5 text-sm text-sub">Volunteer profile active · Skills: {(volunteer.data.profile.skills || []).join(", ") || "—"} · Verified hours: {volunteer.data.profile.hoursVerified || 0} · <Link href="/volunteer" className="font-semibold text-gold">Update profile</Link></div>
      : <div className="card mb-6 flex flex-wrap items-center justify-between gap-3 p-5"><p className="text-sm text-sub">You have no volunteer profile yet.</p><Link href="/volunteer" className="btn-gold text-sm">Create Volunteer Profile</Link></div>}
    {volunteer.data?.participations?.length ? <div className="space-y-3">{volunteer.data.participations.map((p) => (
      <div key={p._id} className="card flex flex-wrap items-center gap-3 p-5"><div className="flex-1"><p className="font-bold">{p.campaign?.title}</p><p className="text-sm text-mute">{p.campaign?.type} · {fmtDate(p.campaign?.date)} · {p.campaign?.location}</p></div><StatusBadge status={p.status} /></div>
    ))}</div> : <EmptyState icon={faUsers} title="No campaign registrations yet" text="Join a cleanup or plantation campaign to start your verified contribution history." action={<Link href="/campaigns" className="btn-gold mt-5">Browse Campaigns</Link>} />}</>);
  if (tab === "collections") return (<><H sub="Scheduled waste collection requests you submitted.">Collection Requests</H>
    {collections.data?.items?.length ? <div className="space-y-3">{collections.data.items.map((c) => (
      <div key={c._id} className="card flex flex-wrap items-center gap-3 p-5"><div className="flex-1"><p className="font-bold">{c.material} collection — {c.area}</p><p className="text-sm text-mute">{c.quantityKg ? `${c.quantityKg} kg · ` : ""}Requested {fmtDate(c.createdAt)}{c.team?.name ? ` · Team: ${c.team.name}` : ""}</p></div><StatusBadge status={c.status} /></div>
    ))}</div> : <EmptyState icon={faTruckFast} title="No collection requests yet" text="Request a scheduled pickup for recyclables or bulk waste." action={<Link href="/waste-management" className="btn-gold mt-5">Request Collection</Link>} />}</>);
  return (<><H sub={`Assalam-o-Alaikum, ${user.name}. Here is your environmental activity.`}>Citizen Overview</H>
    <StatCards items={[["Total Reports", items.length], ["Pending Reports", items.filter((r) => !["Resolved", "Rejected"].includes(r.status)).length], ["Resolved Reports", items.filter((r) => r.status === "Resolved").length], ["Reward Points", user.points]]} />
    <div className="mt-6 flex flex-wrap gap-3"><Link href="/report-waste" className="btn-gold"><FontAwesomeIcon icon={faTrash} /> Report Waste</Link><Link href="/live-map" className="btn-ghost">Live Map</Link><Link href="/campaigns" className="btn-ghost">Join a Campaign</Link></div>
    <h3 className="font-display mb-4 mt-10 text-base font-extrabold uppercase tracking-[0.14em] text-[#F4D184]">Recent reports</h3>
    {reports.loading ? <SkeletonCards n={2} /> : <ReportsTable reports={items.slice(0, 5)} />}</>);
}

/* ---------------- COLLECTION TEAM ---------------- */
function TeamDashboard() { return <Shell role="collection_team">{(tab, user) => <TeamTab tab={tab} user={user} />}</Shell>; }
function TeamTab({ tab, user }) {
  const tasks = useFetch("/api/tasks?limit=100");
  const toast = useToast();
  const [evidenceFor, setEvidenceFor] = useState(null);
  const [form, setForm] = useState({ notes: "", quantityKg: "", disposalInfo: "", images: [] });
  const items = tasks.data?.items || [];
  const act = async (id, body, msg) => { await api(`/api/tasks/${id}`, { method: "PATCH", body: JSON.stringify(body) }); toast(msg); tasks.reload(); };
  if (tab === "notifications") return <NotificationsTab />;
  if (tab === "profile") return <ProfileTab user={user} />;
  if (tab === "performance") {
    const verified = items.filter((t) => t.status === "Verified");
    const kg = verified.reduce((s, t) => s + (t.quantityKg || 0), 0);
    const chart = ["Assigned", "In Progress", "Evidence Submitted", "Verified", "Returned"].map((s) => ({ name: s, value: items.filter((t) => t.status === s).length }));
    return (<><H sub="Verified performance from real task records.">Team Performance</H>
      <StatCards items={[["Total Tasks", items.length], ["Verified Complete", verified.length], ["Waste Collected", `${kg} kg`], ["Completion Rate", items.length ? `${Math.round(verified.length / items.length * 100)}%` : "—"]]} />
      <div className="card mt-6 p-6"><h3 className="font-display mb-4 text-[13px] font-extrabold uppercase tracking-[0.16em] text-[#F4D184]">Tasks by status</h3>
        <div className="h-72"><ResponsiveContainer width="100%" height="100%"><BarChart data={chart}><CartesianGrid stroke="rgba(214,173,85,.14)" /><XAxis dataKey="name" stroke="#696969" fontSize={11} /><YAxis stroke="#696969" fontSize={11} allowDecimals={false} /><Tooltip contentStyle={chartStyle} /><Bar dataKey="value" fill="#D6AD55" radius={[2, 2, 0, 0]} /></BarChart></ResponsiveContainer></div></div></>);
  }
  const shown = tab === "history" ? items.filter((t) => ["Verified", "Cancelled"].includes(t.status)) : items;
  return (<>
    <H sub={tab === "history" ? "Verified and completed task history." : "Tasks assigned to your team by Municipal Authority."}>{tab === "history" ? "Task History" : tab === "overview" ? "Collection Team Overview" : "Assigned Tasks"}</H>
    {tab === "overview" && <div className="mb-6"><StatCards items={[["Assigned", items.filter((t) => t.status === "Assigned").length], ["In Progress", items.filter((t) => t.status === "In Progress").length], ["Awaiting Verification", items.filter((t) => t.status === "Evidence Submitted").length], ["Verified Complete", items.filter((t) => t.status === "Verified").length]]} /></div>}
    {tasks.loading ? <SkeletonCards n={2} /> : shown.length ? (
      <div className="space-y-4">{shown.map((t) => (
        <article key={t._id} className="card p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div><p className="font-display text-lg font-bold">{t.title}</p>
              <p className="mt-1 text-sm text-sub">{t.report?.reportId} · {t.report?.area} · {t.report?.category} · Priority: <b className="text-goldbright">{t.priority}</b></p>
              <p className="mt-1.5 text-sm text-sub">{t.instructions}</p>
              <p className="mt-1.5 text-xs text-mute">Scheduled: {fmtDate(t.scheduledFor)} · Team: {t.team?.name}</p>
              {t.returnReason && <p className="mt-2 rounded-sm border border-warn/40 bg-warn/10 px-3 py-2 text-sm text-warn">Returned: {t.returnReason}</p>}
              {t.completionNotes && <p className="mt-2 text-sm text-sub">Notes: {t.completionNotes}{t.quantityKg ? ` · ${t.quantityKg} kg` : ""}{t.disposalInfo ? ` · Disposal: ${t.disposalInfo}` : ""}</p>}
            </div>
            <StatusBadge status={t.status} />
          </div>
          {t.report?.lat && <div className="mt-4"><MapView markers={[{ id: t._id, lat: t.report.lat, lng: t.report.lng, title: t.report.title, sub: t.report.area, kind: "report" }]} height={220} /></div>}
          <div className="mt-4 flex flex-wrap gap-2.5">
            {["Assigned", "Returned"].includes(t.status) && <ActionButton onClick={() => act(t._id, { action: "start" }, "Task started. Citizen notified.")}>Start Task</ActionButton>}
            {["In Progress", "Assigned", "Returned"].includes(t.status) && <button onClick={() => { setEvidenceFor(t); setForm({ notes: "", quantityKg: "", disposalInfo: "", images: [] }); }} className="btn-ghost"><FontAwesomeIcon icon={faCamera} /> Submit Evidence</button>}
            {t.status === "Evidence Submitted" && <span className="badge badge-gold !py-2">Evidence submitted — awaiting authority verification. Teams cannot verify their own evidence.</span>}
          </div>
        </article>
      ))}</div>
    ) : <EmptyState icon={faClipboardList} title="No tasks here" text="Assigned collection tasks will appear here with location, priority and instructions." />}
    <Modal open={!!evidenceFor} onClose={() => setEvidenceFor(null)} title={`Submit evidence — ${evidenceFor?.report?.reportId || ""}`}>
      <div className="space-y-4">
        <div><label className="label">After-photos * (at least one)</label>
          <label className="flex cursor-pointer flex-col items-center rounded-sm border border-dashed border-line bg-ink2 px-4 py-6 text-center hover:border-gold">
            <FontAwesomeIcon icon={faCamera} className="text-xl text-gold" /><span className="mt-2 text-sm font-semibold">Add evidence photos</span>
            <input type="file" accept="image/jpeg,image/png,image/webp" multiple className="hidden" onChange={async (e) => { for (const f of [...e.target.files].slice(0, 6)) { try { const url = await uploadImage(f); setForm((x) => ({ ...x, images: [...x.images, url] })); toast("Evidence photo added."); } catch (err) { toast(err.message, "error"); } } }} />
          </label>
          {!!form.images.length && <div className="mt-3 flex gap-2">{form.images.map((src, i) => /* eslint-disable-next-line @next/next/no-img-element */ <img key={i} src={src} alt="Evidence" className="h-16 w-16 rounded-sm border border-line object-cover" />)}</div>}
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div><label className="label">Measured quantity (kg)</label><input type="number" min="0" className="input" value={form.quantityKg} onChange={(e) => setForm({ ...form, quantityKg: e.target.value })} /></div>
          <div><label className="label">Disposal information</label><input className="input" placeholder="e.g. Taken to authorized landfill" value={form.disposalInfo} onChange={(e) => setForm({ ...form, disposalInfo: e.target.value })} /></div>
        </div>
        <div><label className="label">Completion notes</label><textarea rows={3} className="input" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="What was done at the site…" /></div>
        <ActionButton className="btn-gold w-full justify-center" onClick={async () => { await act(evidenceFor._id, { action: "evidence", notes: form.notes, images: form.images, quantityKg: form.quantityKg ? +form.quantityKg : undefined, disposalInfo: form.disposalInfo }, "Evidence submitted for authority verification."); setEvidenceFor(null); }}>Submit Evidence for Verification</ActionButton>
      </div>
    </Modal>
  </>);
}

/* ---------------- SHARED ADMIN/AUTHORITY PIECES ---------------- */
function AnalyticsTab() {
  const [filters, setFilters] = useState({ from: "", to: "", category: "", area: "" });
  const qs = new URLSearchParams(Object.fromEntries(Object.entries(filters).filter(([, v]) => v))).toString();
  const { data, loading } = useFetch(`/api/analytics${qs ? `?${qs}` : ""}`, [qs]);
  return (<>
    <div className="mb-6 flex flex-wrap items-center justify-between gap-3"><H sub="Real records only — filter by date, category and area.">Analytics &amp; Reporting</H>
      <a href={`/api/analytics?format=csv${qs ? `&${qs}` : ""}`} className="btn-gold h-fit"><FontAwesomeIcon icon={faDownload} /> Export CSV</a></div>
    <div className="card mb-6 grid border-t-2 border-t-[#D6AD55] gap-3 p-4 sm:grid-cols-2 lg:grid-cols-4">
      <div><label className="label">From</label><input type="date" className="input" value={filters.from} onChange={(e) => setFilters({ ...filters, from: e.target.value })} /></div>
      <div><label className="label">To</label><input type="date" className="input" value={filters.to} onChange={(e) => setFilters({ ...filters, to: e.target.value })} /></div>
      <div><label className="label">Category</label><select className="input" value={filters.category} onChange={(e) => setFilters({ ...filters, category: e.target.value })}><option value="">All categories</option>{REPORT_CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select></div>
      <div><label className="label">Area</label><select className="input" value={filters.area} onChange={(e) => setFilters({ ...filters, area: e.target.value })}><option value="">All areas</option>{AREAS.map((a) => <option key={a}>{a}</option>)}</select></div>
    </div>
    {loading || !data ? <SkeletonCards /> : (<>
      <StatCards items={[["Total Reports", data.total], ["Resolved", data.resolved], ["Resolution Rate", `${data.resolutionRate}%`], ["Campaigns", data.campaigns], ["Verified Attendance", data.attendedParticipants], ["Volunteers", data.volunteers]]} />
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="card p-6"><h3 className="font-display mb-4 text-[13px] font-extrabold uppercase tracking-[0.16em] text-[#F4D184]">Complaint trend (monthly)</h3>
          <div className="h-64"><ResponsiveContainer width="100%" height="100%"><LineChart data={data.trend}><CartesianGrid stroke="rgba(214,173,85,.14)" /><XAxis dataKey="month" stroke="#696969" fontSize={11} /><YAxis stroke="#696969" fontSize={11} allowDecimals={false} /><Tooltip contentStyle={chartStyle} /><Legend /><Line type="monotone" dataKey="reports" stroke="#D6AD55" strokeWidth={2.5} /><Line type="monotone" dataKey="resolved" stroke="#A1A1A1" strokeWidth={2} /></LineChart></ResponsiveContainer></div></div>
        <div className="card p-6"><h3 className="font-display mb-4 text-[13px] font-extrabold uppercase tracking-[0.16em] text-[#F4D184]">Reports by status</h3>
          <div className="h-64"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={data.byStatus} dataKey="value" nameKey="name" outerRadius={85} label={{ fill: "#A1A1A1", fontSize: 11 }}>{data.byStatus.map((_, i) => <Cell key={i} fill={GOLD_SHADES[i % GOLD_SHADES.length]} />)}</Pie><Tooltip contentStyle={chartStyle} /></PieChart></ResponsiveContainer></div></div>
        <div className="card p-6"><h3 className="font-display mb-4 text-[13px] font-extrabold uppercase tracking-[0.16em] text-[#F4D184]">Waste categories</h3>
          <div className="h-64"><ResponsiveContainer width="100%" height="100%"><BarChart data={data.byCategory} layout="vertical"><CartesianGrid stroke="rgba(214,173,85,.14)" /><XAxis type="number" stroke="#696969" fontSize={11} allowDecimals={false} /><YAxis type="category" dataKey="name" stroke="#696969" fontSize={10} width={130} /><Tooltip contentStyle={chartStyle} /><Bar dataKey="value" fill="#D6AD55" radius={[0, 2, 2, 0]} /></BarChart></ResponsiveContainer></div></div>
        <div className="card p-6"><h3 className="font-display mb-4 text-[13px] font-extrabold uppercase tracking-[0.16em] text-[#F4D184]">Area-wise reporting</h3>
          <div className="h-64"><ResponsiveContainer width="100%" height="100%"><BarChart data={data.byArea}><CartesianGrid stroke="rgba(214,173,85,.14)" /><XAxis dataKey="name" stroke="#696969" fontSize={10} interval={0} angle={-25} textAnchor="end" height={60} /><YAxis stroke="#696969" fontSize={11} allowDecimals={false} /><Tooltip contentStyle={chartStyle} /><Bar dataKey="value" fill="#F4D184" radius={[2, 2, 0, 0]} /></BarChart></ResponsiveContainer></div></div>
        <div className="card p-6"><h3 className="font-display mb-4 text-[13px] font-extrabold uppercase tracking-[0.16em] text-[#F4D184]">Collection team performance</h3>
          {data.teamPerf.length ? <div className="h-64"><ResponsiveContainer width="100%" height="100%"><BarChart data={data.teamPerf}><CartesianGrid stroke="rgba(214,173,85,.14)" /><XAxis dataKey="name" stroke="#696969" fontSize={10} /><YAxis stroke="#696969" fontSize={11} allowDecimals={false} /><Tooltip contentStyle={chartStyle} /><Legend /><Bar dataKey="total" fill="#696969" radius={[2, 2, 0, 0]} /><Bar dataKey="verified" fill="#D6AD55" radius={[2, 2, 0, 0]} /></BarChart></ResponsiveContainer></div>
            : <p className="text-sm text-mute">No collection teams yet.</p>}</div>
        <div className="card p-6"><h3 className="font-display mb-4 text-[13px] font-extrabold uppercase tracking-[0.16em] text-[#F4D184]">Stored environmental readings</h3>
          {data.readings.length ? <div className="h-64"><ResponsiveContainer width="100%" height="100%"><LineChart data={data.readings}><CartesianGrid stroke="rgba(214,173,85,.14)" /><XAxis dataKey="time" stroke="#696969" fontSize={10} /><YAxis stroke="#696969" fontSize={11} /><Tooltip contentStyle={chartStyle} /><Legend /><Line type="monotone" dataKey="temperature" stroke="#D6AD55" strokeWidth={2} dot={false} name="Temp °C" /><Line type="monotone" dataKey="pm25" stroke="#A1A1A1" strokeWidth={2} dot={false} name="PM2.5" /><Line type="monotone" dataKey="usAqi" stroke="#A98239" strokeWidth={2} dot={false} name="US AQI" /></LineChart></ResponsiveContainer></div>
            : <p className="text-sm text-mute">No stored readings yet. Readings are stored whenever live Open-Meteo data is fetched.</p>}</div>
      </div>
    </>)}
  </>);
}

function TeamsTab({ canManage }) {
  const { data, loading, reload } = useFetch("/api/teams");
  const toast = useToast();
  const [form, setForm] = useState({ name: "", area: AREAS[0], phone: "", vehicle: "", leaderEmail: "" });
  const [busy, setBusy] = useState(false);
  const create = async (e) => { e.preventDefault(); setBusy(true); try { await api("/api/teams", { method: "POST", body: JSON.stringify(form) }); toast("Collection team created."); setForm({ name: "", area: AREAS[0], phone: "", vehicle: "", leaderEmail: "" }); reload(); } catch (err) { toast(err.message, "error"); } finally { setBusy(false); } };
  return (<>
    <H sub="Authorized collection teams, members and verified performance.">Collection Teams</H>
    {canManage && <form onSubmit={create} className="card mb-6 grid border-t-2 border-t-[#D6AD55] gap-3 p-5 sm:grid-cols-2 lg:grid-cols-3">
      <input required className="input" placeholder="Team name *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
      <select className="input" value={form.area} onChange={(e) => setForm({ ...form, area: e.target.value })}>{AREAS.map((a) => <option key={a}>{a}</option>)}</select>
      <input className="input" placeholder="Leader email (registered user)" value={form.leaderEmail} onChange={(e) => setForm({ ...form, leaderEmail: e.target.value })} />
      <input className="input" placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
      <input className="input" placeholder="Vehicle" value={form.vehicle} onChange={(e) => setForm({ ...form, vehicle: e.target.value })} />
      <button disabled={busy} className="btn-gold justify-center">{busy ? <><FontAwesomeIcon icon={faSpinner} spin /> Creating…</> : <><FontAwesomeIcon icon={faPlus} /> Create Team</>}</button>
    </form>}
    {loading ? <SkeletonCards /> : data?.items?.length ? (
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{data.items.map((t) => (
        <article key={t._id} className="card card-hover p-6">
          <div className="flex items-start justify-between gap-2"><h3 className="font-display font-bold">{t.name}</h3><StatusBadge status={t.isActive ? "Active" : "Cancelled"} /></div>
          <p className="mt-2 text-sm text-sub">{t.area}{t.vehicle ? ` · ${t.vehicle}` : ""}</p>
          <p className="mt-1.5 text-sm text-sub">Leader: {t.leader?.name || "—"} · Members: {t.members?.length || 0}</p>
          <p className="mt-1.5 text-sm text-sub">Tasks: {t.totalTasks} · Verified: <b className="text-goldbright">{t.verifiedTasks}</b></p>
          {canManage && <ActionButton className="btn-ghost mt-4 text-sm" confirm={t.isActive ? "Deactivate team?" : "Reactivate team?"} onClick={async () => { await api("/api/teams", { method: "PATCH", body: JSON.stringify({ id: t._id, isActive: !t.isActive }) }); toast(t.isActive ? "Team deactivated." : "Team reactivated."); reload(); }}>{t.isActive ? "Deactivate" : "Reactivate"}</ActionButton>}
        </article>
      ))}</div>
    ) : <EmptyState icon={faTruckFast} title="No collection teams yet" text="Create the first authorized team above." />}
  </>);
}

function OrganizationsTab({ canVerify }) {
  const { data, loading, reload } = useFetch("/api/organizations?all=1");
  const toast = useToast();
  const setStatus = async (org, verificationStatus) => { await api("/api/organizations", { method: "PATCH", body: JSON.stringify({ id: org._id, verificationStatus }) }); toast(`${org.name} is now ${verificationStatus}.`); reload(); };
  return (<>
    <H sub="Only verified organizations can create campaigns and initiatives.">Environmental Organizations</H>
    {loading ? <SkeletonCards /> : data?.items?.length ? (
      <div className="space-y-4">{data.items.map((o) => (
        <article key={o._id} className="card flex flex-wrap items-center gap-4 p-6">
          <div className="min-w-[220px] flex-1"><p className="font-display text-lg font-bold">{o.name}</p>
            <p className="mt-1 text-sm text-sub">{o.type || "Organization"} · {o.area || "Karachi"} · {o.email}</p>
            {o.description && <p className="mt-1.5 line-clamp-2 text-sm text-sub">{o.description}</p>}</div>
          <StatusBadge status={o.verificationStatus} />
          {canVerify && o.verificationStatus !== "Verified" && <ActionButton onClick={() => setStatus(o, "Verified")}>Verify</ActionButton>}
          {canVerify && o.verificationStatus === "Pending" && <ActionButton className="btn-ghost" confirm="Reject organization?" onClick={() => setStatus(o, "Rejected")}>Reject</ActionButton>}
          {canVerify && o.verificationStatus === "Verified" && <ActionButton className="btn-ghost" confirm="Remove verification?" onClick={() => setStatus(o, "Pending")}>Unverify</ActionButton>}
        </article>
      ))}</div>
    ) : <EmptyState icon={faSitemap} title="No organizations registered yet" text="Organizations register publicly and appear here for verification." />}
  </>);
}

function CampaignsManageTab({ mineOnly }) {
  const { data, loading, reload } = useFetch(mineOnly ? "/api/campaigns?mine=1&limit=50" : "/api/campaigns?limit=50");
  const toast = useToast();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: "", type: CAMPAIGN_TYPES[0], description: "", location: "", area: AREAS[0], date: "", capacity: "", targetTrees: "" });
  const [busy, setBusy] = useState(false);
  const [participantsFor, setParticipantsFor] = useState(null);
  const act = async (id, action, msg, extra = {}) => { await api(`/api/campaigns/${id}`, { method: "PATCH", body: JSON.stringify({ action, ...extra }) }); toast(msg); reload(); };
  const create = async (e) => {
    e.preventDefault(); setBusy(true);
    try {
      const d = await api("/api/campaigns", { method: "POST", body: JSON.stringify({ ...form, capacity: form.capacity ? +form.capacity : undefined, targetTrees: form.targetTrees ? +form.targetTrees : undefined }) });
      toast(d.campaign.status === "Approved" ? "Campaign created and approved." : "Campaign submitted for authority approval.");
      setShowForm(false); reload();
    } catch (err) { toast(err.message, "error"); } finally { setBusy(false); }
  };
  const generateDesc = async () => {
    if (!form.title) return toast("Enter a campaign title first.", "error");
    try { const d = await api("/api/ai/suggest", { method: "POST", body: JSON.stringify({ kind: "campaign", text: `${form.title} (${form.type}) in ${form.area}` }) }); setForm({ ...form, description: d.description }); toast("EcoAI description generated — review before saving."); }
    catch (err) { toast(err.message, "error"); }
  };
  return (<>
    <div className="mb-6 flex flex-wrap justify-between gap-3"><H sub={mineOnly ? "Create campaigns, track volunteers and verify attendance." : "Approve organization campaigns and monitor participation."}>{mineOnly ? "My Campaigns" : "Campaign Management"}</H>
      <button onClick={() => setShowForm(!showForm)} className="btn-gold h-fit"><FontAwesomeIcon icon={faPlus} /> New Campaign</button></div>
    {showForm && <form onSubmit={create} className="card mb-6 grid border-t-2 border-t-[#D6AD55] gap-3 p-5 sm:grid-cols-2">
      <input required className="input" placeholder="Campaign title *" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
      <select className="input" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>{CAMPAIGN_TYPES.map((t) => <option key={t}>{t}</option>)}</select>
      <div className="sm:col-span-2"><textarea required rows={3} className="input" placeholder="Description *" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        <button type="button" onClick={generateDesc} className="mt-1.5 text-sm font-semibold text-gold hover:text-goldbright"><FontAwesomeIcon icon={faLeaf} className="mr-1.5" />Generate with EcoAI</button></div>
      <input required className="input" placeholder="Event location *" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
      <select className="input" value={form.area} onChange={(e) => setForm({ ...form, area: e.target.value })}>{AREAS.map((a) => <option key={a}>{a}</option>)}</select>
      <input required type="date" className="input" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
      <input type="number" min="1" className="input" placeholder="Capacity" value={form.capacity} onChange={(e) => setForm({ ...form, capacity: e.target.value })} />
      <input type="number" min="0" className="input" placeholder="Target trees (plantation only)" value={form.targetTrees} onChange={(e) => setForm({ ...form, targetTrees: e.target.value })} />
      <button disabled={busy} className="btn-gold justify-center">{busy ? <><FontAwesomeIcon icon={faSpinner} spin /> Creating…</> : "Create Campaign"}</button>
    </form>}
    {loading ? <SkeletonCards n={2} /> : data?.items?.length ? (
      <div className="space-y-4">{data.items.map((c) => (
        <article key={c._id} className="card p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-[240px] flex-1"><p className="font-display text-lg font-bold">{c.title}</p>
              <p className="mt-1 text-sm text-sub">{c.type} · {fmtDate(c.date)} · {c.location} · {c.participants} registered</p>
              <p className="mt-1.5 line-clamp-2 text-sm text-sub">{c.description}</p></div>
            <StatusBadge status={c.status} />
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {c.status === "Pending Approval" && !mineOnly && <><ActionButton onClick={() => act(c._id, "approve", "Campaign approved and now public.")}>Approve</ActionButton>
              <ActionButton className="btn-ghost" confirm="Reject campaign?" onClick={() => act(c._id, "reject", "Campaign rejected.")}>Reject</ActionButton></>}
            <button onClick={() => setParticipantsFor(c)} className="btn-ghost text-sm">Participants &amp; Attendance</button>
            <ActionButton className="btn-ghost text-sm" onClick={async () => { const note = prompt("Progress update text:"); if (note) await act(c._id, "progress", "Progress update published.", { note }); }}>Add Progress</ActionButton>
            {["Approved", "Ongoing"].includes(c.status) && <ActionButton className="btn-ghost text-sm" confirm="Mark completed?" onClick={() => act(c._id, "complete", "Campaign marked completed.")}>Complete</ActionButton>}
            <Link href={`/campaigns/${c._id}`} className="btn-ghost text-sm">Public Page</Link>
          </div>
        </article>
      ))}</div>
    ) : <EmptyState icon={faUsers} title="No campaigns yet" text="Create the first campaign with the button above." />}
    <ParticipantsModal campaign={participantsFor} onClose={() => setParticipantsFor(null)} />
  </>);
}
function ParticipantsModal({ campaign, onClose }) {
  const { data, loading, reload } = useFetch(campaign ? `/api/campaigns/${campaign._id}` : "/api/stats");
  const toast = useToast();
  if (!campaign) return null;
  const attend = async (p, attended) => { await api(`/api/campaigns/${campaign._id}`, { method: "PATCH", body: JSON.stringify({ action: "attendance", participantId: p._id, attended }) }); toast(attended ? "Attendance verified — 25 points awarded." : "Marked absent."); reload(); };
  return (
    <Modal open onClose={onClose} title={`Participants — ${campaign.title}`}>
      {loading ? <div className="skeleton h-40" /> : data?.participants?.length ? (
        <div className="space-y-3">{data.participants.map((p) => (
          <div key={p._id} className="flex flex-wrap items-center gap-3 rounded-sm border border-line bg-ink2 px-4 py-3">
            <div className="flex-1"><p className="font-bold">{p.user?.name}</p><p className="text-xs text-mute">{p.user?.area || "Karachi"}</p></div>
            <StatusBadge status={p.status} />
            {p.status === "Registered" && <><ActionButton className="btn-gold !px-3 !py-1.5 text-xs" onClick={() => attend(p, true)}>Verify Attendance</ActionButton>
              <ActionButton className="btn-ghost !px-3 !py-1.5 text-xs" onClick={() => attend(p, false)}>Absent</ActionButton></>}
          </div>
        ))}</div>
      ) : <p className="text-sm text-mute">No participants registered yet.</p>}
    </Modal>
  );
}

function VolunteersTab() {
  const { data, loading } = useFetch("/api/volunteers?all=1");
  const [query, setQuery] = useState("");
  const { sort, toggle, apply } = useSort("hours", -1);
  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = (data?.items || []).filter((v) => !q || [v.user?.name, v.user?.email, v.area, (v.skills || []).join(" ")].join(" ").toLowerCase().includes(q));
    return apply(filtered, {
      name: (v) => v.user?.name || "", hours: (v) => v.hoursVerified || 0, points: (v) => v.user?.points || 0,
    });
  }, [data, query, sort]); // eslint-disable-line
  return (<><H sub="Registered volunteers, skills and verified hours.">Volunteer Management</H>
    {loading ? <SkeletonCards n={2} /> : data?.items?.length ? (<>
      <div className="relative mb-4 max-w-sm">
        <FontAwesomeIcon icon={faMagnifyingGlass} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm" style={{ color: "#696969" }} />
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Filter volunteers…" className="input !py-2.5 !pl-10 text-sm" style={{ borderRadius: 2 }} aria-label="Filter volunteers" />
      </div>
      <div className="card table-wrap" style={{ borderRadius: 2, borderTop: "2px solid #D6AD55" }}><table className="tbl"><thead><tr>
        <SortTh label="Volunteer" sortKey="name" sort={sort} onSort={toggle} />
        <th>Area</th><th>Skills</th><th>Availability</th>
        <SortTh label="Verified Hours" sortKey="hours" sort={sort} onSort={toggle} />
        <SortTh label="Points" sortKey="points" sort={sort} onSort={toggle} />
      </tr></thead>
        <tbody>{shown.length ? shown.map((v) => <tr key={v._id}><td><b>{v.user?.name}</b><span className="block text-xs text-mute">{v.user?.email}</span></td><td className="text-sub">{v.area || v.user?.area}</td><td className="text-sub">{(v.skills || []).join(", ") || "—"}</td><td className="text-sub">{v.availability || "—"}</td><td style={{ fontFamily: SPACE }}>{v.hoursVerified || 0}</td><td className="font-bold" style={{ color: "#F4D184", fontFamily: SPACE }}>{v.user?.points || 0}</td></tr>)
          : <tr><td colSpan={6} className="py-10 text-center text-sm" style={{ color: "#A1A1A1" }}>No volunteers match this filter.</td></tr>}</tbody></table></div>
    </>) : <EmptyState icon={faHandHoldingHeart} title="No volunteers registered yet" text="Citizens create volunteer profiles from the Volunteer page." />}</>);
}

function CollectionsManageTab() {
  const { data, loading, reload } = useFetch("/api/collection-requests");
  const teams = useFetch("/api/teams");
  const toast = useToast();
  const update = async (c, status, teamId) => { await api("/api/collection-requests", { method: "PATCH", body: JSON.stringify({ id: c._id, status, teamId }) }); toast(`Collection request ${status.toLowerCase()}. Citizen notified.`); reload(); };
  return (<><H sub="Citizen collection requests — schedule, assign and complete.">Collection Requests</H>
    {loading ? <SkeletonCards n={2} /> : data?.items?.length ? (
      <div className="space-y-3">{data.items.map((c) => (
        <div key={c._id} className="card flex flex-wrap items-center gap-3 p-5">
          <div className="min-w-[220px] flex-1"><p className="font-bold">{c.material} — {c.area}</p>
            <p className="text-sm text-mute">{c.user?.name} · {c.quantityKg ? `${c.quantityKg} kg · ` : ""}{fmtDate(c.createdAt)}{c.team?.name ? ` · ${c.team.name}` : ""}</p></div>
          <StatusBadge status={c.status} />
          {c.status === "Requested" && <ActionButton onClick={() => update(c, "Scheduled")}>Schedule</ActionButton>}
          {["Requested", "Scheduled"].includes(c.status) && (
            <select className="input !w-52" defaultValue="" onChange={(e) => e.target.value && update(c, "Assigned", e.target.value)} aria-label="Assign team">
              <option value="">Assign team…</option>{(teams.data?.items || []).filter((t) => t.isActive).map((t) => <option key={t._id} value={t._id}>{t.name}</option>)}
            </select>)}
          {c.status === "Assigned" && <ActionButton onClick={() => update(c, "Completed")}>Mark Completed</ActionButton>}
        </div>
      ))}</div>
    ) : <EmptyState icon={faTruckFast} title="No collection requests" text="Citizen collection requests will appear here." />}</>);
}

/* ---------------- AUTHORITY ---------------- */
function AuthorityDashboard() { return <Shell role="municipal_authority">{(tab, user) => <AuthorityTab tab={tab} user={user} />}</Shell>; }
function AuthorityTab({ tab, user }) {
  const reports = useFetch("/api/reports?limit=100");
  const teams = useFetch("/api/teams");
  const stats = useFetch("/api/stats");
  const toast = useToast();
  const [assignFor, setAssignFor] = useState(null);
  const [assignForm, setAssignForm] = useState({ teamId: "", priority: "Normal", note: "" });
  const items = reports.data?.items || [];
  const act = async (r, action, msg, extra = {}) => { await api(`/api/reports/${r._id}`, { method: "PATCH", body: JSON.stringify({ action, ...extra }) }); toast(msg); reports.reload(); };
  if (tab === "notifications") return <NotificationsTab />;
  if (tab === "profile") return <ProfileTab user={user} />;
  if (tab === "teams") return <TeamsTab canManage />;
  if (tab === "organizations") return <OrganizationsTab canVerify />;
  if (tab === "campaigns") return <CampaignsManageTab />;
  if (tab === "volunteers") return <VolunteersTab />;
  if (tab === "collections") return <CollectionsManageTab />;
  if (tab === "analytics") return <AnalyticsTab />;
  if (tab === "verify") {
    const pending = items.filter((r) => r.status === "Awaiting Verification");
    return (<><H sub="Review collection evidence. Teams cannot verify their own work — only you can resolve a report.">Verify Evidence</H>
      {reports.loading ? <SkeletonCards n={2} /> : pending.length ? <ReportsTable reports={pending} actions={(r) => (<>
        <ActionButton className="btn-gold !px-3 !py-1.5 text-xs" confirm="Verify & resolve?" onClick={() => act(r, "verify", `Report ${r.reportId} verified and resolved. Citizen notified + 50 points.`)}>Verify &amp; Resolve</ActionButton>
        <ActionButton className="btn-ghost !px-3 !py-1.5 text-xs" onClick={async () => { const note = prompt("Reason for returning (more evidence needed):"); if (note) await act(r, "return", "Returned to team for more evidence.", { note }); }}>Return</ActionButton>
      </>)} /> : <EmptyState icon={faCircleCheck} title="Nothing awaiting verification" text="When collection teams submit evidence, reports appear here for your verification." />}</>);
  }
  if (tab === "reports" || tab === "overview") {
    const shown = tab === "overview" ? items.slice(0, 6) : items;
    return (<>
      <H sub="Review, approve, assign and resolve Karachi's waste reports.">{tab === "overview" ? "Municipal Authority Overview" : "Incoming Reports"}</H>
      {tab === "overview" && <div className="mb-6"><StatCards items={[["Total Reports", stats.data?.totalReports], ["Open Reports", stats.data?.pending], ["Resolved", stats.data?.resolved], ["Resolution Rate", stats.data ? `${stats.data.resolutionRate}%` : "—"]]} /></div>}
      {reports.loading ? <SkeletonCards n={2} /> : <ReportsTable reports={shown} actions={(r) => (<>
        {r.status === "Submitted" && <ActionButton className="btn-ghost !px-3 !py-1.5 text-xs" onClick={() => act(r, "review", "Report moved to Under Review.")}>Review</ActionButton>}
        {["Submitted", "Under Review"].includes(r.status) && <ActionButton className="btn-gold !px-3 !py-1.5 text-xs" onClick={() => act(r, "approve", "Report approved. Now assign a team.")}>Approve</ActionButton>}
        {["Submitted", "Under Review", "Approved"].includes(r.status) && <ActionButton className="btn-ghost !px-3 !py-1.5 text-xs" onClick={async () => { const note = prompt("Rejection reason (shown to citizen):"); if (note) await act(r, "reject", "Report rejected with reason.", { note }); }}>Reject</ActionButton>}
        {["Approved", "Assigned"].includes(r.status) && <button onClick={() => { setAssignFor(r); setAssignForm({ teamId: teams.data?.items?.[0]?._id || "", priority: "Normal", note: "" }); }} className="btn-gold !px-3 !py-1.5 text-xs">Assign Team</button>}
        {r.status === "Awaiting Verification" && <ActionButton className="btn-gold !px-3 !py-1.5 text-xs" confirm="Verify & resolve?" onClick={() => act(r, "verify", `Report ${r.reportId} resolved.`)}>Verify &amp; Resolve</ActionButton>}
      </>)} />}
      <Modal open={!!assignFor} onClose={() => setAssignFor(null)} title={`Assign team — ${assignFor?.reportId || ""}`}>
        <div className="space-y-4">
          <div><label className="label">Collection team</label>
            <select className="input" value={assignForm.teamId} onChange={(e) => setAssignForm({ ...assignForm, teamId: e.target.value })}>
              <option value="">Select team…</option>
              {(teams.data?.items || []).filter((t) => t.isActive).map((t) => <option key={t._id} value={t._id}>{t.name} ({t.area})</option>)}
            </select></div>
          <div><label className="label">Priority</label>
            <select className="input" value={assignForm.priority} onChange={(e) => setAssignForm({ ...assignForm, priority: e.target.value })}>{["Low", "Normal", "High", "Urgent"].map((p) => <option key={p}>{p}</option>)}</select></div>
          <div><label className="label">Instructions</label><textarea rows={3} className="input" value={assignForm.note} onChange={(e) => setAssignForm({ ...assignForm, note: e.target.value })} placeholder="Clear the site, take before-and-after photos…" /></div>
          <ActionButton className="btn-gold w-full justify-center" onClick={async () => { if (!assignForm.teamId) throw new Error("Select a collection team first."); await act(assignFor, "assign", "Team assigned and notified.", assignForm); setAssignFor(null); }}>Assign &amp; Notify Team</ActionButton>
        </div>
      </Modal>
    </>);
  }
  return <NotificationsTab />;
}

/* ---------------- ORGANIZATION ---------------- */
function OrganizationDashboard() { return <Shell role="organization">{(tab, user) => <OrgTab tab={tab} user={user} />}</Shell>; }
function OrgTab({ tab, user }) {
  const orgs = useFetch("/api/organizations?all=1");
  const campaigns = useFetch("/api/campaigns?mine=1&limit=50");
  const initiatives = useFetch("/api/initiatives");
  const toast = useToast();
  const org = (orgs.data?.items || []).find((o) => String(o._id) === String(user.organization)) || (orgs.data?.items || []).find((o) => o.email === user.email);
  const [form, setForm] = useState(null);
  useEffect(() => { if (org && !form) setForm({ name: org.name, description: org.description || "", phone: org.phone || "", website: org.website || "", area: org.area || AREAS[0], type: org.type || "" }); }, [org]); // eslint-disable-line
  const [initForm, setInitForm] = useState({ name: "", kind: "Tree Plantation", location: "", area: AREAS[0], description: "", targetTrees: "" });
  const [busy, setBusy] = useState(false);
  if (tab === "notifications") return <NotificationsTab />;
  if (tab === "profile") return <ProfileTab user={user} />;
  if (tab === "campaigns") return <CampaignsManageTab mineOnly />;
  if (tab === "volunteers") return <VolunteersTab />;
  if (tab === "initiatives") {
    const mine = (initiatives.data?.items || []).filter((i) => String(i.organization?._id || i.organization) === String(user.organization) || i.organizer === user.id);
    const create = async (e) => { e.preventDefault(); setBusy(true); try { await api("/api/initiatives", { method: "POST", body: JSON.stringify({ ...initForm, targetTrees: initForm.targetTrees ? +initForm.targetTrees : undefined }) }); toast("Initiative proposed for authority approval."); initiatives.reload(); } catch (err) { toast(err.message, "error"); } finally { setBusy(false); } };
    return (<><H sub="Plantation and cooling initiatives. Verified tree counts are set only by authorities.">Green Initiatives</H>
      <form onSubmit={create} className="card mb-6 grid border-t-2 border-t-[#D6AD55] gap-3 p-5 sm:grid-cols-2">
        <input required className="input" placeholder="Initiative name *" value={initForm.name} onChange={(e) => setInitForm({ ...initForm, name: e.target.value })} />
        <select className="input" value={initForm.kind} onChange={(e) => setInitForm({ ...initForm, kind: e.target.value })}>{["Tree Plantation", "Green Space", "Urban Cooling", "Community Cooling"].map((k) => <option key={k}>{k}</option>)}</select>
        <input className="input" placeholder="Location" value={initForm.location} onChange={(e) => setInitForm({ ...initForm, location: e.target.value })} />
        <select className="input" value={initForm.area} onChange={(e) => setInitForm({ ...initForm, area: e.target.value })}>{AREAS.map((a) => <option key={a}>{a}</option>)}</select>
        <textarea rows={2} className="input sm:col-span-2" placeholder="Description" value={initForm.description} onChange={(e) => setInitForm({ ...initForm, description: e.target.value })} />
        <input type="number" min="0" className="input" placeholder="Target trees" value={initForm.targetTrees} onChange={(e) => setInitForm({ ...initForm, targetTrees: e.target.value })} />
        <button disabled={busy} className="btn-gold justify-center">{busy ? <><FontAwesomeIcon icon={faSpinner} spin /> Submitting…</> : "Propose Initiative"}</button>
      </form>
      {mine.length ? <div className="grid gap-5 sm:grid-cols-2">{mine.map((i) => (
        <article key={i._id} className="card p-6"><div className="flex justify-between gap-2"><span className="badge badge-gold">{i.kind}</span><StatusBadge status={i.status} /></div>
          <h3 className="font-display mt-3 font-bold">{i.name}</h3><p className="mt-1.5 text-sm text-sub">{i.description}</p>
          <p className="mt-2 text-sm text-sub">{i.location} · Verified trees: {i.verifiedTrees || 0}{i.targetTrees ? ` / ${i.targetTrees}` : ""}</p></article>
      ))}</div> : <EmptyState icon={faTree} title="No initiatives yet" text="Propose your first plantation or cooling initiative above." />}</>);
  }
  if (tab === "impact") {
    const mine = campaigns.data?.items || [];
    return (<><H sub="Your organization's verified environmental impact.">Impact Reports</H>
      <StatCards items={[["Campaigns Created", mine.length], ["Approved Campaigns", mine.filter((c) => ["Approved", "Ongoing", "Completed"].includes(c.status)).length], ["Total Participants", mine.reduce((s, c) => s + (c.participants || 0), 0)], ["Verification", org?.verificationStatus || "—"]]} />
      <div className="card mt-6 p-6 text-sm leading-relaxed text-sub">
        <p className="font-bold text-paper">How impact is measured</p>
        <p className="mt-2">Participant counts come from real registrations. Attendance points and hours are recorded only after organizer/authority verification. Tree counts rise only after authority verification of plantation evidence.</p>
      </div></>);
  }
  // overview + orgprofile
  return (<>
    <H sub="Organization profile, verification status and activity.">{tab === "orgprofile" ? "Organization Profile" : "Organization Overview"}</H>
    {orgs.loading || !form ? <SkeletonCards n={2} /> : !org ? <EmptyState icon={faSitemap} title="No organization linked" text="Your account has no organization record. Contact the administrator." /> : (<>
      <div className={`card mb-6 flex flex-wrap items-center gap-4 p-6 ${org.verificationStatus === "Verified" ? "border-gold/50" : "border-warn/50"}`}>
        <div className="flex-1"><p className="font-display text-xl font-bold">{org.name}</p>
          <p className="mt-1 text-sm text-sub">{org.verificationStatus === "Verified" ? "Verified organization — you can create campaigns and initiatives." : "Verification pending — campaign creation unlocks after Municipal Authority verification."}</p></div>
        <StatusBadge status={org.verificationStatus} />
      </div>
      {tab === "overview" && <div className="mb-6"><StatCards items={[["My Campaigns", campaigns.data?.items?.length || 0], ["Participants", (campaigns.data?.items || []).reduce((s, c) => s + (c.participants || 0), 0)], ["Verification", org.verificationStatus], ["Reward Points", user.points]]} /></div>}
      <form onSubmit={async (e) => { e.preventDefault(); setBusy(true); try { await api("/api/organizations", { method: "PATCH", body: JSON.stringify(form) }); toast("Organization profile saved."); orgs.reload(); } catch (err) { toast(err.message, "error"); } finally { setBusy(false); } }} className="card grid gap-4 border-t-2 border-t-[#D6AD55] p-6 sm:grid-cols-2">
        <div><label className="label">Organization name</label><input required className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
        <div><label className="label">Type</label><input className="input" placeholder="e.g. Environmental NGO" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} /></div>
        <div className="sm:col-span-2"><label className="label">Description</label><textarea rows={3} className="input" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
        <div><label className="label">Phone</label><input className="input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
        <div><label className="label">Website</label><input className="input" value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} /></div>
        <div><label className="label">Area</label><select className="input" value={form.area} onChange={(e) => setForm({ ...form, area: e.target.value })}>{AREAS.map((a) => <option key={a}>{a}</option>)}</select></div>
        <button disabled={busy} className="btn-gold justify-center self-end">{busy ? <><FontAwesomeIcon icon={faSpinner} spin /> Saving…</> : "Save Organization Profile"}</button>
      </form>
    </>)}
  </>);
}

/* ---------------- SUPER ADMIN ---------------- */
function AdminDashboard() { return <Shell role="super_admin">{(tab, user) => <AdminTab tab={tab} user={user} />}</Shell>; }
function AdminTab({ tab, user }) {
  const stats = useFetch("/api/stats");
  const toast = useToast();
  if (tab === "notifications") return <NotificationsTab />;
  if (tab === "profile") return <ProfileTab user={user} />;
  if (tab === "analytics") return <AnalyticsTab />;
  if (tab === "teams") return <TeamsTab canManage />;
  if (tab === "organizations") return <OrganizationsTab canVerify />;
  if (tab === "campaigns") return <CampaignsManageTab />;
  if (tab === "users") return <UsersTab />;
  if (tab === "centers") return <CentersTab />;
  if (tab === "categories") return <CategoriesTab />;
  if (tab === "content") return <ContentTab />;
  if (tab === "messages") return <MessagesTab />;
  if (tab === "audit") return <AuditTab />;
  if (tab === "settings") return <SettingsTab />;
  if (tab === "reports") return <AdminReportsTab />;
  const s = stats.data;
  return (<><H sub="Full platform control — users, content, centers, categories, analytics and audit logs.">Platform Overview</H>
    {stats.loading ? <SkeletonCards /> : <StatCards items={[["Total Reports", s?.totalReports], ["Resolved", s?.resolved], ["Open Reports", s?.pending], ["Resolution Rate", s ? `${s.resolutionRate}%` : "—"], ["Citizens", s?.citizens], ["Volunteers", s?.volunteers], ["Verified Organizations", s?.organizations], ["Collection Teams", s?.teams], ["Verified Centers", s?.centers], ["Campaigns", s?.campaigns], ["Initiatives", s?.initiatives], ["Verified Trees", s?.verifiedTrees]]} />}
    <div className="card mt-6 p-6 text-sm leading-relaxed text-sub">
      <p className="font-bold text-paper">Local demo data note</p>
      <p className="mt-1.5">Seeded sample records are labelled “(Sample)” and flagged <code className="text-goldbright">isSample</code> in the database. Before production launch, delete sample reports/campaigns/initiatives from these admin screens (or purge <code className="text-goldbright">isSample: true</code> documents) so public statistics reflect only real activity.</p>
    </div></>);
}
function AdminReportsTab() {
  const reports = useFetch("/api/reports?limit=100");
  const toast = useToast();
  return (<><H sub="All citizen complaints across Karachi.">Complaint Management</H>
    {reports.loading ? <SkeletonCards n={2} /> : <ReportsTable reports={reports.data?.items || []} actions={(r) => (
      <ActionButton className="btn-ghost !px-3 !py-1.5 text-xs" confirm="Delete report permanently?" onClick={async () => { await api(`/api/reports/${r._id}`, { method: "DELETE" }); toast(`Report ${r.reportId} deleted.`); reports.reload(); }}>Delete</ActionButton>
    )} />}</>);
}
function UsersTab() {
  const [q, setQ] = useState(""); const [roleFilter, setRoleFilter] = useState("");
  const { data, loading, reload } = useFetch(`/api/admin/users?limit=50&q=${encodeURIComponent(q)}&role=${roleFilter}`, [q, roleFilter]);
  const teams = useFetch("/api/teams");
  const toast = useToast();
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "citizen", area: AREAS[0] });
  const [busy, setBusy] = useState(false);
  const create = async (e) => { e.preventDefault(); setBusy(true); try { await api("/api/admin/users", { method: "POST", body: JSON.stringify(form) }); toast(`User created with role ${ROLE_LABELS[form.role]}.`); setForm({ name: "", email: "", password: "", role: "citizen", area: AREAS[0] }); reload(); } catch (err) { toast(err.message, "error"); } finally { setBusy(false); } };
  const update = async (u, patch, msg) => { await api("/api/admin/users", { method: "PATCH", body: JSON.stringify({ id: u._id, ...patch }) }); toast(msg); reload(); };
  const { sort: userSort, toggle: toggleUserSort, apply: applyUserSort } = useSort("name", 1);
  const sortedUsers = applyUserSort(data?.items || [], { name: (u) => u.name || "", role: (u) => ROLE_LABELS[u.role] || u.role || "", points: (u) => u.points || 0 });
  return (<><H sub="Create privileged accounts, change roles, assign teams, activate or deactivate users.">Users &amp; Roles</H>
    <form onSubmit={create} className="card mb-6 grid border-t-2 border-t-[#D6AD55] gap-3 p-5 sm:grid-cols-2 lg:grid-cols-3">
      <input required className="input" placeholder="Full name *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
      <input required type="email" className="input" placeholder="Email *" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
      <input required type="password" className="input" placeholder="Temporary password *" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
      <select className="input" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>{ROLES.map((r) => <option key={r} value={r}>{ROLE_LABELS[r]}</option>)}</select>
      <select className="input" value={form.area} onChange={(e) => setForm({ ...form, area: e.target.value })}>{AREAS.map((a) => <option key={a}>{a}</option>)}</select>
      <button disabled={busy} className="btn-gold justify-center">{busy ? <><FontAwesomeIcon icon={faSpinner} spin /> Creating…</> : <><FontAwesomeIcon icon={faPlus} /> Create User</>}</button>
    </form>
    <div className="card mb-5 grid border-t-2 border-t-[#D6AD55] gap-3 p-4 sm:grid-cols-3">
      <div className="relative sm:col-span-2"><FontAwesomeIcon icon={faMagnifyingGlass} className="absolute left-3.5 top-3.5 text-mute" />
        <input className="input !pl-10" placeholder="Search name or email…" value={q} onChange={(e) => setQ(e.target.value)} /></div>
      <select className="input" value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}><option value="">All roles</option>{ROLES.map((r) => <option key={r} value={r}>{ROLE_LABELS[r]}</option>)}</select>
    </div>
    {loading ? <SkeletonCards n={2} /> : (
      <div className="card table-wrap" style={{ borderRadius: 2, borderTop: "2px solid #D6AD55" }}><table className="tbl"><thead><tr><SortTh label="User" sortKey="name" sort={userSort} onSort={toggleUserSort} /><SortTh label="Role" sortKey="role" sort={userSort} onSort={toggleUserSort} /><SortTh label="Area / Points" sortKey="points" sort={userSort} onSort={toggleUserSort} /><th>Status</th><th>Actions</th></tr></thead>
        <tbody>{sortedUsers.map((u) => (
          <tr key={u._id}><td><b>{u.name}</b><span className="block text-xs text-mute">{u.email}</span></td>
            <td><select className="input !w-48 !py-1.5 text-xs" value={u.role} onChange={(e) => update(u, { role: e.target.value }, `${u.name} is now ${ROLE_LABELS[e.target.value]}.`)}>{ROLES.map((r) => <option key={r} value={r}>{ROLE_LABELS[r]}</option>)}</select></td>
            <td className="text-sub">{u.area || "—"} · {u.points || 0} pts</td>
            <td><StatusBadge status={u.isActive ? "Active" : "Cancelled"} /></td>
            <td><div className="flex flex-wrap gap-1.5">
              <select className="input !w-44 !py-1.5 text-xs" defaultValue="" onChange={(e) => e.target.value && update(u, { teamId: e.target.value, role: "collection_team" }, `${u.name} added to team.`)} aria-label="Assign to team">
                <option value="">Assign team…</option>{(teams.data?.items || []).map((t) => <option key={t._id} value={t._id}>{t.name}</option>)}
              </select>
              <ActionButton className="btn-ghost !px-3 !py-1.5 text-xs" confirm={u.isActive ? "Deactivate user?" : "Reactivate user?"} onClick={() => update(u, { isActive: !u.isActive }, u.isActive ? "User deactivated." : "User reactivated.")}>{u.isActive ? "Deactivate" : "Reactivate"}</ActionButton>
            </div></td></tr>
        ))}</tbody></table></div>
    )}</>);
}
function CentersTab() {
  const { data, loading, reload } = useFetch("/api/centers");
  const toast = useToast();
  const [form, setForm] = useState({ name: "", address: "", area: AREAS[0], phone: "", hours: "", materials: "Plastic, Paper", verified: true });
  const [busy, setBusy] = useState(false);
  const save = async (payload, msg) => { await api("/api/centers", { method: "POST", body: JSON.stringify(payload) }); toast(msg); reload(); };
  const create = async (e) => { e.preventDefault(); setBusy(true); try { await save({ ...form, materials: form.materials.split(",").map((s) => s.trim()).filter(Boolean) }, "Recycling center saved."); setForm({ name: "", address: "", area: AREAS[0], phone: "", hours: "", materials: "Plastic, Paper", verified: true }); } catch (err) { toast(err.message, "error"); } finally { setBusy(false); } };
  return (<><H sub="Add, verify, deactivate or remove recycling centers. Only verified active centers appear publicly.">Recycling Centers</H>
    <form onSubmit={create} className="card mb-6 grid border-t-2 border-t-[#D6AD55] gap-3 p-5 sm:grid-cols-2 lg:grid-cols-3">
      <input required className="input" placeholder="Center name *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
      <input className="input" placeholder="Address" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
      <select className="input" value={form.area} onChange={(e) => setForm({ ...form, area: e.target.value })}>{AREAS.map((a) => <option key={a}>{a}</option>)}</select>
      <input className="input" placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
      <input className="input" placeholder="Hours e.g. Mon–Sat 9–6" value={form.hours} onChange={(e) => setForm({ ...form, hours: e.target.value })} />
      <input className="input" placeholder="Materials (comma separated)" value={form.materials} onChange={(e) => setForm({ ...form, materials: e.target.value })} />
      <label className="flex items-center gap-2.5 text-sm text-sub"><input type="checkbox" className="h-5 w-5 accent-[#D6AD55]" checked={form.verified} onChange={(e) => setForm({ ...form, verified: e.target.checked })} /> Verified center</label>
      <button disabled={busy} className="btn-gold justify-center">{busy ? <><FontAwesomeIcon icon={faSpinner} spin /> Saving…</> : <><FontAwesomeIcon icon={faPlus} /> Add Center</>}</button>
    </form>
    {loading ? <SkeletonCards n={2} /> : data?.items?.length ? (
      <div className="space-y-3">{data.items.map((c) => (
        <div key={c._id} className="card flex flex-wrap items-center gap-3 p-5">
          <div className="min-w-[220px] flex-1"><p className="font-bold">{c.name}</p><p className="text-sm text-mute">{c.address || c.area} · {(c.materials || []).join(", ")}</p></div>
          <Badge tone={c.verified ? "#D6AD55" : "#F59E0B"}>{c.verified ? "Verified" : "Unverified"}</Badge>
          <StatusBadge status={c.isActive ? "Active" : "Cancelled"} />
          <ActionButton className="btn-ghost !px-3 !py-1.5 text-xs" onClick={() => save({ ...c, id: c._id, verified: !c.verified }, c.verified ? "Verification removed." : "Center verified and now public.")}>{c.verified ? "Unverify" : "Verify"}</ActionButton>
          <ActionButton className="btn-ghost !px-3 !py-1.5 text-xs" onClick={() => save({ ...c, id: c._id, isActive: !c.isActive }, c.isActive ? "Center deactivated." : "Center reactivated.")}>{c.isActive ? "Deactivate" : "Reactivate"}</ActionButton>
          <ActionButton className="btn-ghost !px-3 !py-1.5 text-xs" confirm="Delete center?" onClick={async () => { await api("/api/centers", { method: "DELETE", body: JSON.stringify({ id: c._id }) }); toast("Center deleted."); reload(); }}>Delete</ActionButton>
        </div>
      ))}</div>
    ) : <EmptyState icon={faRecycle} title="No recycling centers yet" text="Add the first verified center above. Nothing is invented or auto-listed." />}</>);
}
function CategoriesTab() {
  const { data, loading, reload } = useFetch("/api/categories");
  const toast = useToast();
  const [form, setForm] = useState({ name: "", description: "", recyclable: true });
  const save = async (payload, msg) => { await api("/api/categories", { method: "POST", body: JSON.stringify(payload) }); toast(msg); reload(); };
  return (<><H sub="Waste material categories used across reporting, guides and collection.">Waste Categories</H>
    <form onSubmit={async (e) => { e.preventDefault(); try { await save(form, "Category saved."); setForm({ name: "", description: "", recyclable: true }); } catch (err) { toast(err.message, "error"); } }} className="card mb-6 grid border-t-2 border-t-[#D6AD55] gap-3 p-5 sm:grid-cols-4">
      <input required className="input" placeholder="Category name *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
      <input className="input sm:col-span-2" placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
      <button className="btn-gold justify-center"><FontAwesomeIcon icon={faPlus} /> Add Category</button>
    </form>
    {loading ? <SkeletonCards n={2} /> : (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{(data?.items || []).map((c) => (
        <div key={c._id} className="card p-5"><div className="flex items-start justify-between gap-2"><h3 className="font-display font-bold">{c.name}</h3><StatusBadge status={c.isActive ? "Active" : "Cancelled"} /></div>
          <p className="mt-1.5 text-sm text-sub">{c.description}</p>
          <div className="mt-4 flex gap-2">
            <ActionButton className="btn-ghost !px-3 !py-1.5 text-xs" onClick={() => save({ ...c, id: c._id, isActive: !c.isActive }, c.isActive ? "Category deactivated." : "Category reactivated.")}>{c.isActive ? "Deactivate" : "Reactivate"}</ActionButton>
            <ActionButton className="btn-ghost !px-3 !py-1.5 text-xs" confirm="Delete category?" onClick={async () => { await api("/api/categories", { method: "DELETE", body: JSON.stringify({ id: c._id }) }); toast("Category deleted."); reload(); }}>Delete</ActionButton>
          </div></div>
      ))}</div>
    )}</>);
}
function ContentTab() {
  const [type, setType] = useState("");
  const { data, loading, reload } = useFetch(`/api/admin/content${type ? `?type=${type}` : ""}`, [type]);
  const toast = useToast();
  const [form, setForm] = useState({ type: "announcement", title: "", body: "", published: true, order: 0 });
  const [busy, setBusy] = useState(false);
  const save = async (payload, msg) => { await api("/api/admin/content", { method: "POST", body: JSON.stringify(payload) }); toast(msg); reload(); };
  return (<><H sub="FAQs, articles, announcements and awareness content — published items appear on the public site immediately.">CMS Content</H>
    <form onSubmit={async (e) => { e.preventDefault(); setBusy(true); try { await save(form, "Content saved and published to the site."); setForm({ type: "announcement", title: "", body: "", published: true, order: 0 }); } catch (err) { toast(err.message, "error"); } finally { setBusy(false); } }} className="card mb-6 grid border-t-2 border-t-[#D6AD55] gap-3 p-5 sm:grid-cols-2">
      <select className="input" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>{["faq", "article", "announcement", "awareness", "page"].map((t) => <option key={t} value={t}>{t}</option>)}</select>
      <input required className="input" placeholder="Title *" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
      <textarea required rows={3} className="input sm:col-span-2" placeholder="Body *" value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} />
      <label className="flex items-center gap-2.5 text-sm text-sub"><input type="checkbox" className="h-5 w-5 accent-[#D6AD55]" checked={form.published} onChange={(e) => setForm({ ...form, published: e.target.checked })} /> Published</label>
      <button disabled={busy} className="btn-gold justify-center">{busy ? <><FontAwesomeIcon icon={faSpinner} spin /> Saving…</> : <><FontAwesomeIcon icon={faPlus} /> Save Content</>}</button>
    </form>
    <div className="mb-5 flex flex-wrap gap-2">
      <button onClick={() => setType("")} className={`badge !px-3.5 !py-2 !text-xs ${!type ? "badge-gold" : ""}`}>All</button>
      {["faq", "article", "announcement", "awareness", "page"].map((t) => <button key={t} onClick={() => setType(t)} className={`badge !px-3.5 !py-2 !text-xs capitalize ${type === t ? "badge-gold" : ""}`}>{t}</button>)}
    </div>
    {loading ? <SkeletonCards n={2} /> : (
      <div className="space-y-3">{(data?.items || []).map((c) => (
        <div key={c._id} className="card flex flex-wrap items-center gap-3 p-5">
          <div className="min-w-[240px] flex-1"><p className="font-bold">{c.title}</p><p className="line-clamp-2 text-sm text-mute">{c.body}</p></div>
          <span className="badge badge-gold capitalize">{c.type}</span>
          <StatusBadge status={c.published ? "Published" : "Draft"} />
          <ActionButton className="btn-ghost !px-3 !py-1.5 text-xs" onClick={() => save({ ...c, id: c._id, published: !c.published }, c.published ? "Content unpublished." : "Content published.")}>{c.published ? "Unpublish" : "Publish"}</ActionButton>
          <ActionButton className="btn-ghost !px-3 !py-1.5 text-xs" confirm="Delete content?" onClick={async () => { await api("/api/admin/content", { method: "DELETE", body: JSON.stringify({ id: c._id }) }); toast("Content deleted."); reload(); }}>Delete</ActionButton>
        </div>
      ))}</div>
    )}</>);
}
function MessagesTab() {
  const { data, loading, reload } = useFetch("/api/contact");
  const toast = useToast();
  return (<><H sub="Messages from the public contact form.">Contact Messages</H>
    {loading ? <SkeletonCards n={2} /> : data?.items?.length ? (
      <div className="space-y-3">{data.items.map((m) => (
        <div key={m._id} className="card p-5">
          <div className="flex flex-wrap items-center justify-between gap-2"><p className="font-bold">{m.subject}</p><StatusBadge status={m.status} /></div>
          <p className="mt-1 text-sm text-mute">{m.name} · {m.email} · {fmtDateTime(m.createdAt)}</p>
          <p className="mt-2.5 text-sm leading-relaxed text-sub">{m.message}</p>
          <div className="mt-4 flex gap-2">
            {["Read", "Replied", "Closed"].filter((s) => s !== m.status).map((s) => (
              <ActionButton key={s} className="btn-ghost !px-3 !py-1.5 text-xs" onClick={async () => { await api("/api/contact", { method: "PATCH", body: JSON.stringify({ id: m._id, status: s }) }); toast(`Message marked ${s}.`); reload(); }}>Mark {s}</ActionButton>
            ))}
            <a href={`mailto:${m.email}`} className="btn-ghost !px-3 !py-1.5 text-xs">Reply by Email</a>
          </div>
        </div>
      ))}</div>
    ) : <EmptyState icon={faEnvelope} title="No contact messages yet" text="Public contact form submissions land here." />}</>);
}
function AuditTab() {
  const { data, loading } = useFetch("/api/admin/audit?limit=100");
  const [query, setQuery] = useState("");
  const { sort, toggle, apply } = useSort("createdAt", -1);
  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = (data?.items || []).filter((a) => !q || [a.actor?.name, a.actorRole, a.action, a.entity, a.details].join(" ").toLowerCase().includes(q));
    return apply(filtered, {
      createdAt: (a) => new Date(a.createdAt || 0).getTime(), action: (a) => a.action || "", actor: (a) => a.actor?.name || "",
    });
  }, [data, query, sort]); // eslint-disable-line
  return (<><H sub="Every sensitive action, recorded with actor and time.">Audit Logs</H>
    {loading ? <SkeletonCards n={2} /> : (<>
      <div className="relative mb-4 max-w-sm">
        <FontAwesomeIcon icon={faMagnifyingGlass} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm" style={{ color: "#696969" }} />
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Filter actor, action, entity…" className="input !py-2.5 !pl-10 text-sm" style={{ borderRadius: 2 }} aria-label="Filter audit logs" />
      </div>
      <div className="card table-wrap" style={{ borderRadius: 2, borderTop: "2px solid #D6AD55" }}><table className="tbl"><thead><tr>
        <SortTh label="When" sortKey="createdAt" sort={sort} onSort={toggle} />
        <SortTh label="Actor" sortKey="actor" sort={sort} onSort={toggle} />
        <SortTh label="Action" sortKey="action" sort={sort} onSort={toggle} />
        <th>Entity</th><th>Details</th>
      </tr></thead>
        <tbody>{shown.length ? shown.map((a) => <tr key={a._id}><td className="text-sub">{fmtDateTime(a.createdAt)}</td><td>{a.actor?.name || "System"}<span className="block text-xs text-mute">{a.actorRole}</span></td><td><span className="badge badge-gold" style={{ borderRadius: 2 }}>{a.action}</span></td><td className="text-sub">{a.entity}</td><td className="text-sub">{a.details}</td></tr>)
          : <tr><td colSpan={5} className="py-10 text-center text-sm" style={{ color: "#A1A1A1" }}>No audit entries match this filter.</td></tr>}</tbody></table></div>
    </>)}</>);
}
function SettingsTab() {
  const { data, loading } = useFetch("/api/admin/settings");
  const toast = useToast();
  const [form, setForm] = useState(null);
  useEffect(() => { if (data?.settings && !form) setForm({ heroTitle: "", heroText: "", announcement: "", seoTitle: "", seoDescription: "", ...data.settings }); }, [data]); // eslint-disable-line
  const [busy, setBusy] = useState(false);
  if (loading || !form) return <SkeletonCards n={2} />;
  return (<><H sub="Homepage hero, announcement banner text and SEO metadata.">Platform Settings</H>
    <form onSubmit={async (e) => { e.preventDefault(); setBusy(true); try { await api("/api/admin/settings", { method: "PATCH", body: JSON.stringify(form) }); toast("Platform settings saved."); } catch (err) { toast(err.message, "error"); } finally { setBusy(false); } }} className="card space-y-4 border-t-2 border-t-[#D6AD55] p-6">
      <div><label className="label">Homepage hero title</label><input className="input" value={form.heroTitle} onChange={(e) => setForm({ ...form, heroTitle: e.target.value })} /></div>
      <div><label className="label">Homepage hero text</label><textarea rows={2} className="input" value={form.heroText} onChange={(e) => setForm({ ...form, heroText: e.target.value })} /></div>
      <div><label className="label">Announcement</label><input className="input" placeholder="Optional platform announcement" value={form.announcement} onChange={(e) => setForm({ ...form, announcement: e.target.value })} /></div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div><label className="label">SEO title</label><input className="input" value={form.seoTitle} onChange={(e) => setForm({ ...form, seoTitle: e.target.value })} /></div>
        <div><label className="label">SEO description</label><input className="input" value={form.seoDescription} onChange={(e) => setForm({ ...form, seoDescription: e.target.value })} /></div>
      </div>
      <button disabled={busy} className="btn-gold">{busy ? <><FontAwesomeIcon icon={faSpinner} spin /> Saving…</> : "Save Settings"}</button>
    </form></>);
}

const wrap = (C) => function Page() { return <Suspense fallback={<div className="mx-auto max-w-7xl px-4 py-16"><SkeletonCards /></div>}><C /></Suspense>; };
export const CitizenPage = wrap(CitizenDashboard);
export const TeamPage = wrap(TeamDashboard);
export const AuthorityPage = wrap(AuthorityDashboard);
export const OrganizationPage = wrap(OrganizationDashboard);
export const AdminPage = wrap(AdminDashboard);
