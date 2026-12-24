"use client";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useMemo, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faTrash, faCamera, faLocationCrosshairs, faLeaf, faTriangleExclamation, faCircleCheck, faMagnifyingGlass, faList, faMap, faRecycle, faTree, faUsers, faCalendarDays, faLocationDot, faWind, faTemperatureHalf, faAward, faPaperPlane, faSpinner, faTruckFast, faClipboardList, faSeedling, faArrowRight, faEnvelope, faPhone, faHashtag, faIndustry, faBottleWater, faRoadBarrier, faHouseChimneyCrack, faSackXmark } from "@fortawesome/free-solid-svg-icons";
import { api, useFetch, useToast, EmptyState, SkeletonCards, StatusBadge, Badge, ActionButton, uploadImage, fmtDate } from "./ui";
import { PageHero, Section, CampaignCards, FaqAccordion, EnvSummary, FeatureGrid } from "./public";
import { Reveal } from "./motion";
import { REPORT_CATEGORIES, REPORT_STATUSES, AREAS, MATERIAL_CATEGORIES, CAMPAIGN_TYPES } from "@/lib/constants";
import { ResponsiveContainer, Line, XAxis, YAxis, Tooltip, CartesianGrid, AreaChart, Area } from "recharts";

const MapView = dynamic(() => import("./map").then((m) => m.MapView), { ssr: false, loading: () => <div className="skeleton h-[440px]" /> });
const chartStyle = { background: "#111111", border: "1px solid rgba(214,173,85,.35)", borderRadius: 2, color: "#F8F8F8" };
const gridBg = { backgroundImage: "linear-gradient(rgba(214,173,85,.05) 1px,transparent 1px),linear-gradient(90deg,rgba(214,173,85,.05) 1px,transparent 1px)", backgroundSize: "56px 56px" };

const Eyebrow = ({ children }) => (
  <p className="flex items-center gap-3 text-[11px] font-bold uppercase tracking-[0.32em] text-[#D6AD55]"><span className="h-px w-10 bg-[#D6AD55]" />{children}</p>
);

function Chip({ active, onClick, children }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={active}
      className={`min-h-[40px] border px-4 py-2 text-xs font-bold uppercase tracking-wider transition ${active ? "border-[#D6AD55] bg-[#D6AD55] text-[#050505]" : "border-[rgba(214,173,85,.25)] bg-[#0A0A0A] text-[#A1A1A1] hover:border-[#D6AD55] hover:text-[#F4D184]"}`}>
      {children}
    </button>
  );
}

function RecycleMark({ className = "" }) {
  return (
    <svg viewBox="0 0 200 200" className={className} aria-hidden="true" fill="none">
      {[0, 120, 240].map((r) => (
        <g key={r} transform={`rotate(${r} 100 100)`}>
          <path d="M100 22 A78 78 0 0 1 162 66" stroke="rgba(214,173,85,.55)" strokeWidth="5" />
          <path d="M150 44 L166 72 L136 68 Z" fill="#D6AD55" />
        </g>
      ))}
      <circle cx="100" cy="100" r="30" stroke="rgba(214,173,85,.3)" strokeDasharray="3 6" />
      <circle cx="100" cy="100" r="5" fill="#F4D184" />
    </svg>
  );
}

function Orbit({ className = "" }) {
  return (
    <svg viewBox="0 0 320 320" className={className} aria-hidden="true" fill="none">
      <circle cx="160" cy="160" r="150" stroke="rgba(214,173,85,.16)" />
      <circle cx="160" cy="160" r="106" stroke="rgba(214,173,85,.26)" strokeDasharray="3 7" />
      <ellipse cx="160" cy="160" rx="150" ry="52" stroke="rgba(214,173,85,.2)" transform="rotate(-24 160 160)" />
      <circle cx="160" cy="160" r="6" fill="#D6AD55" />
      <circle cx="266" cy="160" r="5" fill="#F4D184" /><circle cx="98" cy="98" r="4" fill="#A98239" />
      <circle cx="160" cy="54" r="4" fill="#F4D184" />
    </svg>
  );
}

const CATEGORY_ICONS = {
  "Garbage Piles": faTrash, "Overflowing Bins": faSackXmark, "Illegal Dumping": faTruckFast,
  "Plastic Pollution": faBottleWater, "Blocked Collection Point": faRoadBarrier,
  "Construction Waste": faIndustry, "Street Litter": faLeaf, "Dirty Public Space": faHouseChimneyCrack,
  "Other Environmental Concern": faTriangleExclamation,
};

