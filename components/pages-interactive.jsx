"use client";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useEffect, useMemo, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faTrash, faCamera, faLocationCrosshairs, faLeaf, faTriangleExclamation, faCircleCheck, faMagnifyingGlass, faList, faMap, faRecycle, faTree, faUsers, faCalendarDays, faLocationDot, faWind, faTemperatureHalf, faAward, faPaperPlane, faSpinner, faTruckFast, faClipboardList, faSeedling } from "@fortawesome/free-solid-svg-icons";
import { api, useFetch, useToast, EmptyState, SkeletonCards, StatusBadge, Badge, ActionButton, uploadImage, fmtDate } from "./ui";
import { PageHero, Section, CampaignCards, FaqAccordion, EnvSummary, FeatureGrid } from "./public";
import { REPORT_CATEGORIES, REPORT_STATUSES, AREAS, MATERIAL_CATEGORIES, CAMPAIGN_TYPES } from "@/lib/constants";
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";

const MapView = dynamic(() => import("./map").then((m) => m.MapView), { ssr: false, loading: () => <div className="skeleton h-[440px]" /> });
const chartStyle = { background: "#242424", border: "1px solid #383838", borderRadius: 12, color: "#F5F5F5" };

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
    <Section>
      <div className="card mx-auto max-w-2xl p-8 text-center">
        <FontAwesomeIcon icon={faCircleCheck} className="text-5xl text-gold" />
        <h1 className="font-display mt-4 text-3xl font-extrabold">Report submitted</h1>
        <p className="mt-2 text-sub">Your unique report ID is <span className="font-bold text-goldbright">{result.report.reportId}</span>. A Municipal Authority will review it, assign a collection team, and verify evidence before resolution.</p>
        {result.duplicateWarning && <p className="mt-4 rounded-xl border border-warn/50 bg-warn/10 px-4 py-3 text-sm text-warn"><FontAwesomeIcon icon={faTriangleExclamation} className="mr-2" />{result.duplicateWarning}</p>}
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link href="/citizen?tab=reports" className="btn-gold">Track My Report</Link>
          <Link href="/live-map" className="btn-ghost">View Live Map</Link>
          <button className="btn-ghost" onClick={() => { setResult(null); setForm({ title: "", description: "", category: REPORT_CATEGORIES[0], severity: "Medium", area: AREAS[0], landmark: "", address: "" }); setImages([]); setPin(null); }}>Report Another</button>
        </div>
      </div>
    </Section>
  );

  return (<>
    <PageHero eyebrow="Report Waste" title="Tell Karachi where it hurts" text="Add a title, category, photos and a map pin. You will receive a unique report ID and can track every status change." />
    <Section>
      <form onSubmit={submit} className="grid gap-8 lg:grid-cols-2">
        <div className="card space-y-5 p-6 sm:p-8">
          <div><label className="label" htmlFor="title">Report title *</label><input id="title" required minLength={4} className="input" placeholder="e.g. Garbage pile near main road" value={form.title} onChange={(e) => set("title", e.target.value)} /></div>
          <div><label className="label" htmlFor="desc">Description *</label><textarea id="desc" required minLength={10} rows={4} className="input" placeholder="Describe the waste, how long it has been there, and any health or traffic risk…" value={form.description} onChange={(e) => set("description", e.target.value)} /></div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div><label className="label">Category *</label>
              <select className="input" value={form.category} onChange={(e) => set("category", e.target.value)}>{REPORT_CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select>
              <button type="button" onClick={suggest} className="mt-2 text-sm font-semibold text-gold hover:text-goldbright"><FontAwesomeIcon icon={faLeaf} className="mr-1.5" />Ask EcoAI to suggest category</button>
              {suggestion && <button type="button" onClick={() => { set("category", suggestion); toast("Category updated from EcoAI suggestion."); }} className="ml-3 mt-2 text-sm text-sub underline hover:text-goldbright">Use “{suggestion}”</button>}
            </div>
            <div><label className="label">Severity *</label>
              <select className="input" value={form.severity} onChange={(e) => set("severity", e.target.value)}>{["Low", "Medium", "High", "Critical"].map((s) => <option key={s}>{s}</option>)}</select></div>
            <div><label className="label">Area *</label>
              <select className="input" value={form.area} onChange={(e) => set("area", e.target.value)}>{AREAS.map((a) => <option key={a}>{a}</option>)}</select></div>
            <div><label className="label">Nearby landmark</label><input className="input" placeholder="e.g. Near City School gate" value={form.landmark} onChange={(e) => set("landmark", e.target.value)} /></div>
          </div>
          <div><label className="label">Street address (kept private from public map)</label><input className="input" placeholder="Street / block" value={form.address} onChange={(e) => set("address", e.target.value)} /></div>
          <div>
            <label className="label">Photos (JPG/PNG/WebP, max 2 MB each, up to 5)</label>
            <label className="flex cursor-pointer flex-col items-center rounded-xl border border-dashed border-line bg-ink2 px-4 py-7 text-center transition hover:border-gold">
              <FontAwesomeIcon icon={faCamera} className="text-2xl text-gold" />
              <span className="mt-2 text-sm font-semibold">Tap to add photos</span>
              <span className="text-xs text-mute">Before-photos help authorities verify faster</span>
              <input type="file" accept="image/jpeg,image/png,image/webp" multiple className="hidden" onChange={(e) => onFiles(e.target.files)} />
            </label>
            {images.length > 0 && <div className="mt-3 flex flex-wrap gap-3">{images.map((src, i) => (
              <span key={i} className="relative">{/* eslint-disable-next-line @next/next/no-img-element */}<img src={src} alt={`Report photo ${i + 1}`} className="h-20 w-20 rounded-xl border border-line object-cover" />
                <button type="button" aria-label="Remove photo" onClick={() => setImages(images.filter((_, x) => x !== i))} className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full bg-danger text-xs text-white">×</button></span>
            ))}</div>}
          </div>
          <button disabled={busy} className="btn-gold w-full justify-center text-base">{busy ? <><FontAwesomeIcon icon={faSpinner} spin /> Submitting…</> : <><FontAwesomeIcon icon={faTrash} /> Submit Report</>}</button>
          <p className="text-center text-xs text-mute">You must be signed in. <Link href="/login" className="text-gold hover:underline">Login</Link> or <Link href="/register" className="text-gold hover:underline">create a free account</Link>.</p>
        </div>
        <div>
          <div className="mb-3 flex items-center justify-between gap-3">
            <h2 className="font-display text-lg font-bold">Pin the exact location</h2>
            <button type="button" onClick={locate} className="btn-ghost !px-3.5 !py-2 text-sm"><FontAwesomeIcon icon={faLocationCrosshairs} /> Use my location</button>
          </div>
          <MapView markers={[]} height={440} picked={pin} onPick={(lat, lng) => setPin({ lat, lng })} />
          <p className="mt-3 text-sm text-sub">{pin ? <>Selected: <span className="font-semibold text-goldbright">{pin.lat}, {pin.lng}</span> — tap the map to adjust.</> : "Tap anywhere on the map to place your pin."}</p>
          <div className="card mt-5 p-5 text-sm leading-relaxed text-sub">
            <p className="font-semibold text-paper">What happens next?</p>
            <p className="mt-1.5">Authority review → approval → team assignment → collection with evidence → authority verification → resolved. You are notified at every step.</p>
          </div>
        </div>
      </form>
    </Section>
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

  return (<>
    <PageHero eyebrow="Live Garbage Map" title="Karachi's environmental map" text="Real database records only: waste reports, campaigns, verified recycling centers and green initiatives. Private addresses are never shown." />
    <Section>
      <div className="card mb-6 grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="relative lg:col-span-2"><FontAwesomeIcon icon={faMagnifyingGlass} className="absolute left-3.5 top-3.5 text-mute" />
          <input className="input !pl-10" placeholder="Search reports, areas, IDs…" value={filters.q} onChange={(e) => setFilters({ ...filters, q: e.target.value })} aria-label="Search map" /></div>
        <select className="input" value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })} aria-label="Status filter"><option value="">All statuses</option>{REPORT_STATUSES.map((s) => <option key={s}>{s}</option>)}</select>
        <select className="input" value={filters.category} onChange={(e) => setFilters({ ...filters, category: e.target.value })} aria-label="Category filter"><option value="">All categories</option>{REPORT_CATEGORIES.map((s) => <option key={s}>{s}</option>)}</select>
        <div className="flex gap-2">
          <button onClick={() => setView("map")} className={view === "map" ? "btn-gold flex-1 justify-center !px-3" : "btn-ghost flex-1 justify-center !px-3"}><FontAwesomeIcon icon={faMap} /> Map</button>
          <button onClick={() => setView("list")} className={view === "list" ? "btn-gold flex-1 justify-center !px-3" : "btn-ghost flex-1 justify-center !px-3"}><FontAwesomeIcon icon={faList} /> List</button>
          <button onClick={locate} aria-label="My location" className="btn-ghost !px-3.5"><FontAwesomeIcon icon={faLocationCrosshairs} /></button>
        </div>
      </div>
      <div className="mb-5 flex flex-wrap gap-2">
        {Object.keys(layers).map((k) => (
          <button key={k} onClick={() => setLayers({ ...layers, [k]: !layers[k] })} className={`badge !px-3.5 !py-2 !text-xs capitalize ${layers[k] ? "badge-gold" : ""}`}>{k} {layers[k] ? "on" : "off"}</button>
        ))}
        <span className="ml-auto text-sm text-mute">{filtered.length} reports match filters</span>
      </div>
      {reports.loading ? <div className="skeleton h-[520px]" /> : view === "map" ? <MapView markers={markers} height={540} /> : (
        filtered.length ? <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{filtered.map((r) => (
          <article key={r._id} className="card card-hover p-5">
            <div className="flex items-center justify-between"><span className="badge badge-gold">{r.reportId}</span><StatusBadge status={r.status} /></div>
            <h3 className="font-display mt-3 font-bold">{r.title}</h3>
            <p className="mt-1.5 line-clamp-2 text-sm text-sub">{r.description}</p>
            <p className="mt-3 text-sm text-sub"><FontAwesomeIcon icon={faLocationDot} className="mr-2 text-gold" />{r.area} · {r.category}</p>
            <p className="mt-1 text-xs text-mute">Reported {fmtDate(r.createdAt)} · Severity {r.severity}</p>
          </article>))}</div>
        : <EmptyState icon={faMap} title="No reports match these filters" text="Try clearing the search or choosing another status or category." />
      )}
    </Section>
  </>);
}

