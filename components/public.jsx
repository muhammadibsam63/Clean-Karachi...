"use client";
import Link from "next/link";
import { useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faChevronDown, faCalendarDays, faLocationDot, faUsers, faWind, faTemperatureHalf, faDroplet, faTriangleExclamation, faArrowRight } from "@fortawesome/free-solid-svg-icons";
import { useFetch, EmptyState, SkeletonCards, StatusBadge, fmtDate } from "./ui";
import { Reveal, CountUp } from "./motion";

export const Section = ({ eyebrow, title, text, children, id, className = "" }) => (
  <section id={id} className={`mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-20 ${className}`}>
    <Reveal>
      {eyebrow && <p className="mb-3 flex items-center gap-3 text-xs font-bold uppercase tracking-[0.25em] text-gold"><span className="gold-line w-10" />{eyebrow}</p>}
      {title && <h2 className="font-display max-w-3xl text-3xl font-extrabold leading-tight sm:text-4xl">{title}</h2>}
      {text && <p className="mt-3 max-w-2xl leading-relaxed text-sub">{text}</p>}
    </Reveal>
    <div className="mt-10">{children}</div>
  </section>
);

export const PageHero = ({ eyebrow, title, text, children }) => (
  <div className="border-b border-line bg-ink2">
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-20">
      <Reveal>
        <p className="mb-3 flex items-center gap-3 text-xs font-bold uppercase tracking-[0.25em] text-gold"><span className="gold-line w-10" />{eyebrow}</p>
        <h1 className="font-display max-w-3xl text-4xl font-extrabold leading-tight sm:text-5xl">{title}</h1>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-sub">{text}</p>
        {children}
      </Reveal>
    </div>
  </div>
);

export function StatsRow() {
  const { data, loading, error } = useFetch("/api/stats");
  if (loading) return <SkeletonCards n={4} />;
  if (error || !data) return <EmptyState icon={faTriangleExclamation} title="Statistics unavailable" text="Live database statistics could not be loaded right now. No numbers are shown rather than invented ones." />;
  const stats = [
    ["Waste Reports", data.totalReports], ["Reports Resolved", data.resolved], ["Resolution Rate", data.resolutionRate, "%"],
    ["Active Campaigns", data.campaigns], ["Registered Volunteers", data.volunteers], ["Verified Organizations", data.organizations],
    ["Collection Teams", data.teams], ["Verified Trees Planted", data.verifiedTrees],
  ];
  return (
    <div>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map(([label, value, suffix]) => (
          <div key={label} data-stagger className="card card-hover p-6 text-center">
            <p className="font-display text-3xl font-extrabold text-gold sm:text-4xl"><CountUp value={value} suffix={suffix || ""} /></p>
            <p className="mt-1.5 text-sm font-medium text-sub">{label}</p>
          </div>
        ))}
      </div>
      <p className="mt-4 text-center text-xs text-mute">{data.note}</p>
    </div>
  );
}

export function CampaignCards({ limit = 6 }) {
  const { data, loading } = useFetch(`/api/campaigns?limit=${limit}`);
  if (loading) return <SkeletonCards />;
  if (!data?.items?.length) return <EmptyState icon={faUsers} title="No campaigns yet" text="Approved cleanup, plantation and recycling campaigns will appear here. Verified organizations and authorities can create the first one." action={<Link href="/register" className="btn-gold mt-5">Register Your Organization</Link>} />;
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {data.items.map((c) => (
        <article key={c._id} data-stagger className="card card-hover flex flex-col p-6">
          <div className="flex items-center justify-between gap-2"><span className="badge badge-gold">{c.type}</span><StatusBadge status={c.status} /></div>
          <h3 className="font-display mt-4 text-lg font-bold leading-snug">{c.title}</h3>
          <p className="mt-2 line-clamp-3 flex-1 text-sm leading-relaxed text-sub">{c.description}</p>
          <div className="mt-4 space-y-1.5 text-sm text-sub">
            <p><FontAwesomeIcon icon={faCalendarDays} className="mr-2 text-gold" />{fmtDate(c.date)}</p>
            <p><FontAwesomeIcon icon={faLocationDot} className="mr-2 text-gold" />{c.location}</p>
            <p><FontAwesomeIcon icon={faUsers} className="mr-2 text-gold" />{c.participants} registered{c.capacity ? ` / ${c.capacity}` : ""}</p>
          </div>
          <Link href={`/campaigns/${c._id}`} className="btn-ghost mt-5 justify-center text-sm">View &amp; Join <FontAwesomeIcon icon={faArrowRight} /></Link>
        </article>
      ))}
    </div>
  );
}