export function ReportWastePage() {
  const toast = useToast();
  const [form, setForm] = useState({ title: "", description: "", category: REPORT_CATEGORIES[0], severity: "Medium", area: AREAS[0], landmark: "", address: "" });
  const [pin, setPin] = useState(null);
  const [images, setImages] = useState([]);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null);
  const [suggestion, setSuggestion] = useState("");
  const set = (k, v) => setForm({ ...form, [k]: v });

  const suggest = async () => {
    if (!form.title && !form.description) return toast("Write a title or description first, then ask EcoAI.", "error");
    try { const d = await api("/api/ai/suggest", { method: "POST", body: JSON.stringify({ text: `${form.title} ${form.description}` }) }); setSuggestion(d.category); toast(`EcoAI suggests: ${d.category}`); }
    catch (e) { toast(e.message, "error"); }
  };
  const onFiles = async (files) => {
    for (const f of [...files].slice(0, 5 - images.length)) {
      try { const url = await uploadImage(f); setImages((x) => [...x, url]); toast("Photo added."); }
      catch (e) { toast(e.message, "error"); }
    }
  };
  const locate = () => {
    if (!navigator.geolocation) return toast("Geolocation is not supported on this device.", "error");
    navigator.geolocation.getCurrentPosition(
      (p) => { setPin({ lat: +p.coords.latitude.toFixed(6), lng: +p.coords.longitude.toFixed(6) }); toast("Location detected. Adjust the pin on the map if needed."); },
      () => toast("Location permission denied. Tap the map to place your pin.", "error"));
  };
  const submit = async (e) => {
    e.preventDefault(); setBusy(true);
    try {
      const d = await api("/api/reports", { method: "POST", body: JSON.stringify({ ...form, lat: pin?.lat, lng: pin?.lng, images }) });
      setResult(d); toast(`Report ${d.report.reportId} submitted successfully.`);
      if (d.duplicateWarning) toast(d.duplicateWarning, "error");
    } catch (err) {
      toast(err.message.includes("sign in") ? "Please sign in as a citizen to submit a report." : err.message, "error");
    } finally { setBusy(false); }
  };

  if (result) return (
    <section className="relative overflow-hidden" style={gridBg}>
      <Orbit className="pointer-events-none absolute -right-24 -top-24 hidden w-[400px] opacity-60 lg:block" />
      <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-24">
        <Reveal className="mx-auto max-w-2xl border border-[rgba(214,173,85,.35)] bg-[#0A0A0A] p-8 text-center sm:p-12">
          <span className="mx-auto flex h-16 w-16 items-center justify-center border border-[#D6AD55] text-2xl text-[#F4D184]"><FontAwesomeIcon icon={faCircleCheck} /></span>
          <p className="mt-6 text-[11px] font-bold uppercase tracking-[0.32em] text-[#A98239]">Report received</p>
          <h1 className="font-display mt-3 break-words text-3xl font-extrabold sm:text-4xl">Report submitted</h1>
          <p className="mx-auto mt-4 max-w-md leading-relaxed text-[#A1A1A1]">Your unique report ID is <span className="font-display font-extrabold text-[#F4D184]">{result.report.reportId}</span>. A Municipal Authority will review it, assign a collection team, and verify evidence before resolution.</p>
          {result.duplicateWarning && <p className="mt-5 border border-[rgba(214,173,85,.5)] bg-[#191919] px-4 py-3 text-left text-sm text-[#F4D184]"><FontAwesomeIcon icon={faTriangleExclamation} className="mr-2" />{result.duplicateWarning}</p>}
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/citizen?tab=reports" className="btn-gold">Track My Report</Link>
            <Link href="/live-map" className="btn-ghost">View Live Map</Link>
            <button className="btn-ghost" onClick={() => { setResult(null); setForm({ title: "", description: "", category: REPORT_CATEGORIES[0], severity: "Medium", area: AREAS[0], landmark: "", address: "" }); setImages([]); setPin(null); }}>Report Another</button>
          </div>
        </Reveal>
      </div>
    </section>
  );

  const steps = ["Describe it", "Categorize it", "Pin it", "Authority verifies"];
  return (<>
    <PageHero eyebrow="Report Waste" title="Tell Karachi where it hurts" text="Add a title, category, photos and a map pin. You will receive a unique report ID and can track every status change." />
    <section className="relative overflow-hidden">
      <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-16">
        <Reveal>
          <ol className="mb-10 grid grid-cols-2 border border-[rgba(214,173,85,.14)] lg:grid-cols-4">
            {steps.map((s, i) => (
              <li key={s} data-stagger className={`flex items-center gap-3 bg-[#0A0A0A] px-4 py-4 sm:px-5 ${i ? "border-l border-[rgba(214,173,85,.14)]" : ""} ${i >= 2 ? "max-lg:border-t max-lg:border-[rgba(214,173,85,.14)]" : ""} ${i === 2 ? "max-lg:border-l-0" : ""}`}>
                <span className="font-display text-xl font-extrabold text-[#A98239]">0{i + 1}</span>
                <span className="text-xs font-bold uppercase tracking-wider text-[#F8F8F8]">{s}</span>
              </li>
            ))}
          </ol>
        </Reveal>
        <form onSubmit={submit} className="grid items-start gap-8 lg:grid-cols-12">
          <Reveal className="min-w-0 lg:col-span-7">
            <div className="border border-[rgba(214,173,85,.14)] bg-[#0A0A0A] p-5 sm:p-8">
              <Eyebrow>01 — The Report</Eyebrow>
              <div className="mt-7 space-y-6">
                <div><label className="label" htmlFor="title">Report title *</label><input id="title" required minLength={4} className="input" placeholder="e.g. Garbage pile near main road" value={form.title} onChange={(e) => set("title", e.target.value)} /></div>
                <div><label className="label" htmlFor="desc">Description *</label><textarea id="desc" required minLength={10} rows={4} className="input" placeholder="Describe the waste, how long it has been there, and any health or traffic risk…" value={form.description} onChange={(e) => set("description", e.target.value)} /></div>
                <div>
                  <span className="label">Category *</span>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-3" role="group" aria-label="Report category">
                    {REPORT_CATEGORIES.map((c) => {
                      const active = form.category === c;
                      return (
                        <button key={c} type="button" aria-pressed={active} onClick={() => set("category", c)}
                          className={`flex min-h-[76px] flex-col items-start justify-between gap-2 border p-3 text-left transition ${active ? "border-[#D6AD55] bg-[#191919] text-[#F4D184]" : "border-[rgba(214,173,85,.18)] bg-[#050505] text-[#A1A1A1] hover:border-[rgba(214,173,85,.5)] hover:text-[#F8F8F8]"}`}>
                          <FontAwesomeIcon icon={CATEGORY_ICONS[c] || faTrash} className={active ? "text-[#F4D184]" : "text-[#A98239]"} />
                          <span className="text-xs font-bold leading-tight">{c}</span>
                        </button>
                      );
                    })}
                  </div>
                  <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
                    <button type="button" onClick={suggest} className="min-h-[40px] text-sm font-semibold text-[#D6AD55] hover:text-[#F4D184]"><FontAwesomeIcon icon={faLeaf} className="mr-1.5" />Ask EcoAI to suggest category</button>
                    {suggestion && <button type="button" onClick={() => { set("category", suggestion); toast("Category updated from EcoAI suggestion."); }} className="min-h-[40px] text-sm text-[#A1A1A1] underline hover:text-[#F4D184]">Use “{suggestion}”</button>}
                  </div>
                </div>
                <div>
                  <span className="label">Severity *</span>
                  <div className="grid grid-cols-4 border border-[rgba(214,173,85,.2)]" role="group" aria-label="Severity">
                    {["Low", "Medium", "High", "Critical"].map((s, i) => (
                      <button key={s} type="button" aria-pressed={form.severity === s} onClick={() => set("severity", s)}
                        className={`min-h-[44px] px-1 py-2.5 text-[11px] font-bold uppercase tracking-wide transition sm:text-xs ${i ? "border-l border-[rgba(214,173,85,.2)]" : ""} ${form.severity === s ? "bg-[#D6AD55] text-[#050505]" : "bg-[#050505] text-[#A1A1A1] hover:text-[#F4D184]"}`}>{s}</button>
                    ))}
                  </div>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div><label className="label">Area *</label>
                    <select className="input" value={form.area} onChange={(e) => set("area", e.target.value)}>{AREAS.map((a) => <option key={a}>{a}</option>)}</select></div>
                  <div><label className="label">Nearby landmark</label><input className="input" placeholder="e.g. Near City School gate" value={form.landmark} onChange={(e) => set("landmark", e.target.value)} /></div>
                </div>
                <div><label className="label">Street address (kept private from public map)</label><input className="input" placeholder="Street / block" value={form.address} onChange={(e) => set("address", e.target.value)} /></div>
                <div>
                  <span className="label">Photos (JPG/PNG/WebP, max 2 MB each, up to 5)</span>
                  <label className="flex cursor-pointer flex-col items-center border border-dashed border-[rgba(214,173,85,.4)] bg-[#050505] px-4 py-8 text-center transition hover:border-[#D6AD55] hover:bg-[#111111]">
                    <FontAwesomeIcon icon={faCamera} className="text-2xl text-[#D6AD55]" />
                    <span className="mt-3 text-sm font-bold">Tap to add photos</span>
                    <span className="mt-1 text-xs text-[#696969]">Before-photos help authorities verify faster · {images.length}/5 added</span>
                    <input type="file" accept="image/jpeg,image/png,image/webp" multiple className="hidden" onChange={(e) => onFiles(e.target.files)} />
                  </label>
                  {images.length > 0 && <div className="mt-3 flex flex-wrap gap-3">{images.map((src, i) => (
                    <span key={i} className="relative">{/* eslint-disable-next-line @next/next/no-img-element */}<img src={src} alt={`Report photo ${i + 1}`} className="h-20 w-20 border border-[rgba(214,173,85,.3)] object-cover" />
                      <button type="button" aria-label="Remove photo" onClick={() => setImages(images.filter((_, x) => x !== i))} className="absolute -right-2 -top-2 flex h-7 w-7 items-center justify-center bg-[#D6AD55] text-sm font-bold text-[#050505]">×</button></span>
                  ))}</div>}
                </div>
                <button disabled={busy} className="btn-gold w-full justify-center text-base">{busy ? <><FontAwesomeIcon icon={faSpinner} spin /> Submitting…</> : <><FontAwesomeIcon icon={faTrash} /> Submit Report</>}</button>
                <p className="text-center text-xs text-[#696969]">You must be signed in. <Link href="/login" className="text-[#D6AD55] hover:underline">Login</Link> or <Link href="/register" className="text-[#D6AD55] hover:underline">create a free account</Link>.</p>
              </div>
            </div>
          </Reveal>
          <Reveal className="min-w-0 lg:sticky lg:top-24 lg:col-span-5" delay={0.1}>
            <div className="border border-[rgba(214,173,85,.14)] bg-[#0A0A0A] p-5 sm:p-6">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div><Eyebrow>02 — Location</Eyebrow>
                  <h2 className="font-display mt-2 text-xl font-bold">Pin the exact location</h2></div>
                <button type="button" onClick={locate} className="btn-ghost min-h-[44px] !px-3.5 !py-2 text-sm"><FontAwesomeIcon icon={faLocationCrosshairs} /> Use my location</button>
              </div>
              <div className="overflow-hidden border border-[rgba(214,173,85,.25)]">
                <MapView markers={[]} height={440} picked={pin} onPick={(lat, lng) => setPin({ lat, lng })} />
              </div>
              <p className="mt-3 break-words text-sm text-[#A1A1A1]">{pin ? <>Selected: <span className="font-display font-bold text-[#F4D184]">{pin.lat}, {pin.lng}</span> — tap the map to adjust.</> : "Tap anywhere on the map to place your pin."}</p>
            </div>
            <div className="mt-5 border-l-2 border-[#D6AD55] bg-[#111111] p-5 text-sm leading-relaxed text-[#A1A1A1]">
              <p className="font-display font-bold text-[#F8F8F8]">What happens next?</p>
              <p className="mt-1.5">Authority review → approval → team assignment → collection with evidence → authority verification → resolved. You are notified at every step.</p>
            </div>
          </Reveal>
        </form>
      </div>
    </section>
  </>);
}