export function GuidesPage({ segregation }) {
  const { data, loading } = useFetch("/api/guides");
  const [material, setMaterial] = useState("");
  const items = (data?.items || []).filter((g) => !material || g.material === material);
  return (<>
    <PageHero eyebrow={segregation ? "Waste Segregation Guide" : "Recycling Guide"} title={segregation ? "Segregate right, every day" : "Recycle every material correctly"}
      text={segregation ? "Separate organic, recyclable and residual waste at home so collection is faster and recycling actually happens." : "Material-by-material instructions from CleanKarachi's published recycling guides."} />
    <Section>
      {segregation && (
        <div className="mb-10 grid gap-5 md:grid-cols-3">
          {[["Organic Bin", "Food scraps, fruit peels, garden waste. Compost where possible."],
            ["Recyclable Bin", "Clean plastic, paper, cardboard, glass and metal — rinsed and dry."],
            ["Residual Bin", "Only what cannot be reused or recycled. Bag securely for collection points."]].map(([t, x]) => (
            <div key={t} data-stagger className="card card-hover p-6"><h3 className="font-display text-lg font-bold text-goldbright">{t}</h3><p className="mt-2 text-sm leading-relaxed text-sub">{x}</p></div>
          ))}
        </div>
      )}
      <div className="mb-6 flex flex-wrap gap-2">
        <button onClick={() => setMaterial("")} className={`badge !px-3.5 !py-2 !text-xs ${!material ? "badge-gold" : ""}`}>All materials</button>
        {MATERIAL_CATEGORIES.map((m) => <button key={m} onClick={() => setMaterial(m)} className={`badge !px-3.5 !py-2 !text-xs ${material === m ? "badge-gold" : ""}`}>{m}</button>)}
      </div>
      {loading ? <SkeletonCards /> : items.length ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((g) => (
            <article key={g._id} data-stagger className="card card-hover p-6">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-gold/40 bg-gold/10 text-lg text-gold"><FontAwesomeIcon icon={faRecycle} /></div>
              <h3 className="font-display mt-4 text-lg font-bold">{g.title}</h3>
              <p className="mt-1 text-sm text-sub">{g.summary}</p>
              <ul className="mt-4 space-y-2 text-sm text-sub">{(g.instructions || []).map((s, i) => <li key={i} className="flex gap-2.5"><FontAwesomeIcon icon={faCircleCheck} className="mt-1 shrink-0 text-gold" />{s}</li>)}</ul>
              {!!g.dontList?.length && <p className="mt-4 rounded-xl border border-danger/40 bg-danger/10 px-3.5 py-2.5 text-xs text-sub"><FontAwesomeIcon icon={faTriangleExclamation} className="mr-2 text-danger" />{g.dontList.join(" · ")}</p>}
            </article>
          ))}
        </div>
      ) : <EmptyState icon={faRecycle} title="No guides for this material yet" text="Administrators publish recycling guides from the CMS." />}
    </Section>
  </>);
}