export function FaqAccordion({ limit }) {
  const { data, loading } = useFetch("/api/content?type=faq");
  const [open, setOpen] = useState(0);
  if (loading) return <SkeletonCards n={2} />;
  const items = (data?.items || []).slice(0, limit || 99);
  if (!items.length) return <EmptyState title="No FAQs published yet" text="Administrators can publish FAQs from the admin CMS." />;
  return (
    <div className="mx-auto max-w-3xl space-y-3">
      {items.map((f, i) => (
        <div key={f._id} className="card overflow-hidden">
          <button onClick={() => setOpen(open === i ? -1 : i)} className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left font-semibold hover:text-goldbright" aria-expanded={open === i}>
            {f.title}<FontAwesomeIcon icon={faChevronDown} className={`shrink-0 text-gold transition ${open === i ? "rotate-180" : ""}`} />
          </button>
          {open === i && <p className="fade-up border-t border-line px-5 py-4 text-sm leading-relaxed text-sub">{f.body}</p>}
        </div>
      ))}
    </div>
  );
}

export function EnvSummary({ mode = "both" }) {
  const { data, loading } = useFetch("/api/environment");
  if (loading) return <SkeletonCards n={2} />;
  if (!data?.available) return <EmptyState icon={faWind} title="Live data unavailable" text={data?.message || "The environmental data provider is currently unavailable. No values are shown rather than invented ones."} />;
  const aqi = data.usAqi;
  const aqiText = aqi == null ? "Unavailable" : aqi <= 50 ? "Good" : aqi <= 100 ? "Moderate" : aqi <= 150 ? "Unhealthy for Sensitive Groups" : aqi <= 200 ? "Unhealthy" : "Very Unhealthy";
  return (
    <div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {(mode !== "aqi") && <>
          <div className="card p-6"><p className="text-sm text-sub"><FontAwesomeIcon icon={faTemperatureHalf} className="mr-2 text-gold" />Karachi Temperature</p><p className="font-display mt-2 text-4xl font-extrabold">{data.temperature ?? "—"}°C</p></div>
          <div className="card p-6"><p className="text-sm text-sub"><FontAwesomeIcon icon={faDroplet} className="mr-2 text-gold" />Humidity</p><p className="font-display mt-2 text-4xl font-extrabold">{data.humidity ?? "—"}%</p></div>
          <div className="card p-6"><p className="text-sm text-sub"><FontAwesomeIcon icon={faWind} className="mr-2 text-gold" />Wind Speed</p><p className="font-display mt-2 text-4xl font-extrabold">{data.windSpeed ?? "—"}<span className="text-lg text-sub"> km/h</span></p></div>
        </>}
        {(mode !== "heat") && <>
          <div className="card p-6"><p className="text-sm text-sub">US AQI — Karachi</p><p className="font-display mt-2 text-4xl font-extrabold text-gold">{aqi ?? "—"}</p><p className="mt-1 text-sm font-semibold">{aqiText}</p></div>
          <div className="card p-6"><p className="text-sm text-sub">PM2.5</p><p className="font-display mt-2 text-4xl font-extrabold">{data.pm25 ?? "—"}<span className="text-lg text-sub"> µg/m³</span></p></div>
          <div className="card p-6"><p className="text-sm text-sub">PM10</p><p className="font-display mt-2 text-4xl font-extrabold">{data.pm10 ?? "—"}<span className="text-lg text-sub"> µg/m³</span></p></div>
          <div className="card p-6"><p className="text-sm text-sub">European AQI</p><p className="font-display mt-2 text-4xl font-extrabold">{data.europeanAqi ?? "—"}</p></div>
        </>}
      </div>
      <p className="mt-4 text-xs text-mute">Source: {data.source} · Area: {data.area} · Last updated: {new Date(data.updatedAt).toLocaleString("en-GB")}. Values are live provider readings — never invented.</p>
    </div>
  );
}

export function FeatureGrid({ items }) {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {items.map(([icon, title, text, href]) => (
        <div key={title} data-stagger className="card card-hover p-6">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-gold/40 bg-gold/10 text-lg text-gold"><FontAwesomeIcon icon={icon} /></div>
          <h3 className="font-display mt-4 text-lg font-bold">{title}</h3>
          <p className="mt-2 text-sm leading-relaxed text-sub">{text}</p>
          {href && <Link href={href} className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-gold hover:text-goldbright">Explore <FontAwesomeIcon icon={faArrowRight} /></Link>}
        </div>
      ))}
    </div>
  );
}