export function LiveMapPage() {
  const [filters, setFilters] = useState({ status: "", category: "", q: "" });
  const [view, setView] = useState("map");
  const [layers, setLayers] = useState({ reports: true, campaigns: true, centers: true, initiatives: true });
  const reports = useFetch("/api/reports?limit=100");
  const campaigns = useFetch("/api/campaigns?limit=50");
  const centers = useFetch("/api/centers");
  const initiatives = useFetch("/api/initiatives");
  const toast = useToast();

  const filtered = useMemo(() => (reports.data?.items || []).filter((r) =>
    (!filters.status || r.status === filters.status) && (!filters.category || r.category === filters.category) &&
    (!filters.q || `${r.title} ${r.area} ${r.reportId}`.toLowerCase().includes(filters.q.toLowerCase()))), [reports.data, filters]);

  const markers = [
    ...(layers.reports ? filtered.filter((r) => r.lat).map((r) => ({ id: r._id, lat: r.lat, lng: r.lng, title: `${r.reportId} — ${r.title}`, sub: `${r.area} · ${r.status}`, kind: "report" })) : []),
    ...(layers.campaigns ? (campaigns.data?.items || []).filter((c) => c.lat).map((c) => ({ id: c._id, lat: c.lat, lng: c.lng, title: c.title, sub: `Campaign · ${fmtDate(c.date)}`, kind: "campaign" })) : []),
    ...(layers.centers ? (centers.data?.items || []).filter((c) => c.lat).map((c) => ({ id: c._id, lat: c.lat, lng: c.lng, title: c.name, sub: `Verified recycling center · ${c.area || ""}`, kind: "center" })) : []),
    ...(layers.initiatives ? (initiatives.data?.items || []).filter((c) => c.lat).map((c) => ({ id: c._id, lat: c.lat, lng: c.lng, title: c.name, sub: `${c.kind} · ${c.status}`, kind: "initiative" })) : []),
  ];
  const locate = () => navigator.geolocation?.getCurrentPosition(() => toast("Location found — map is centered on Karachi; zoom to your area."), () => toast("Location permission denied.", "error"));
  const layerCounts = { reports: filtered.length, campaigns: campaigns.data?.items?.length ?? "—", centers: centers.data?.items?.length ?? "—", initiatives: initiatives.data?.items?.length ?? "—" };

  return (<>
    <PageHero eyebrow="Live Garbage Map" title="Karachi's environmental map" text="Real database records only: waste reports, campaigns, verified recycling centers and green initiatives. Private addresses are never shown." />
    <section className="relative overflow-hidden">
      <div className="relative mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:py-14">
        <Reveal>
          <div className="grid border border-[rgba(214,173,85,.14)] bg-[#0A0A0A] lg:grid-cols-12">
            <div className="relative min-w-0 lg:col-span-5">
              <FontAwesomeIcon icon={faMagnifyingGlass} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#696969]" />
              <input className="input h-full min-h-[56px] !border-0 !bg-transparent !pl-11" placeholder="Search reports, areas, IDs…" value={filters.q} onChange={(e) => setFilters({ ...filters, q: e.target.value })} aria-label="Search map" />
            </div>
            <select className="input min-h-[56px] !border-0 !bg-transparent max-lg:border-t max-lg:border-[rgba(214,173,85,.14)] lg:col-span-2 lg:border-l lg:border-[rgba(214,173,85,.14)]" value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })} aria-label="Status filter"><option value="">All statuses</option>{REPORT_STATUSES.map((s) => <option key={s}>{s}</option>)}</select>
            <select className="input min-h-[56px] !border-0 !bg-transparent max-lg:border-t max-lg:border-[rgba(214,173,85,.14)] lg:col-span-3 lg:border-l lg:border-[rgba(214,173,85,.14)]" value={filters.category} onChange={(e) => setFilters({ ...filters, category: e.target.value })} aria-label="Category filter"><option value="">All categories</option>{REPORT_CATEGORIES.map((s) => <option key={s}>{s}</option>)}</select>
            <div className="flex max-lg:border-t max-lg:border-[rgba(214,173,85,.14)] lg:col-span-2 lg:border-l lg:border-[rgba(214,173,85,.14)]">
              <button onClick={() => setView("map")} aria-pressed={view === "map"} className={`min-h-[56px] flex-1 px-3 text-xs font-bold uppercase tracking-wider transition ${view === "map" ? "bg-[#D6AD55] text-[#050505]" : "text-[#A1A1A1] hover:text-[#F4D184]"}`}><FontAwesomeIcon icon={faMap} className="mr-2" />Map</button>
              <button onClick={() => setView("list")} aria-pressed={view === "list"} className={`min-h-[56px] flex-1 border-l border-[rgba(214,173,85,.14)] px-3 text-xs font-bold uppercase tracking-wider transition ${view === "list" ? "bg-[#D6AD55] text-[#050505]" : "text-[#A1A1A1] hover:text-[#F4D184]"}`}><FontAwesomeIcon icon={faList} className="mr-2" />List</button>
              <button onClick={locate} aria-label="My location" className="min-h-[56px] border-l border-[rgba(214,173,85,.14)] px-4 text-[#D6AD55] transition hover:bg-[#191919]"><FontAwesomeIcon icon={faLocationCrosshairs} /></button>
            </div>
          </div>
        </Reveal>
        <Reveal className="mt-5 flex flex-wrap items-center gap-2">
          {Object.keys(layers).map((k) => (
            <button key={k} onClick={() => setLayers({ ...layers, [k]: !layers[k] })} aria-pressed={layers[k]}
              className={`min-h-[40px] border px-3.5 py-2 text-xs font-bold uppercase tracking-wider transition ${layers[k] ? "border-[#D6AD55] bg-[rgba(214,173,85,.12)] text-[#F4D184]" : "border-[rgba(214,173,85,.2)] text-[#696969] hover:text-[#A1A1A1]"}`}>
              <span className={`mr-2 inline-block h-1.5 w-1.5 rounded-full align-middle ${layers[k] ? "bg-[#F4D184]" : "bg-[#696969]"}`} />{k} · {layerCounts[k]}
            </button>
          ))}
          <span className="ml-auto text-sm text-[#696969]"><span className="font-display font-extrabold text-[#F4D184]">{filtered.length}</span> reports match filters</span>
        </Reveal>
        <div className="mt-5">
          {reports.loading ? <div className="skeleton h-[520px]" /> : view === "map" ? (
            <div className="relative border border-[rgba(214,173,85,.3)]">
              <span className="pointer-events-none absolute left-0 top-0 z-[500] h-6 w-6 border-l-2 border-t-2 border-[#D6AD55]" aria-hidden="true" />
              <span className="pointer-events-none absolute bottom-0 right-0 z-[500] h-6 w-6 border-b-2 border-r-2 border-[#D6AD55]" aria-hidden="true" />
              <MapView markers={markers} height={540} />
            </div>
          ) : (
            filtered.length ? <Reveal><div className="grid gap-px border border-[rgba(214,173,85,.14)] bg-[rgba(214,173,85,.14)] sm:grid-cols-2 lg:grid-cols-3">{filtered.map((r) => (
              <article key={r._id} data-stagger className="group min-w-0 bg-[#0A0A0A] p-6 transition hover:bg-[#111111]">
                <div className="flex flex-wrap items-center justify-between gap-2"><span className="badge badge-gold">{r.reportId}</span><StatusBadge status={r.status} /></div>
                <h3 className="font-display mt-4 break-words text-lg font-bold leading-snug transition group-hover:text-[#F4D184]">{r.title}</h3>
                <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[#A1A1A1]">{r.description}</p>
                <p className="mt-4 border-t border-[rgba(214,173,85,.14)] pt-3 text-sm text-[#A1A1A1]"><FontAwesomeIcon icon={faLocationDot} className="mr-2 text-[#D6AD55]" />{r.area} · {r.category}</p>
                <p className="mt-1 text-xs text-[#696969]">Reported {fmtDate(r.createdAt)} · Severity {r.severity}</p>
              </article>))}</div></Reveal>
            : <EmptyState icon={faMap} title="No reports match these filters" text="Try clearing the search or choosing another status or category." />
          )}
        </div>
      </div>
    </section>
  </>);
}