export function CentersPage() {
  const [q, setQ] = useState(""); const [material, setMaterial] = useState("");
  const { data, loading } = useFetch(`/api/centers?q=${encodeURIComponent(q)}&material=${encodeURIComponent(material)}`, [q, material]);
  return (<>
    <PageHero eyebrow="Recycling Centers" title="Verified recycling centers" text="Only centers verified by administrators appear here. We never invent businesses or claim unverified centers are operational." />
    <Section>
      <div className="card mb-6 grid gap-3 p-4 sm:grid-cols-3">
        <input className="input sm:col-span-2" placeholder="Search by name, area or address…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search centers" />
        <select className="input" value={material} onChange={(e) => setMaterial(e.target.value)} aria-label="Material filter"><option value="">All materials</option>{MATERIAL_CATEGORIES.map((m) => <option key={m}>{m}</option>)}</select>
      </div>
      {loading ? <SkeletonCards /> : data?.items?.length ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {data.items.map((c) => (
            <article key={c._id} className="card card-hover p-6">
              <div className="flex items-center justify-between"><h3 className="font-display text-lg font-bold">{c.name}</h3><Badge tone="#D6AD55">Verified</Badge></div>
              <p className="mt-2 text-sm text-sub"><FontAwesomeIcon icon={faLocationDot} className="mr-2 text-gold" />{c.address || c.area}</p>
              {c.phone && <p className="mt-1.5 text-sm text-sub">{c.phone}</p>}
              {c.hours && <p className="mt-1.5 text-sm text-sub">Hours: {c.hours}</p>}
              <div className="mt-4 flex flex-wrap gap-1.5">{(c.materials || []).map((m) => <span key={m} className="badge">{m}</span>)}</div>
            </article>
          ))}
        </div>
      ) : <EmptyState icon={faRecycle} title="No verified recycling centers listed yet" text="Centers appear here only after an administrator adds and verifies them. If you run a recycling center, contact us to get verified." action={<Link href="/contact" className="btn-gold mt-5">Contact CleanKarachi</Link>} />}
    </Section>
  </>);
}