export function GuidesPage({ segregation }) {
  const { data, loading } = useFetch("/api/guides");
  const [material, setMaterial] = useState("");
  const items = (data?.items || []).filter((g) => !material || g.material === material);
  return (<>
    <PageHero eyebrow={segregation ? "Waste Segregation Guide" : "Recycling Guide"} title={segregation ? "Segregate right, every day" : "Recycle every material correctly"}
      text={segregation ? "Separate organic, recyclable and residual waste at home so collection is faster and recycling actually happens." : "Material-by-material instructions from CleanKarachi's published recycling guides."} />
    <section className="relative overflow-hidden">
      <RecycleMark className="pointer-events-none absolute -right-16 top-8 hidden w-64 opacity-40 lg:block" />
      <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:py-20">
        {segregation && (
          <Reveal className="mb-14">
            <div className="grid border border-[rgba(214,173,85,.14)] md:grid-cols-3">
              {[["01", "Organic Bin", "Food scraps, fruit peels, garden waste. Compost where possible."],
                ["02", "Recyclable Bin", "Clean plastic, paper, cardboard, glass and metal — rinsed and dry."],
                ["03", "Residual Bin", "Only what cannot be reused or recycled. Bag securely for collection points."]].map(([n, t, x], i) => (
                <div key={t} data-stagger className={`group relative overflow-hidden bg-[#0A0A0A] p-7 transition hover:bg-[#111111] sm:p-9 ${i ? "border-t border-[rgba(214,173,85,.14)] md:border-l md:border-t-0" : ""}`}>
                  <span className="font-display pointer-events-none absolute -right-1 -top-4 text-[84px] font-extrabold leading-none text-[rgba(214,173,85,.08)]">{n}</span>
                  <FontAwesomeIcon icon={faRecycle} className="relative text-xl text-[#D6AD55]" />
                  <h3 className="font-display relative mt-5 text-2xl font-extrabold">{t}</h3>
                  <p className="relative mt-3 text-sm leading-relaxed text-[#A1A1A1]">{x}</p>
                </div>
              ))}
            </div>
          </Reveal>
        )}
        <Reveal>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div><Eyebrow>{segregation ? "Material Guides" : "By Material"}</Eyebrow>
              <h2 className="font-display mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">Sort it <span className="text-[#F4D184]">before</span> it leaves home.</h2></div>
            <p className="text-sm text-[#696969]">{loading ? "Loading guides…" : `${items.length} guide${items.length === 1 ? "" : "s"} shown`}</p>
          </div>
          <div className="mt-7 flex flex-wrap gap-2">
            <Chip active={!material} onClick={() => setMaterial("")}>All materials</Chip>
            {MATERIAL_CATEGORIES.map((m) => <Chip key={m} active={material === m} onClick={() => setMaterial(m)}>{m}</Chip>)}
          </div>
        </Reveal>
        <div className="mt-8">
          {loading ? <SkeletonCards /> : items.length ? (
            <Reveal><div className="grid gap-px border border-[rgba(214,173,85,.14)] bg-[rgba(214,173,85,.14)] sm:grid-cols-2 lg:grid-cols-3">
              {items.map((g, idx) => (
                <article key={g._id} data-stagger className="group min-w-0 bg-[#0A0A0A] p-6 transition hover:bg-[#111111] sm:p-7">
                  <div className="flex items-start justify-between gap-3">
                    <span className="flex h-12 w-12 items-center justify-center border border-[rgba(214,173,85,.4)] text-[#D6AD55] transition group-hover:bg-[#D6AD55] group-hover:text-[#050505]"><FontAwesomeIcon icon={faRecycle} /></span>
                    <span className="font-display text-sm font-extrabold text-[#696969]">{String(idx + 1).padStart(2, "0")}</span>
                  </div>
                  <h3 className="font-display mt-5 break-words text-xl font-bold leading-snug">{g.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#A1A1A1]">{g.summary}</p>
                  <ul className="mt-5 space-y-2.5 border-t border-[rgba(214,173,85,.14)] pt-4 text-sm text-[#A1A1A1]">{(g.instructions || []).map((s, i) => <li key={i} className="flex gap-2.5"><FontAwesomeIcon icon={faCircleCheck} className="mt-1 shrink-0 text-[#D6AD55]" /><span className="min-w-0">{s}</span></li>)}</ul>
                  {!!g.dontList?.length && <p className="mt-5 border-l-2 border-[#D6AD55] bg-[#191919] px-3.5 py-2.5 text-xs leading-relaxed text-[#A1A1A1]"><FontAwesomeIcon icon={faTriangleExclamation} className="mr-2 text-[#F4D184]" />{g.dontList.join(" · ")}</p>}
                </article>
              ))}
            </div></Reveal>
          ) : <EmptyState icon={faRecycle} title="No guides for this material yet" text="Administrators publish recycling guides from the CMS." />}
        </div>
      </div>
    </section>
  </>);
}

export function CentersPage() {
  const [q, setQ] = useState(""); const [material, setMaterial] = useState("");
  const { data, loading } = useFetch(`/api/centers?q=${encodeURIComponent(q)}&material=${encodeURIComponent(material)}`, [q, material]);
  return (<>
    <PageHero eyebrow="Recycling Centers" title="Verified recycling centers" text="Only centers verified by administrators appear here. We never invent businesses or claim unverified centers are operational." />
    <section className="relative overflow-hidden" style={gridBg}>
      <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:py-20">
        <Reveal>
          <div className="grid border border-[rgba(214,173,85,.2)] bg-[#0A0A0A] sm:grid-cols-3">
            <div className="relative min-w-0 sm:col-span-2">
              <FontAwesomeIcon icon={faMagnifyingGlass} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#696969]" />
              <input className="input min-h-[56px] !border-0 !bg-transparent !pl-11" placeholder="Search by name, area or address…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search centers" />
            </div>
            <select className="input min-h-[56px] !border-0 !bg-transparent max-sm:border-t max-sm:border-[rgba(214,173,85,.14)] sm:border-l sm:border-[rgba(214,173,85,.14)]" value={material} onChange={(e) => setMaterial(e.target.value)} aria-label="Material filter"><option value="">All materials</option>{MATERIAL_CATEGORIES.map((m) => <option key={m}>{m}</option>)}</select>
          </div>
          <p className="mt-4 text-sm text-[#696969]">{loading ? "Searching verified centers…" : <><span className="font-display font-extrabold text-[#F4D184]">{data?.items?.length || 0}</span> verified center{(data?.items?.length || 0) === 1 ? "" : "s"} listed</>}</p>
        </Reveal>
        <div className="mt-8">
          {loading ? <SkeletonCards /> : data?.items?.length ? (
            <Reveal><div className="border-t border-[rgba(214,173,85,.14)]">
              {data.items.map((c, i) => (
                <article key={c._id} data-stagger className="group grid gap-4 border-b border-[rgba(214,173,85,.14)] bg-[#050505]/70 py-6 transition hover:bg-[#111111] sm:grid-cols-[64px_1fr_auto] sm:gap-6 sm:px-5">
                  <span className="font-display text-3xl font-extrabold text-[#A98239] transition group-hover:text-[#F4D184]">{String(i + 1).padStart(2, "0")}</span>
                  <div className="min-w-0">
                    <h3 className="font-display break-words text-xl font-bold">{c.name}</h3>
                    <p className="mt-2 break-words text-sm text-[#A1A1A1]"><FontAwesomeIcon icon={faLocationDot} className="mr-2 text-[#D6AD55]" />{c.address || c.area}</p>
                    {c.phone && <p className="mt-1.5 text-sm text-[#A1A1A1]"><FontAwesomeIcon icon={faPhone} className="mr-2 text-[#D6AD55]" />{c.phone}</p>}
                    {c.hours && <p className="mt-1.5 text-sm text-[#A1A1A1]">Hours: {c.hours}</p>}
                    <div className="mt-4 flex flex-wrap gap-1.5">{(c.materials || []).map((m) => <span key={m} className="badge">{m}</span>)}</div>
                  </div>
                  <span className="h-fit"><Badge tone="#D6AD55">Verified</Badge></span>
                </article>
              ))}
            </div></Reveal>
          ) : <EmptyState icon={faRecycle} title="No verified recycling centers listed yet" text="Centers appear here only after an administrator adds and verifies them. If you run a recycling center, contact us to get verified." action={<Link href="/contact" className="btn-gold mt-5">Contact CleanKarachi</Link>} />}
        </div>
      </div>
    </section>
  </>);
}

export function CampaignsPage() {
  const [type, setType] = useState("");
  const { data, loading } = useFetch(`/api/campaigns?limit=50${type ? `&type=${encodeURIComponent(type)}` : ""}`, [type]);
  const items = data?.items || [];
  const [featured, ...rest] = items;
  const card = (c, big = false) => (
    <article key={c._id} data-stagger className={`group flex min-w-0 flex-col border border-[rgba(214,173,85,.14)] bg-[#0A0A0A] transition hover:border-[rgba(214,173,85,.45)] hover:bg-[#111111] ${big ? "p-7 sm:p-10" : "p-6"}`}>
      <div className="flex flex-wrap items-center justify-between gap-2"><span className="badge badge-gold">{c.type}</span><StatusBadge status={c.status} /></div>
      <h3 className={`font-display mt-5 break-words font-extrabold leading-tight transition group-hover:text-[#F4D184] ${big ? "text-3xl sm:text-4xl" : "text-xl"}`}>{c.title}</h3>
      <p className={`mt-3 flex-1 leading-relaxed text-[#A1A1A1] ${big ? "line-clamp-4 max-w-2xl" : "line-clamp-3 text-sm"}`}>{c.description}</p>
      {!!c.capacity && (
        <div className="mt-5">
          <div className="flex justify-between text-xs text-[#696969]"><span>Volunteers registered</span><span className="font-display font-bold text-[#F4D184]">{c.participants} / {c.capacity}</span></div>
          <div className="mt-2 h-1.5 overflow-hidden bg-[#202020]"><div className="h-full bg-gradient-to-r from-[#A98239] to-[#F4D184] transition-all duration-700" style={{ width: `${Math.min(100, Math.round(((c.participants || 0) / c.capacity) * 100))}%` }} /></div>
        </div>
      )}
      <div className="mt-5 space-y-1.5 border-t border-[rgba(214,173,85,.14)] pt-4 text-sm text-[#A1A1A1]">
        <p><FontAwesomeIcon icon={faCalendarDays} className="mr-2 text-[#D6AD55]" />{fmtDate(c.date)}</p>
        <p className="break-words"><FontAwesomeIcon icon={faLocationDot} className="mr-2 text-[#D6AD55]" />{c.location}</p>
        <p><FontAwesomeIcon icon={faUsers} className="mr-2 text-[#D6AD55]" />{c.participants} registered</p>
      </div>
      <Link href={`/campaigns/${c._id}`} className={`${big ? "btn-gold" : "btn-ghost"} mt-6 justify-center text-sm`}>View &amp; Join <FontAwesomeIcon icon={faArrowRight} /></Link>
    </article>
  );
  return (<>
    <PageHero eyebrow="Cleanup Campaigns" title="Show up for Karachi" text="Neighborhood and beach cleanups, tree plantation, recycling drives and awareness walks — approved by authorities, powered by volunteers." />
    <section className="relative overflow-hidden">
      <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:py-20">
        <Reveal>
          <div className="flex flex-wrap gap-2">
            <Chip active={!type} onClick={() => setType("")}>All types</Chip>
            {CAMPAIGN_TYPES.map((t) => <Chip key={t} active={type === t} onClick={() => setType(t)}>{t}</Chip>)}
          </div>
        </Reveal>
        <div className="mt-9">
          {loading ? <SkeletonCards /> : items.length ? (
            <Reveal>
              <div className="grid gap-5 lg:grid-cols-12">
                <div className="lg:col-span-7">{card(featured, true)}</div>
                <div className="relative hidden overflow-hidden border border-[rgba(214,173,85,.14)] bg-[#0A0A0A] lg:col-span-5 lg:block" style={gridBg}>
                  <Orbit className="absolute -right-16 -top-16 w-72 opacity-70" />
                  <div className="relative flex h-full flex-col justify-end p-8">
                    <p className="font-display text-6xl font-extrabold leading-none text-[#F4D184]">{items.length}</p>
                    <p className="mt-2 text-sm uppercase tracking-[0.25em] text-[#A1A1A1]">{type || "Approved"} campaigns listed</p>
                    <p className="mt-4 max-w-xs text-sm leading-relaxed text-[#696969]">Attendance is verified by organizers — points follow proof, not promises.</p>
                  </div>
                </div>
              </div>
              {!!rest.length && <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{rest.map((c) => card(c))}</div>}
            </Reveal>
          ) : <EmptyState icon={faUsers} title="No campaigns in this category yet" text="Verified organizations and authorities can create campaigns from their dashboards." />}
        </div>
      </div>
    </section>
  </>);
}

export function CampaignDetailPage({ id }) {
  const { data, loading, reload } = useFetch(`/api/campaigns/${id}`);
  const toast = useToast();
  if (loading) return <Section><SkeletonCards n={2} /></Section>;
  if (!data?.campaign) return <Section><EmptyState title="Campaign not found" text="This campaign may have been removed." action={<Link href="/campaigns" className="btn-gold mt-5">All Campaigns</Link>} /></Section>;
  const c = data.campaign;
  const act = async (action) => {
    await api(`/api/campaigns/${id}`, { method: "PATCH", body: JSON.stringify({ action }) });
    toast(action === "register" ? "Registration confirmed. See you there!" : "Registration cancelled.");
    reload();
  };
  const fill = c.capacity ? Math.min(100, Math.round(((c.participants || 0) / c.capacity) * 100)) : null;
  const treeFill = c.targetTrees ? Math.min(100, Math.round(((c.verifiedTrees || 0) / c.targetTrees) * 100)) : null;
  return (<>
    <PageHero eyebrow={c.type} title={c.title} text={c.description}>
      <div className="mt-7 flex flex-wrap gap-3">
        <ActionButton onClick={() => act("register")}>Register as Volunteer</ActionButton>
        <ActionButton className="btn-ghost" onClick={() => act("cancel-registration")}>Cancel Registration</ActionButton>
      </div>
    </PageHero>
    <section className="relative overflow-hidden">
      <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:py-20">
        <div className="grid items-start gap-8 lg:grid-cols-12">
          <Reveal className="min-w-0 lg:sticky lg:top-24 lg:col-span-4">
            <div className="border border-[rgba(214,173,85,.2)] bg-[#0A0A0A] p-6 sm:p-7">
              <Eyebrow>Event Details</Eyebrow>
              <div className="mt-6 space-y-4 text-sm text-[#A1A1A1]">
                <p><FontAwesomeIcon icon={faCalendarDays} className="mr-2.5 text-[#D6AD55]" />{fmtDate(c.date)}</p>
                <p className="break-words"><FontAwesomeIcon icon={faLocationDot} className="mr-2.5 text-[#D6AD55]" />{c.location}</p>
                <p><FontAwesomeIcon icon={faUsers} className="mr-2.5 text-[#D6AD55]" />{c.participants} registered{c.capacity ? ` of ${c.capacity}` : ""}</p>
                {fill != null && <div><div className="h-1.5 overflow-hidden bg-[#202020]"><div className="h-full bg-gradient-to-r from-[#A98239] to-[#F4D184] transition-all duration-700" style={{ width: `${fill}%` }} /></div><p className="mt-1.5 text-xs text-[#696969]">{fill}% of volunteer capacity filled</p></div>}
                <p className="flex flex-wrap items-center gap-2">Status: <StatusBadge status={c.status} /></p>
                {c.organization && <p className="flex flex-wrap items-center gap-2">Organizer: {c.organization.name} {c.organization.verificationStatus === "Verified" && <Badge tone="#D6AD55">Verified</Badge>}</p>}
                {c.targetTrees ? (
                  <div className="border-t border-[rgba(214,173,85,.14)] pt-4">
                    <p><FontAwesomeIcon icon={faTree} className="mr-2.5 text-[#D6AD55]" />Target: {c.targetTrees} trees · Verified: {c.verifiedTrees || 0}</p>
                    <div className="mt-3 h-1.5 overflow-hidden bg-[#202020]"><div className="h-full bg-gradient-to-r from-[#A98239] to-[#F4D184] transition-all duration-700" style={{ width: `${treeFill}%` }} /></div>
                    <p className="mt-1.5 text-xs text-[#696969]">{treeFill}% of tree target verified</p>
                  </div>
                ) : null}
              </div>
            </div>
            <Link href="/campaigns" className="btn-ghost mt-4 w-full justify-center text-sm">All Campaigns</Link>
          </Reveal>
          <Reveal className="min-w-0 space-y-6 lg:col-span-8" delay={0.08}>
            {c.lat && <div className="overflow-hidden border border-[rgba(214,173,85,.3)]"><MapView markers={[{ id: c._id, lat: c.lat, lng: c.lng, title: c.title, sub: c.location, kind: "campaign" }]} height={320} /></div>}
            <div className="border border-[rgba(214,173,85,.14)] bg-[#0A0A0A] p-6 sm:p-8">
              <Eyebrow>Progress</Eyebrow>
              <h3 className="font-display mt-3 text-2xl font-extrabold">Progress updates</h3>
              {c.progressUpdates?.length ? (
                <ol className="relative mt-7 space-y-6 border-l border-[rgba(214,173,85,.3)] pl-6">
                  {c.progressUpdates.map((u, i) => (
                    <li key={i} data-stagger className="relative text-sm leading-relaxed text-[#A1A1A1]">
                      <span className="absolute -left-[29px] top-1.5 h-2 w-2 rotate-45 bg-[#D6AD55]" aria-hidden="true" />
                      <span className="font-display block text-xs font-bold uppercase tracking-wider text-[#A98239]">{fmtDate(u.at)}</span>
                      <span className="mt-1 block break-words">{u.text}</span>
                    </li>
                  ))}
                </ol>
              ) : <p className="mt-4 text-sm text-[#696969]">No progress updates yet. Organizers post updates here.</p>}
            </div>
            {!!c.gallery?.length && (
              <div>
                <Eyebrow>Gallery</Eyebrow>
                <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">{c.gallery.map((src, i) => /* eslint-disable-next-line @next/next/no-img-element */ <img key={i} src={src} alt="Campaign photo" className={`w-full border border-[rgba(214,173,85,.2)] object-cover ${i === 0 ? "col-span-2 h-56 sm:h-64" : "h-36 sm:h-40"}`} />)}</div>
              </div>
            )}
          </Reveal>
        </div>
      </div>
    </section>
  </>);
}

export function EnvPage({ mode }) {
  const { data } = useFetch("/api/environment");
  const hourly = mode === "aqi" ? (data?.hourlyAqi || []) : (data?.hourlyTemp || []);
  const peak = hourly.length ? Math.max(...hourly.map((h) => (mode === "aqi" ? h.usAqi ?? h.pm25 : h.temperature) ?? 0)) : null;
  return (<>
    <PageHero eyebrow={mode === "aqi" ? "Air Quality" : "Heat Monitoring"}
      title={mode === "aqi" ? "Karachi air quality, live" : "Karachi heat, monitored live"}
      text={mode === "aqi" ? "PM2.5, PM10 and AQI from the Open-Meteo air-quality service, with source and update time. If the provider is unavailable, we say so — values are never invented."
        : "Temperature, humidity and wind from the Open-Meteo weather service, plus heat-safety guidance for Karachi summers."} />
    <section className="relative overflow-hidden" style={gridBg}>
      <Orbit className="pointer-events-none absolute -right-24 top-0 hidden w-[360px] opacity-50 lg:block" />
      <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:py-20">
        <Reveal>
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div><Eyebrow>Live Readings</Eyebrow>
              <h2 className="font-display mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">{mode === "aqi" ? "What Karachi is " : "How hot Karachi "}<span className="text-[#F4D184]">{mode === "aqi" ? "breathing." : "feels."}</span></h2></div>
            <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.25em] text-[#A1A1A1]"><span className="h-2 w-2 animate-pulse rounded-full bg-[#F4D184]" />Provider data</span>
          </div>
          <EnvSummary mode={mode} />
        </Reveal>
        {!!hourly.length && (
          <Reveal className="mt-8">
            <div className="border border-[rgba(214,173,85,.2)] bg-[#0A0A0A] p-5 sm:p-8">
              <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
                <div>
                  <Eyebrow>Hourly Forecast</Eyebrow>
                  <h3 className="font-display mt-3 text-xl font-bold sm:text-2xl">{mode === "aqi" ? "Hourly PM2.5 / US AQI (provider forecast)" : "Hourly temperature °C (provider forecast)"}</h3>
                </div>
                {peak != null && <p className="text-right"><span className="font-display block text-3xl font-extrabold text-[#F4D184]">{peak}{mode === "aqi" ? "" : "°C"}</span><span className="text-xs uppercase tracking-wider text-[#696969]">Forecast peak</span></p>}
              </div>
              <div className="h-72 min-w-0">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={hourly}>
                    <defs>
                      <linearGradient id="envGold" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#D6AD55" stopOpacity={0.35} />
                        <stop offset="100%" stopColor="#D6AD55" stopOpacity={0.02} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid stroke="rgba(214,173,85,.12)" vertical={false} />
                    <XAxis dataKey="time" stroke="#696969" fontSize={11} tickLine={false} axisLine={{ stroke: "rgba(214,173,85,.25)" }} />
                    <YAxis stroke="#696969" fontSize={11} tickLine={false} axisLine={false} width={36} />
                    <Tooltip contentStyle={chartStyle} cursor={{ stroke: "rgba(214,173,85,.4)" }} />
                    {mode === "aqi" ? <>
                      <Area type="monotone" dataKey="pm25" stroke="#F4D184" strokeWidth={2.5} fill="url(#envGold)" dot={false} name="PM2.5" />
                      <Line type="monotone" dataKey="usAqi" stroke="#A1A1A1" strokeWidth={2} dot={false} name="US AQI" />
                    </> : <Area type="monotone" dataKey="temperature" stroke="#F4D184" strokeWidth={2.5} fill="url(#envGold)" dot={false} name="°C" />}
                  </AreaChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-4 flex flex-wrap gap-5 text-xs text-[#A1A1A1]">
                <span><span className="mr-2 inline-block h-0.5 w-6 align-middle bg-[#F4D184]" />{mode === "aqi" ? "PM2.5 µg/m³" : "Temperature °C"}</span>
                {mode === "aqi" && <span><span className="mr-2 inline-block h-0.5 w-6 align-middle bg-[#A1A1A1]" />US AQI</span>}
              </div>
            </div>
          </Reveal>
        )}
        <Reveal className="mt-12">
          <FeatureGrid items={mode === "aqi" ? [
            [faWind, "What AQI means", "0–50 Good, 51–100 Moderate, 101–150 unhealthy for sensitive groups, 151+ unhealthy. Sensitive groups should limit long outdoor exertion on high-AQI days.", ""],
            [faLeaf, "Reduce pollution", "Segregate waste, never burn garbage, use public transport where possible, and support tree plantation.", "/tree-plantation"],
            [faTriangleExclamation, "Burning garbage", "Open burning is a major local pollution source. Report illegal dumping and burning through CleanKarachi.", "/report-waste"],
          ] : [
            [faTemperatureHalf, "Stay safe in heat", "Drink water regularly, avoid midday sun, wear light clothing, and check on elderly neighbours and outdoor workers.", ""],
            [faTree, "Shade cools streets", "Trees and green spaces lower street temperatures. Join a plantation campaign near you.", "/tree-plantation"],
            [faSeedling, "Urban cooling", "Explore verified cooling initiatives and community greening projects.", "/urban-cooling"],
          ]} />
        </Reveal>
      </div>
    </section>
  </>);
}

export function InitiativesPage({ cooling }) {
  const { data, loading } = useFetch("/api/initiatives");
  const items = data?.items || [];
  return (<>
    <PageHero eyebrow={cooling ? "Urban Cooling Initiatives" : "Tree Plantation"}
      title={cooling ? "Cooling Karachi, together" : "Plant trees. Verify impact."}
      text={cooling ? "Green spaces, shade and community cooling projects with verified progress tracking. Green belongs in our streets and photos — the platform stays Graphite Gold."
        : "Plantation campaigns and green initiatives tracked from proposal to verified completion. Trees are only counted after verification."} />
    <section className="relative overflow-hidden">
      <Orbit className="pointer-events-none absolute -left-24 top-10 hidden w-[340px] opacity-40 lg:block" />
      <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:py-20">
        <Reveal>
          <div className="mb-9 flex flex-wrap items-end justify-between gap-4">
            <div><Eyebrow>{cooling ? "Cooling Projects" : "Green Initiatives"}</Eyebrow>
              <h2 className="font-display mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">Progress, <span className="text-[#F4D184]">verified.</span></h2></div>
            {!loading && <p className="text-sm text-[#696969]"><span className="font-display font-extrabold text-[#F4D184]">{items.length}</span> initiative{items.length === 1 ? "" : "s"} tracked</p>}
          </div>
        </Reveal>
        {loading ? <SkeletonCards /> : items.length ? (
          <Reveal><div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((i, idx) => (
              <article key={i._id} data-stagger className={`group relative min-w-0 overflow-hidden border border-[rgba(214,173,85,.14)] bg-[#0A0A0A] p-6 transition hover:border-[rgba(214,173,85,.45)] hover:bg-[#111111] ${idx === 0 ? "sm:col-span-2 lg:col-span-1 lg:row-span-1" : ""}`}>
                <span className="font-display pointer-events-none absolute -right-1 -top-4 text-[76px] font-extrabold leading-none text-[rgba(214,173,85,.07)]">{String(idx + 1).padStart(2, "0")}</span>
                <div className="relative flex flex-wrap items-center justify-between gap-2"><span className="badge badge-gold">{i.kind}</span><StatusBadge status={i.status} /></div>
                <h3 className="font-display relative mt-5 break-words text-xl font-bold leading-snug">{i.name}</h3>
                <p className="relative mt-2 line-clamp-3 text-sm leading-relaxed text-[#A1A1A1]">{i.description}</p>
                <p className="relative mt-4 break-words text-sm text-[#A1A1A1]"><FontAwesomeIcon icon={faLocationDot} className="mr-2 text-[#D6AD55]" />{i.location}</p>
                {i.targetTrees ? <p className="relative mt-1.5 text-sm text-[#A1A1A1]"><FontAwesomeIcon icon={faTree} className="mr-2 text-[#D6AD55]" />Verified trees: {i.verifiedTrees || 0} / {i.targetTrees} target</p> : null}
                <div className="relative mt-6">
                  <div className="flex items-baseline justify-between"><span className="font-display text-3xl font-extrabold text-[#F4D184]">{i.progress || 0}%</span><span className="text-xs text-[#696969]">{i.verified ? "Verified initiative" : "Awaiting verification"}</span></div>
                  <div className="mt-2 h-1.5 overflow-hidden bg-[#202020]"><div className="h-full bg-gradient-to-r from-[#A98239] to-[#F4D184] transition-all duration-700" style={{ width: `${i.progress || 0}%` }} /></div>
                  <p className="mt-1.5 text-xs text-[#696969]">{i.progress || 0}% progress {i.verified ? "· Verified initiative" : "· Awaiting verification"}</p>
                </div>
              </article>
            ))}
          </div></Reveal>
        ) : <EmptyState icon={faTree} title="No initiatives yet" text="Verified organizations can propose plantation and cooling initiatives from their dashboard." action={<Link href="/campaigns" className="btn-gold mt-5">See Campaigns</Link>} />}
        <Reveal className="mt-14">
          <Eyebrow>Join In</Eyebrow>
          <h2 className="font-display mb-7 mt-4 text-3xl font-extrabold tracking-tight">Upcoming campaigns</h2>
          <CampaignCards limit={3} />
        </Reveal>
      </div>
    </section>
  </>);
}

export function WasteManagementPage() {
  const { data, loading } = useFetch("/api/categories");
  const toast = useToast();
  const [form, setForm] = useState({ material: "Plastic", quantityKg: "", area: AREAS[0], address: "", preferredDate: "", notes: "" });
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault(); setBusy(true);
    try { await api("/api/collection-requests", { method: "POST", body: JSON.stringify({ ...form, quantityKg: form.quantityKg ? +form.quantityKg : undefined }) }); toast("Collection request submitted. Authorities will schedule it."); }
    catch (err) { toast(err.message.includes("sign in") ? "Please sign in to request a collection." : err.message, "error"); }
    finally { setBusy(false); }
  };
  return (<>
    <PageHero eyebrow="Waste Management" title="From bins to verified disposal" text="Waste categories, collection requests, scheduling, task assignment, measured quantities and disposal records — connected to reporting and the collection workforce." />
    <section className="relative overflow-hidden" style={gridBg}>
      <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:py-20">
        <Reveal>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div><Eyebrow>Material Categories</Eyebrow>
              <h2 className="font-display mt-4 text-3xl font-extrabold tracking-tight sm:text-5xl">Ten managed<br /><span className="text-[#F4D184]">waste streams.</span></h2></div>
            <RecycleMark className="hidden w-28 opacity-70 sm:block" />
          </div>
        </Reveal>
        <div className="mt-10">
          {loading ? <SkeletonCards /> : (
            <Reveal><div className="grid gap-px border border-[rgba(214,173,85,.14)] bg-[rgba(214,173,85,.14)] sm:grid-cols-2 lg:grid-cols-5">
              {(data?.items || []).map((c, i) => (
                <button key={c._id} type="button" data-stagger onClick={() => setForm({ ...form, material: MATERIAL_CATEGORIES.includes(c.name) ? c.name : form.material })}
                  className="group min-w-0 bg-[#0A0A0A] p-5 text-left transition hover:bg-[#111111]" aria-label={`Select ${c.name} for collection`}>
                  <div className="flex items-start justify-between">
                    <FontAwesomeIcon icon={faRecycle} className="text-xl text-[#D6AD55] transition group-hover:text-[#F4D184]" />
                    <span className="font-display text-xs font-extrabold text-[#696969]">{String(i + 1).padStart(2, "0")}</span>
                  </div>
                  <h3 className="font-display mt-4 break-words font-bold leading-snug">{c.name}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#A1A1A1]">{c.description}</p>
                  <span className={`badge mt-4 ${c.recyclable ? "badge-gold" : ""}`}>{c.recyclable ? "Recyclable" : "Special handling"}</span>
                </button>
              ))}
            </div></Reveal>
          )}
        </div>
      </div>
    </section>
    <section className="relative overflow-hidden border-t border-[rgba(214,173,85,.14)]">
      <div className="relative mx-auto grid max-w-7xl items-start gap-10 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:py-20">
        <Reveal className="lg:col-span-4">
          <Eyebrow>Collection Request</Eyebrow>
          <h2 className="font-display mt-4 text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">Request a<br />scheduled<br /><span className="text-[#F4D184]">collection.</span></h2>
          <p className="mt-5 max-w-sm leading-relaxed text-[#A1A1A1]">Tell us the material, estimated weight and area. Authorities schedule the pickup and assign a verified collection team.</p>
          <ol className="mt-8 space-y-0 border-t border-[rgba(214,173,85,.14)]">
            {["Submit the request", "Authority schedules it", "Team collects & records kg"].map((s, i) => (
              <li key={s} className="flex items-center gap-4 border-b border-[rgba(214,173,85,.14)] py-3.5 text-sm text-[#A1A1A1]">
                <span className="font-display font-extrabold text-[#A98239]">0{i + 1}</span>{s}
              </li>
            ))}
          </ol>
        </Reveal>
        <Reveal className="min-w-0 lg:col-span-8" delay={0.08}>
          <form onSubmit={submit} className="grid gap-5 border border-[rgba(214,173,85,.2)] bg-[#0A0A0A] p-5 sm:grid-cols-2 sm:p-8">
            <div><label className="label">Material</label><select className="input" value={form.material} onChange={(e) => setForm({ ...form, material: e.target.value })}>{MATERIAL_CATEGORIES.map((m) => <option key={m}>{m}</option>)}</select></div>
            <div><label className="label">Estimated quantity (kg)</label><input type="number" min="0" className="input" value={form.quantityKg} onChange={(e) => setForm({ ...form, quantityKg: e.target.value })} placeholder="e.g. 25" /></div>
            <div><label className="label">Area</label><select className="input" value={form.area} onChange={(e) => setForm({ ...form, area: e.target.value })}>{AREAS.map((a) => <option key={a}>{a}</option>)}</select></div>
            <div><label className="label">Preferred date</label><input type="date" className="input" value={form.preferredDate} onChange={(e) => setForm({ ...form, preferredDate: e.target.value })} /></div>
            <div className="sm:col-span-2"><label className="label">Pickup address (private)</label><input className="input" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} placeholder="Street / block" /></div>
            <div className="sm:col-span-2"><label className="label">Notes</label><textarea rows={3} className="input" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Anything the collection team should know…" /></div>
            <button disabled={busy} className="btn-gold min-h-[52px] justify-center sm:col-span-2">{busy ? <><FontAwesomeIcon icon={faSpinner} spin /> Submitting…</> : <><FontAwesomeIcon icon={faTruckFast} /> Submit Collection Request</>}</button>
          </form>
        </Reveal>
      </div>
      <div className="relative mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:pb-20">
        <Reveal><FeatureGrid items={[
          [faClipboardList, "Task Assignment", "Authorities assign collection tasks with priority, location and instructions.", "/how-it-works"],
          [faTruckFast, "Workforce Tracking", "Teams submit evidence; performance analytics show verified completions.", "/impact"],
          [faRecycle, "Disposal Records", "Measured kilograms and disposal information are recorded per task.", "/recycling-guide"],
        ]} /></Reveal>
      </div>
    </section>
  </>);
}