export function CampaignsPage() {
  const [type, setType] = useState("");
  const { data, loading } = useFetch(`/api/campaigns?limit=50${type ? `&type=${encodeURIComponent(type)}` : ""}`, [type]);
  return (<>
    <PageHero eyebrow="Cleanup Campaigns" title="Show up for Karachi" text="Neighborhood and beach cleanups, tree plantation, recycling drives and awareness walks — approved by authorities, powered by volunteers." />
    <Section>
      <div className="mb-6 flex flex-wrap gap-2">
        <button onClick={() => setType("")} className={`badge !px-3.5 !py-2 !text-xs ${!type ? "badge-gold" : ""}`}>All types</button>
        {CAMPAIGN_TYPES.map((t) => <button key={t} onClick={() => setType(t)} className={`badge !px-3.5 !py-2 !text-xs ${type === t ? "badge-gold" : ""}`}>{t}</button>)}
      </div>
      {loading ? <SkeletonCards /> : data?.items?.length ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {data.items.map((c) => (
            <article key={c._id} className="card card-hover flex flex-col p-6">
              <div className="flex items-center justify-between"><span className="badge badge-gold">{c.type}</span><StatusBadge status={c.status} /></div>
              <h3 className="font-display mt-4 text-lg font-bold">{c.title}</h3>
              <p className="mt-2 line-clamp-3 flex-1 text-sm text-sub">{c.description}</p>
              <p className="mt-4 text-sm text-sub"><FontAwesomeIcon icon={faCalendarDays} className="mr-2 text-gold" />{fmtDate(c.date)}</p>
              <p className="mt-1.5 text-sm text-sub"><FontAwesomeIcon icon={faLocationDot} className="mr-2 text-gold" />{c.location}</p>
              <p className="mt-1.5 text-sm text-sub"><FontAwesomeIcon icon={faUsers} className="mr-2 text-gold" />{c.participants} registered</p>
              <Link href={`/campaigns/${c._id}`} className="btn-gold mt-5 justify-center text-sm">View &amp; Join</Link>
            </article>
          ))}
        </div>
      ) : <EmptyState icon={faUsers} title="No campaigns in this category yet" text="Verified organizations and authorities can create campaigns from their dashboards." />}
    </Section>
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
  return (<>
    <PageHero eyebrow={c.type} title={c.title} text={c.description}>
      <div className="mt-6 flex flex-wrap gap-3">
        <ActionButton onClick={() => act("register")}>Register as Volunteer</ActionButton>
        <ActionButton className="btn-ghost" onClick={() => act("cancel-registration")}>Cancel Registration</ActionButton>
      </div>
    </PageHero>
    <Section>
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="card p-6 lg:col-span-1">
          <h3 className="font-display font-bold">Event details</h3>
          <div className="mt-4 space-y-3 text-sm text-sub">
            <p><FontAwesomeIcon icon={faCalendarDays} className="mr-2 text-gold" />{fmtDate(c.date)}</p>
            <p><FontAwesomeIcon icon={faLocationDot} className="mr-2 text-gold" />{c.location}</p>
            <p><FontAwesomeIcon icon={faUsers} className="mr-2 text-gold" />{c.participants} registered{c.capacity ? ` of ${c.capacity}` : ""}</p>
            <p>Status: <StatusBadge status={c.status} /></p>
            {c.organization && <p>Organizer: {c.organization.name} {c.organization.verificationStatus === "Verified" && <Badge tone="#D6AD55">Verified</Badge>}</p>}
            {c.targetTrees ? <p><FontAwesomeIcon icon={faTree} className="mr-2 text-gold" />Target: {c.targetTrees} trees · Verified: {c.verifiedTrees || 0}</p> : null}
          </div>
        </div>
        <div className="space-y-6 lg:col-span-2">
          {c.lat && <MapView markers={[{ id: c._id, lat: c.lat, lng: c.lng, title: c.title, sub: c.location, kind: "campaign" }]} height={320} />}
          <div className="card p-6">
            <h3 className="font-display font-bold">Progress updates</h3>
            {c.progressUpdates?.length ? <ul className="mt-4 space-y-3 text-sm text-sub">{c.progressUpdates.map((u, i) => <li key={i} className="border-l-2 border-gold pl-4"><span className="text-mute">{fmtDate(u.at)} — </span>{u.text}</li>)}</ul>
              : <p className="mt-3 text-sm text-mute">No progress updates yet. Organizers post updates here.</p>}
          </div>
          {!!c.gallery?.length && <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">{c.gallery.map((src, i) => /* eslint-disable-next-line @next/next/no-img-element */ <img key={i} src={src} alt="Campaign photo" className="h-36 w-full rounded-xl border border-line object-cover" />)}</div>}
        </div>
      </div>
    </Section>
  </>);
}

export function EnvPage({ mode }) {
  const { data } = useFetch("/api/environment");
  const hourly = mode === "aqi" ? (data?.hourlyAqi || []) : (data?.hourlyTemp || []);
  return (<>
    <PageHero eyebrow={mode === "aqi" ? "Air Quality" : "Heat Monitoring"}
      title={mode === "aqi" ? "Karachi air quality, live" : "Karachi heat, monitored live"}
      text={mode === "aqi" ? "PM2.5, PM10 and AQI from the Open-Meteo air-quality service, with source and update time. If the provider is unavailable, we say so — values are never invented."
        : "Temperature, humidity and wind from the Open-Meteo weather service, plus heat-safety guidance for Karachi summers."} />
    <Section><EnvSummary mode={mode} />
      {!!hourly.length && (
        <div className="card mt-8 p-6">
          <h3 className="font-display mb-4 font-bold">{mode === "aqi" ? "Hourly PM2.5 / US AQI (provider forecast)" : "Hourly temperature °C (provider forecast)"}</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={hourly}>
                <CartesianGrid stroke="#383838" /><XAxis dataKey="time" stroke="#737373" fontSize={11} /><YAxis stroke="#737373" fontSize={11} />
                <Tooltip contentStyle={chartStyle} />
                {mode === "aqi" ? <><Line type="monotone" dataKey="pm25" stroke="#D6AD55" strokeWidth={2.5} dot={false} name="PM2.5" /><Line type="monotone" dataKey="usAqi" stroke="#A3A3A3" strokeWidth={2} dot={false} name="US AQI" /></>
                  : <Line type="monotone" dataKey="temperature" stroke="#D6AD55" strokeWidth={2.5} dot={false} name="°C" />}
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
      <div className="mt-10">
        <FeatureGrid items={mode === "aqi" ? [
          [faWind, "What AQI means", "0–50 Good, 51–100 Moderate, 101–150 unhealthy for sensitive groups, 151+ unhealthy. Sensitive groups should limit long outdoor exertion on high-AQI days.", ""],
          [faLeaf, "Reduce pollution", "Segregate waste, never burn garbage, use public transport where possible, and support tree plantation.", "/tree-plantation"],
          [faTriangleExclamation, "Burning garbage", "Open burning is a major local pollution source. Report illegal dumping and burning through CleanKarachi.", "/report-waste"],
        ] : [
          [faTemperatureHalf, "Stay safe in heat", "Drink water regularly, avoid midday sun, wear light clothing, and check on elderly neighbours and outdoor workers.", ""],
          [faTree, "Shade cools streets", "Trees and green spaces lower street temperatures. Join a plantation campaign near you.", "/tree-plantation"],
          [faSeedling, "Urban cooling", "Explore verified cooling initiatives and community greening projects.", "/urban-cooling"],
        ]} />
      </div>
    </Section>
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
    <Section>
      {loading ? <SkeletonCards /> : items.length ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((i) => (
            <article key={i._id} className="card card-hover p-6">
              <div className="flex items-center justify-between"><span className="badge badge-gold">{i.kind}</span><StatusBadge status={i.status} /></div>
              <h3 className="font-display mt-4 text-lg font-bold">{i.name}</h3>
              <p className="mt-2 line-clamp-3 text-sm text-sub">{i.description}</p>
              <p className="mt-3 text-sm text-sub"><FontAwesomeIcon icon={faLocationDot} className="mr-2 text-gold" />{i.location}</p>
              {i.targetTrees ? <p className="mt-1.5 text-sm text-sub"><FontAwesomeIcon icon={faTree} className="mr-2 text-gold" />Verified trees: {i.verifiedTrees || 0} / {i.targetTrees} target</p> : null}
              <div className="mt-4 h-2 overflow-hidden rounded-full bg-ink2"><div className="h-full bg-gold" style={{ width: `${i.progress || 0}%` }} /></div>
              <p className="mt-1.5 text-xs text-mute">{i.progress || 0}% progress {i.verified ? "· Verified initiative" : "· Awaiting verification"}</p>
            </article>
          ))}
        </div>
      ) : <EmptyState icon={faTree} title="No initiatives yet" text="Verified organizations can propose plantation and cooling initiatives from their dashboard." action={<Link href="/campaigns" className="btn-gold mt-5">See Campaigns</Link>} />}
      <div className="mt-10"><CampaignCards limit={3} /></div>
    </Section>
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
    <Section eyebrow="Material Categories" title="Ten managed waste streams">
      {loading ? <SkeletonCards /> : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {(data?.items || []).map((c) => (
            <div key={c._id} data-stagger className="card card-hover p-5">
              <FontAwesomeIcon icon={faRecycle} className="text-xl text-gold" />
              <h3 className="font-display mt-3 font-bold">{c.name}</h3>
              <p className="mt-1 text-xs leading-relaxed text-sub">{c.description}</p>
              <span className="badge mt-3">{c.recyclable ? "Recyclable" : "Special handling"}</span>
            </div>
          ))}
        </div>
      )}
    </Section>
    <Section eyebrow="Collection Request" title="Request a scheduled collection">
      <form onSubmit={submit} className="card grid gap-4 p-6 sm:grid-cols-2 sm:p-8">
        <div><label className="label">Material</label><select className="input" value={form.material} onChange={(e) => setForm({ ...form, material: e.target.value })}>{MATERIAL_CATEGORIES.map((m) => <option key={m}>{m}</option>)}</select></div>
        <div><label className="label">Estimated quantity (kg)</label><input type="number" min="0" className="input" value={form.quantityKg} onChange={(e) => setForm({ ...form, quantityKg: e.target.value })} placeholder="e.g. 25" /></div>
        <div><label className="label">Area</label><select className="input" value={form.area} onChange={(e) => setForm({ ...form, area: e.target.value })}>{AREAS.map((a) => <option key={a}>{a}</option>)}</select></div>
        <div><label className="label">Preferred date</label><input type="date" className="input" value={form.preferredDate} onChange={(e) => setForm({ ...form, preferredDate: e.target.value })} /></div>
        <div className="sm:col-span-2"><label className="label">Pickup address (private)</label><input className="input" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} placeholder="Street / block" /></div>
        <div className="sm:col-span-2"><label className="label">Notes</label><textarea rows={3} className="input" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Anything the collection team should know…" /></div>
        <button disabled={busy} className="btn-gold justify-center sm:col-span-2">{busy ? <><FontAwesomeIcon icon={faSpinner} spin /> Submitting…</> : <><FontAwesomeIcon icon={faTruckFast} /> Submit Collection Request</>}</button>
      </form>
      <div className="mt-10"><FeatureGrid items={[
        [faClipboardList, "Task Assignment", "Authorities assign collection tasks with priority, location and instructions.", "/how-it-works"],
        [faTruckFast, "Workforce Tracking", "Teams submit evidence; performance analytics show verified completions.", "/impact"],
        [faRecycle, "Disposal Records", "Measured kilograms and disposal information are recorded per task.", "/recycling-guide"],
      ]} /></div>
    </Section>
  </>);
}

export function CommunityPage() {
  const announcements = useFetch("/api/content?type=announcement");
  const leaderboard = useFetch("/api/leaderboard");
  return (<>
    <PageHero eyebrow="Community" title="Karachi, cleaning together" text="Announcements, verified contributions, badges and the community leaderboard — points are earned only through verified actions." />
    <Section eyebrow="Announcements" title="Latest from CleanKarachi">
      {announcements.loading ? <SkeletonCards n={2} /> : announcements.data?.items?.length ? (
        <div className="grid gap-5 md:grid-cols-2">{announcements.data.items.map((a) => (
          <article key={a._id} className="card card-hover p-6"><h3 className="font-display text-lg font-bold text-goldbright">{a.title}</h3><p className="mt-2 text-sm leading-relaxed text-sub">{a.body}</p><p className="mt-3 text-xs text-mute">{fmtDate(a.createdAt)}</p></article>
        ))}</div>
      ) : <EmptyState icon={faUsers} title="No announcements yet" text="Platform announcements from administrators will appear here." />}
    </Section>
    <Section eyebrow="Leaderboard" title="Top verified contributors">
      {leaderboard.loading ? <SkeletonCards n={2} /> : leaderboard.data?.items?.length ? (
        <div className="mx-auto max-w-2xl overflow-hidden rounded-2xl border border-line">
          {leaderboard.data.items.map((u, i) => (
            <div key={i} className="flex items-center gap-4 border-b border-line bg-card px-5 py-3.5 last:border-0">
              <span className={`font-display flex h-9 w-9 items-center justify-center rounded-full font-extrabold ${i === 0 ? "bg-gold text-ink" : "border border-line text-gold"}`}>{i + 1}</span>
              <span className="flex-1 font-semibold">{u.name}<span className="block text-xs font-normal text-mute">{u.area}</span></span>
              <span className="badge badge-gold"><FontAwesomeIcon icon={faAward} className="mr-1" />{u.points} pts</span>
            </div>
          ))}
        </div>
      ) : <EmptyState icon={faAward} title="Leaderboard is empty" text="Verified points will rank contributors here. Report waste or join a campaign to start." action={<Link href="/campaigns" className="btn-gold mt-5">Join a Campaign</Link>} />}
      <div className="mt-10 grid gap-5 md:grid-cols-3">
        {[["Eco Starter", "50 verified points"], ["Clean Streets Champion", "150 verified points"], ["Karachi Green Guardian", "400 verified points"]].map(([b, x]) => (
          <div key={b} className="card p-6 text-center"><FontAwesomeIcon icon={faAward} className="text-3xl text-gold" /><h3 className="font-display mt-3 font-bold">{b}</h3><p className="mt-1 text-sm text-sub">{x}</p></div>
        ))}
      </div>
    </Section>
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
    <Section>
      <div className="grid gap-8 lg:grid-cols-2">
        <form onSubmit={submit} className="card space-y-4 p-6 sm:p-8">
          <h2 className="font-display text-xl font-bold">Volunteer profile</h2>
          <div><label className="label">Skills (comma separated)</label><input className="input" placeholder="e.g. Photography, First aid, Driving" value={form.skills} onChange={(e) => setForm({ ...form, skills: e.target.value })} /></div>
          <div><label className="label">Interests (comma separated)</label><input className="input" placeholder="e.g. Beach cleanup, Tree plantation" value={form.interests} onChange={(e) => setForm({ ...form, interests: e.target.value })} /></div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div><label className="label">Availability</label><select className="input" value={form.availability} onChange={(e) => setForm({ ...form, availability: e.target.value })}>{["Weekends", "Weekdays", "Evenings", "Flexible"].map((a) => <option key={a}>{a}</option>)}</select></div>
            <div><label className="label">Home area</label><select className="input" value={form.area} onChange={(e) => setForm({ ...form, area: e.target.value })}>{AREAS.map((a) => <option key={a}>{a}</option>)}</select></div>
          </div>
          <button disabled={busy} className="btn-gold w-full justify-center">{busy ? <><FontAwesomeIcon icon={faSpinner} spin /> Saving…</> : "Save Volunteer Profile"}</button>
          <p className="text-center text-xs text-mute">Signed-in citizens manage campaigns, attendance and rewards in their dashboard.</p>
        </form>
        <div>
          <h2 className="font-display mb-5 text-xl font-bold">Upcoming opportunities</h2>
          <CampaignCards limit={3} />
        </div>
      </div>
    </Section>
  </>);
}