export function CommunityPage() {
  const announcements = useFetch("/api/content?type=announcement");
  const leaderboard = useFetch("/api/leaderboard");
  const top = leaderboard.data?.items || [];
  const maxPts = top.length ? Math.max(...top.map((u) => u.points || 0), 1) : 1;
  return (<>
    <PageHero eyebrow="Community" title="Karachi, cleaning together" text="Announcements, verified contributions, badges and the community leaderboard — points are earned only through verified actions." />
    <section className="relative overflow-hidden">
      <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:py-20">
        <Reveal>
          <Eyebrow>Announcements</Eyebrow>
          <h2 className="font-display mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">Latest from <span className="text-[#F4D184]">CleanKarachi</span></h2>
        </Reveal>
        <div className="mt-9">
          {announcements.loading ? <SkeletonCards n={2} /> : announcements.data?.items?.length ? (
            <Reveal><div className="border-t border-[rgba(214,173,85,.14)]">
              {announcements.data.items.map((a, i) => (
                <article key={a._id} data-stagger className="group grid gap-3 border-b border-[rgba(214,173,85,.14)] py-6 transition hover:bg-[#0A0A0A] sm:grid-cols-[110px_1fr] sm:gap-8 sm:px-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#A98239]">{fmtDate(a.createdAt)}<span className="font-display mt-1 block text-2xl font-extrabold text-[rgba(214,173,85,.35)]">{String(i + 1).padStart(2, "0")}</span></p>
                  <div className="min-w-0">
                    <h3 className="font-display break-words text-xl font-bold transition group-hover:text-[#F4D184]">{a.title}</h3>
                    <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[#A1A1A1]">{a.body}</p>
                  </div>
                </article>
              ))}
            </div></Reveal>
          ) : <EmptyState icon={faUsers} title="No announcements yet" text="Platform announcements from administrators will appear here." />}
        </div>
      </div>
    </section>
    <section className="relative overflow-hidden border-t border-[rgba(214,173,85,.14)]" style={gridBg}>
      <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:py-20">
        <div className="grid items-start gap-10 lg:grid-cols-12">
          <Reveal className="lg:col-span-4">
            <Eyebrow>Leaderboard</Eyebrow>
            <h2 className="font-display mt-4 text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl">Top verified<br /><span className="text-[#F4D184]">contributors.</span></h2>
            <p className="mt-5 max-w-sm leading-relaxed text-[#A1A1A1]">Points are awarded server-side, once per verified action. No self-reporting, no inflation.</p>
            <div className="mt-9 space-y-px border border-[rgba(214,173,85,.14)]">
              {[["Eco Starter", "50 verified points"], ["Clean Streets Champion", "150 verified points"], ["Karachi Green Guardian", "400 verified points"]].map(([b, x], i) => (
                <div key={b} data-stagger className="group flex items-center gap-4 bg-[#0A0A0A] px-5 py-4 transition hover:bg-[#111111]">
                  <FontAwesomeIcon icon={faAward} className={`text-xl ${i === 2 ? "text-[#F4D184]" : "text-[#A98239]"}`} />
                  <span className="min-w-0"><span className="font-display block break-words font-bold">{b}</span><span className="text-xs text-[#696969]">{x}</span></span>
                </div>
              ))}
            </div>
          </Reveal>
          <Reveal className="min-w-0 lg:col-span-8" delay={0.08}>
            {leaderboard.loading ? <SkeletonCards n={2} /> : top.length ? (
              <div className="border border-[rgba(214,173,85,.2)] bg-[#0A0A0A]">
                {top.map((u, i) => (
                  <div key={i} data-stagger className={`relative overflow-hidden border-b border-[rgba(214,173,85,.14)] px-4 py-4 last:border-0 sm:px-6 ${i === 0 ? "bg-[#191919]" : ""}`}>
                    <div className="absolute inset-y-0 left-0 bg-[rgba(214,173,85,.07)] transition-all duration-700" style={{ width: `${Math.round(((u.points || 0) / maxPts) * 100)}%` }} aria-hidden="true" />
                    <div className="relative flex items-center gap-4">
                      <span className={`font-display flex h-11 w-11 shrink-0 items-center justify-center text-base font-extrabold ${i === 0 ? "bg-[#D6AD55] text-[#050505]" : "border border-[rgba(214,173,85,.4)] text-[#F4D184]"}`}>{i + 1}</span>
                      <span className="min-w-0 flex-1 font-semibold"><span className="block truncate">{u.name}</span><span className="block truncate text-xs font-normal text-[#696969]">{u.area}</span></span>
                      <span className="badge badge-gold shrink-0"><FontAwesomeIcon icon={faAward} className="mr-1" />{u.points} pts</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : <EmptyState icon={faAward} title="Leaderboard is empty" text="Verified points will rank contributors here. Report waste or join a campaign to start." action={<Link href="/campaigns" className="btn-gold mt-5">Join a Campaign</Link>} />}
          </Reveal>
        </div>
      </div>
    </section>
  </>);
}

export function VolunteerPage() {
  const toast = useToast();
  const [form, setForm] = useState({ skills: "", interests: "", availability: "Weekends", area: AREAS[0] });
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault(); setBusy(true);
    try {
      await api("/api/volunteers", { method: "POST", body: JSON.stringify({ skills: form.skills.split(",").map((s) => s.trim()).filter(Boolean), interests: form.interests.split(",").map((s) => s.trim()).filter(Boolean), availability: form.availability, area: form.area }) });
      toast("Volunteer profile saved. Now join a campaign!");
    } catch (err) { toast(err.message.includes("sign in") ? "Please sign in first to create your volunteer profile." : err.message, "error"); }
    finally { setBusy(false); }
  };
  return (<>
    <PageHero eyebrow="Volunteer" title="Give Karachi a few hours" text="Register your skills and interests, join cleanup and plantation campaigns, and build a verified contribution history." />
    <section className="relative overflow-hidden">
      <Orbit className="pointer-events-none absolute -right-24 -top-10 hidden w-[340px] opacity-40 lg:block" />
      <div className="relative mx-auto grid max-w-7xl items-start gap-10 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:py-20">
        <Reveal className="min-w-0 lg:col-span-5">
          <form onSubmit={submit} className="border border-[rgba(214,173,85,.2)] bg-[#0A0A0A] p-5 sm:p-8">
            <Eyebrow>Volunteer Profile</Eyebrow>
            <h2 className="font-display mt-3 text-2xl font-extrabold">Tell us how you can help</h2>
            <div className="mt-7 space-y-5">
              <div><label className="label">Skills (comma separated)</label><input className="input" placeholder="e.g. Photography, First aid, Driving" value={form.skills} onChange={(e) => setForm({ ...form, skills: e.target.value })} /></div>
              <div><label className="label">Interests (comma separated)</label><input className="input" placeholder="e.g. Beach cleanup, Tree plantation" value={form.interests} onChange={(e) => setForm({ ...form, interests: e.target.value })} /></div>
              <div>
                <span className="label">Availability</span>
                <div className="grid grid-cols-2 gap-2" role="group" aria-label="Availability">
                  {["Weekends", "Weekdays", "Evenings", "Flexible"].map((a) => (
                    <button key={a} type="button" aria-pressed={form.availability === a} onClick={() => setForm({ ...form, availability: a })}
                      className={`min-h-[44px] border px-3 py-2.5 text-xs font-bold uppercase tracking-wide transition ${form.availability === a ? "border-[#D6AD55] bg-[#D6AD55] text-[#050505]" : "border-[rgba(214,173,85,.25)] bg-[#050505] text-[#A1A1A1] hover:text-[#F4D184]"}`}>{a}</button>
                  ))}
                </div>
              </div>
              <div><label className="label">Home area</label><select className="input" value={form.area} onChange={(e) => setForm({ ...form, area: e.target.value })}>{AREAS.map((a) => <option key={a}>{a}</option>)}</select></div>
              <button disabled={busy} className="btn-gold min-h-[52px] w-full justify-center">{busy ? <><FontAwesomeIcon icon={faSpinner} spin /> Saving…</> : "Save Volunteer Profile"}</button>
              <p className="text-center text-xs leading-relaxed text-[#696969]">Signed-in citizens manage campaigns, attendance and rewards in their dashboard.</p>
            </div>
          </form>
        </Reveal>
        <Reveal className="min-w-0 lg:col-span-7" delay={0.08}>
          <Eyebrow>Upcoming Opportunities</Eyebrow>
          <h2 className="font-display mb-7 mt-3 text-3xl font-extrabold tracking-tight">Where Karachi <span className="text-[#F4D184]">needs you next</span></h2>
          <CampaignCards limit={3} />
        </Reveal>
      </div>
    </section>
  </>);
}

export function AwarenessPage() {
  const { data, loading } = useFetch("/api/content");
  const items = (data?.items || []).filter((i) => ["article", "awareness"].includes(i.type));
  const [lead, ...rest] = items;
  return (<>
    <PageHero eyebrow="Environmental Awareness" title="Learn. Share. Act." text="Practical environmental education for Karachi — segregation, drains, plastic, heat and greening." />
    <section className="relative overflow-hidden">
      <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:py-20">
        {loading ? <SkeletonCards /> : items.length ? (
          <Reveal>
            <article data-stagger className="group relative overflow-hidden border border-[rgba(214,173,85,.25)] bg-[#0A0A0A] p-7 sm:p-12" style={gridBg}>
              <span className="font-display pointer-events-none absolute -right-2 -top-6 text-[120px] font-extrabold leading-none text-[rgba(214,173,85,.07)]">01</span>
              <span className="badge badge-gold relative capitalize">{lead.type}</span>
              <h3 className="font-display relative mt-6 max-w-3xl break-words text-3xl font-extrabold leading-tight transition group-hover:text-[#F4D184] sm:text-5xl">{lead.title}</h3>
              <p className="relative mt-5 max-w-2xl leading-relaxed text-[#A1A1A1]">{lead.body}</p>
            </article>
            {!!rest.length && (
              <div className="mt-5 grid gap-px border border-[rgba(214,173,85,.14)] bg-[rgba(214,173,85,.14)] md:grid-cols-2">
                {rest.map((a, i) => (
                  <article key={a._id} data-stagger className="group min-w-0 bg-[#0A0A0A] p-7 transition hover:bg-[#111111]">
                    <div className="flex items-center justify-between gap-3">
                      <span className="badge badge-gold capitalize">{a.type}</span>
                      <span className="font-display text-sm font-extrabold text-[#696969]">{String(i + 2).padStart(2, "0")}</span>
                    </div>
                    <h3 className="font-display mt-5 break-words text-2xl font-bold leading-snug transition group-hover:text-[#F4D184]">{a.title}</h3>
                    <p className="mt-3 leading-relaxed text-[#A1A1A1]">{a.body}</p>
                  </article>
                ))}
              </div>
            )}
          </Reveal>
        ) : <EmptyState icon={faLeaf} title="No articles published yet" text="Administrators publish awareness content from the CMS." />}
        <Reveal className="mt-12">
          <Eyebrow>Go Deeper</Eyebrow>
          <div className="mt-6"><FeatureGrid items={[
            [faRecycle, "Segregation Guide", "Sort waste correctly at home in five minutes a day.", "/segregation-guide"],
            [faWind, "Air Quality", "Understand AQI and protect your family on polluted days.", "/air-quality"],
            [faTemperatureHalf, "Heat Safety", "Stay safe during Karachi heatwaves and cool your street.", "/heat-monitoring"],
          ]} /></div>
        </Reveal>
      </div>
    </section>
  </>);
}

export function ContactPage() {
  const toast = useToast();
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault(); setBusy(true);
    try { const d = await api("/api/contact", { method: "POST", body: JSON.stringify(form) }); toast(d.message); setForm({ name: "", email: "", subject: "", message: "" }); }
    catch (err) { toast(err.message, "error"); } finally { setBusy(false); }
  };
  const channels = [
    [faLocationDot, "Location", "Karachi, Sindh, Pakistan", null],
    [faEnvelope, "Email", "muhammadibsam63@gmail.com", "mailto:muhammadibsam63@gmail.com"],
    [faPhone, "WhatsApp", "+92 322 8742404", "https://wa.me/923228742404"],
    [faHashtag, "Instagram", "@muhammad_ibsam_09", "https://instagram.com/muhammad_ibsam_09"],
  ];
  return (<>
    <PageHero eyebrow="Contact" title="Talk to CleanKarachi" text="Questions, partnership requests, recycling center verification, or feedback — send us a message and it lands in the admin inbox." />
    <section className="relative overflow-hidden" style={gridBg}>
      <div className="relative mx-auto grid max-w-7xl items-start gap-10 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:py-20">
        <Reveal className="min-w-0 lg:col-span-5">
          <Eyebrow>Contact Details</Eyebrow>
          <h2 className="font-display mt-4 text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">Reach us<br /><span className="text-[#F4D184]">directly.</span></h2>
          <div className="mt-8 border-t border-[rgba(214,173,85,.14)]">
            {channels.map(([icon, label, value, href]) => {
              const inner = (<>
                <span className="flex h-11 w-11 shrink-0 items-center justify-center border border-[rgba(214,173,85,.4)] text-[#D6AD55] transition group-hover:bg-[#D6AD55] group-hover:text-[#050505]"><FontAwesomeIcon icon={icon} /></span>
                <span className="min-w-0">
                  <span className="block text-[10px] font-bold uppercase tracking-[0.3em] text-[#696969]">{label}</span>
                  <span className="mt-0.5 block break-all font-semibold text-[#F8F8F8] transition group-hover:text-[#F4D184]">{value}</span>
                </span>
              </>);
              const cls = "group flex items-center gap-4 border-b border-[rgba(214,173,85,.14)] bg-[#050505]/60 py-4 transition hover:bg-[#111111] sm:px-3";
              return href
                ? <a key={label} href={href} {...(href.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})} className={cls}>{inner}</a>
                : <div key={label} className={cls}>{inner}</div>;
            })}
          </div>
          <p className="mt-6 border-l-2 border-[#D6AD55] bg-[#111111] px-4 py-3.5 text-sm leading-relaxed text-[#A1A1A1]">For garbage in your area, the fastest route is a <Link href="/report-waste" className="font-bold text-[#F4D184] hover:underline">waste report</Link> — it goes straight to the authority queue.</p>
        </Reveal>
        <Reveal className="min-w-0 lg:col-span-7" delay={0.08}>
          <form onSubmit={submit} className="border border-[rgba(214,173,85,.2)] bg-[#0A0A0A] p-5 sm:p-8">
            <Eyebrow>Send a Message</Eyebrow>
            <div className="mt-7 space-y-5">
              <div className="grid gap-5 sm:grid-cols-2">
                <div><label className="label">Your name *</label><input required className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
                <div><label className="label">Email *</label><input required type="email" className="input" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
              </div>
              <div><label className="label">Subject *</label><input required className="input" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} /></div>
              <div><label className="label">Message *</label><textarea required rows={5} className="input" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} /></div>
              <button disabled={busy} className="btn-gold min-h-[52px] w-full justify-center">{busy ? <><FontAwesomeIcon icon={faSpinner} spin /> Sending…</> : <><FontAwesomeIcon icon={faPaperPlane} /> Send Message</>}</button>
            </div>
          </form>
        </Reveal>
      </div>
    </section>
  </>);
}

export function FaqPage() {
  return (<>
    <PageHero eyebrow="FAQ" title="Frequently asked questions" text="Reporting, verification, rewards, data sources and organizations — answered plainly." />
    <section className="relative overflow-hidden" style={gridBg}>
      <div className="relative mx-auto grid max-w-7xl items-start gap-10 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:py-20">
        <Reveal className="lg:col-span-4">
          <Eyebrow>Answers</Eyebrow>
          <h2 className="font-display mt-4 text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl">Asked.<br /><span className="text-[#F4D184]">Answered.</span></h2>
          <p className="mt-5 max-w-sm leading-relaxed text-[#A1A1A1]">Still stuck? The contact page reaches the admin inbox directly.</p>
          <Link href="/contact" className="btn-ghost mt-7">Contact CleanKarachi <FontAwesomeIcon icon={faArrowRight} /></Link>
        </Reveal>
        <Reveal className="min-w-0 lg:col-span-8" delay={0.08}><FaqAccordion /></Reveal>
      </div>
    </section>
  </>);
}