export function AwarenessPage() {
  const { data, loading } = useFetch("/api/content");
  const items = (data?.items || []).filter((i) => ["article", "awareness"].includes(i.type));
  return (<>
    <PageHero eyebrow="Environmental Awareness" title="Learn. Share. Act." text="Practical environmental education for Karachi — segregation, drains, plastic, heat and greening." />
    <Section>
      {loading ? <SkeletonCards /> : items.length ? (
        <div className="grid gap-5 md:grid-cols-2">
          {items.map((a) => (
            <article key={a._id} data-stagger className="card card-hover p-7">
              <span className="badge badge-gold capitalize">{a.type}</span>
              <h3 className="font-display mt-4 text-xl font-bold">{a.title}</h3>
              <p className="mt-2.5 leading-relaxed text-sub">{a.body}</p>
            </article>
          ))}
        </div>
      ) : <EmptyState icon={faLeaf} title="No articles published yet" text="Administrators publish awareness content from the CMS." />}
      <div className="mt-10"><FeatureGrid items={[
        [faRecycle, "Segregation Guide", "Sort waste correctly at home in five minutes a day.", "/segregation-guide"],
        [faWind, "Air Quality", "Understand AQI and protect your family on polluted days.", "/air-quality"],
        [faTemperatureHalf, "Heat Safety", "Stay safe during Karachi heatwaves and cool your street.", "/heat-monitoring"],
      ]} /></div>
    </Section>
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
  return (<>
    <PageHero eyebrow="Contact" title="Talk to CleanKarachi" text="Questions, partnership requests, recycling center verification, or feedback — send us a message and it lands in the admin inbox." />
    <Section>
      <div className="grid gap-8 lg:grid-cols-5">
        <div className="card space-y-5 p-7 lg:col-span-2">
          <h2 className="font-display text-xl font-bold">Contact details</h2>
          <p className="text-sub"><FontAwesomeIcon icon={faLocationDot} className="mr-2.5 text-gold" />Karachi, Sindh, Pakistan</p>
          <p className="text-sub">Email: <a href="mailto:muhammadibsam63@gmail.com" className="text-goldbright hover:underline">muhammadibsam63@gmail.com</a></p>
          <p className="text-sub">WhatsApp: <a href="https://wa.me/923228742404" target="_blank" rel="noreferrer" className="text-goldbright hover:underline">+92 322 8742404</a></p>
          <p className="text-sub">Instagram: <a href="https://instagram.com/muhammad_ibsam_09" target="_blank" rel="noreferrer" className="text-goldbright hover:underline">@muhammad_ibsam_09</a></p>
          <p className="rounded-xl border border-line bg-ink2 px-4 py-3 text-sm text-sub">For garbage in your area, the fastest route is a <Link href="/report-waste" className="font-semibold text-gold">waste report</Link> — it goes straight to the authority queue.</p>
        </div>
        <form onSubmit={submit} className="card space-y-4 p-7 lg:col-span-3">
          <div className="grid gap-4 sm:grid-cols-2">
            <div><label className="label">Your name *</label><input required className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
            <div><label className="label">Email *</label><input required type="email" className="input" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
          </div>
          <div><label className="label">Subject *</label><input required className="input" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} /></div>
          <div><label className="label">Message *</label><textarea required rows={5} className="input" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} /></div>
          <button disabled={busy} className="btn-gold w-full justify-center">{busy ? <><FontAwesomeIcon icon={faSpinner} spin /> Sending…</> : <><FontAwesomeIcon icon={faPaperPlane} /> Send Message</>}</button>
        </form>
      </div>
    </Section>
  </>);
}

export function FaqPage() {
  return (<>
    <PageHero eyebrow="FAQ" title="Frequently asked questions" text="Reporting, verification, rewards, data sources and organizations — answered plainly." />
    <Section><FaqAccordion /></Section>
  </>);
}
