"use client";
import Link from "next/link";
import { useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faPlus, faCalendarDays, faLocationDot, faUsers, faWind, faTemperatureHalf, faDroplet, faTriangleExclamation, faArrowRight, faArrowUpRightFromSquare } from "@fortawesome/free-solid-svg-icons";
import { useFetch, EmptyState, SkeletonCards, StatusBadge, fmtDate } from "./ui";
import { Reveal, CountUp } from "./motion";

/* CLEAN KARACHI — ONYX GOLD public components (STREAM A).
   Exports, props and data fetching preserved exactly:
   Section, PageHero, StatsRow, CampaignCards, FaqAccordion,
   EnvSummary, FeatureGrid. */

export const Section = ({ eyebrow, title, text, children, id, className = "", index }) => (
  <section id={id} className={`relative mx-auto max-w-site scroll-mt-24 px-4 py-20 sm:px-6 lg:px-10 lg:py-28 ${className}`}>
    <Reveal>
      <div className="flex items-start justify-between gap-6">
        <div>
          {eyebrow && <p className="eyebrow">{eyebrow}</p>}
          {title && (
            <h2 className="font-display mt-5 max-w-4xl text-4xl font-bold uppercase leading-[1.02] tracking-tight text-paper sm:text-5xl lg:text-6xl">
              {title}
            </h2>
          )}
        </div>
        {index && <span className="index-num mt-2 hidden shrink-0 sm:block">/ {index}</span>}
      </div>
      {text && (
        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          <p className="max-w-2xl text-base leading-relaxed text-sub lg:col-span-7 lg:col-start-6">{text}</p>
        </div>
      )}
      <hr className="rule mt-10" />
    </Reveal>
    <div className="mt-12">{children}</div>
  </section>
);

export const PageHero = ({ eyebrow, title, text, children }) => (
  <div className="noise relative overflow-hidden border-b border-line bg-ink2">
    <div className="grid-bg grid-bg-moving pointer-events-none absolute inset-0 opacity-70" aria-hidden="true" />
    <div className="gold-glow pointer-events-none absolute -right-32 -top-32 h-96 w-[640px] max-w-[90vw]" aria-hidden="true" />
    <div className="relative mx-auto max-w-site px-4 pb-16 pt-16 sm:px-6 lg:px-10 lg:pb-24 lg:pt-24">
      <Reveal>
        <p className="eyebrow">{eyebrow}</p>
        <h1 className="font-display mt-6 max-w-5xl text-4xl font-bold uppercase leading-[0.98] tracking-tight text-paper min-[420px]:text-5xl sm:text-6xl lg:text-7xl">
          {title}
        </h1>
        {text && (
          <div className="mt-8 grid gap-6 lg:grid-cols-12">
            <p className="max-w-2xl text-lg leading-relaxed text-sub lg:col-span-7 lg:col-start-6">{text}</p>
          </div>
        )}
        {children}
        <hr className="rule-animated mt-12" />
      </Reveal>
    </div>
    <span className="font-display pointer-events-none absolute -bottom-7 right-2 select-none text-[7rem] font-bold uppercase leading-none text-white/[0.03] sm:text-[10rem]" aria-hidden="true">
      Karachi
    </span>
  </div>
);

export function StatsRow() {
  const { data, loading, error } = useFetch("/api/stats");
  if (loading) return <SkeletonCards n={4} />;
  if (error || !data) return <EmptyState icon={faTriangleExclamation} title="Statistics unavailable" text="Live database statistics could not be loaded right now. No numbers are shown rather than invented ones." />;
  const primary = [
    ["Waste Reports", data.totalReports], ["Reports Resolved", data.resolved],
    ["Resolution Rate", data.resolutionRate, "%"], ["Active Campaigns", data.campaigns],
  ];
  const secondary = [
    ["Registered Volunteers", data.volunteers], ["Verified Organizations", data.organizations],
    ["Collection Teams", data.teams], ["Verified Trees Planted", data.verifiedTrees],
  ];
  return (
    <div>
      <Reveal>
        <div className="grid grid-cols-2 border border-line lg:grid-cols-4">
          {primary.map(([label, value, suffix], i) => (
            <div key={label} data-stagger
              className={`group relative overflow-hidden bg-surface p-7 transition-colors hover:bg-elevated sm:p-9 ${i > 0 ? "border-l border-line max-lg:[&:nth-child(3)]:border-l-0" : ""} max-lg:[&:nth-child(n+3)]:border-t max-lg:[&:nth-child(n+3)]:border-line`}>
              <span className="index-num">{String(i + 1).padStart(2, "0")}</span>
              <p className="font-display mt-6 text-5xl font-bold leading-none tracking-tight text-paper transition group-hover:text-goldbright sm:text-6xl">
                <CountUp value={value} suffix={suffix || ""} />
              </p>
              <p className="mt-3 font-manrope text-[11px] font-extrabold uppercase tracking-[0.24em] text-sub">{label}</p>
              <span className="absolute bottom-0 left-0 h-[2px] w-0 bg-gradient-to-r from-metallic via-gold to-goldbright transition-all duration-700 group-hover:w-full" aria-hidden="true" />
            </div>
          ))}
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4">
          {secondary.map(([label, value], i) => (
            <div key={label} data-stagger className="flex items-baseline justify-between gap-3 border-b border-line px-1 py-5 sm:px-4">
              <span className="text-sm text-sub">{label}</span>
              <span className="font-display text-2xl font-bold text-gold"><CountUp value={value} /></span>
              <span className="sr-only">{i + 5}</span>
            </div>
          ))}
        </div>
      </Reveal>
      <p className="mt-5 flex items-center gap-3 text-xs text-mute">
        <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-gold" aria-hidden="true" />{data.note}
      </p>
    </div>
  );
}

const CAMPAIGN_FALLBACKS = ["/cleanup.jpg", "/hero-karachi.jpg"];

export function CampaignCards({ limit = 6 }) {
  const { data, loading } = useFetch(`/api/campaigns?limit=${limit}`);
  if (loading) return <SkeletonCards />;
  if (!data?.items?.length) return <EmptyState icon={faUsers} title="No campaigns yet" text="Approved cleanup, plantation and recycling campaigns will appear here. Verified organizations and authorities can create the first one." action={<Link href="/register" className="btn-gold mt-5">Register Your Organization</Link>} />;
  return (
    <Reveal>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {data.items.map((c, i) => {
          const cover = c.gallery?.[0] || c.images?.[0] || CAMPAIGN_FALLBACKS[i % CAMPAIGN_FALLBACKS.length];
          const featured = i === 0 && data.items.length >= 3;
          return (
            <article key={c._id} data-stagger
              className={`card card-hover group flex flex-col overflow-hidden ${featured ? "sm:col-span-2 lg:col-span-2" : ""}`}>
              <div className={`img-frame !rounded-none border-0 ${featured ? "h-72 sm:h-80" : "h-52"}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={cover} alt={c.title} loading="lazy"
                  className="img-onyx h-full w-full object-cover transition duration-700 ease-out group-hover:scale-[1.05]" />
                <div className="absolute left-4 top-4 z-10 flex flex-wrap gap-2">
                  <span className="badge badge-gold backdrop-blur">{c.type}</span>
                  <StatusBadge status={c.status} />
                </div>
                <span className="font-display absolute bottom-3 right-4 z-10 text-4xl font-bold text-white/25" aria-hidden="true">
                  {String(i + 1).padStart(2, "0")}
                </span>
              </div>
              <div className="flex flex-1 flex-col p-6 sm:p-7">
                <h3 className={`font-display font-bold uppercase leading-tight tracking-tight text-paper transition group-hover:text-goldbright ${featured ? "text-2xl sm:text-3xl" : "text-xl"}`}>{c.title}</h3>
                <p className="mt-3 line-clamp-3 flex-1 text-sm leading-relaxed text-sub">{c.description}</p>
                <div className="mt-5 grid grid-cols-1 gap-1.5 border-t border-line pt-4 text-sm text-sub min-[420px]:grid-cols-3">
                  <p><FontAwesomeIcon icon={faCalendarDays} className="mr-2 text-gold" />{fmtDate(c.date)}</p>
                  <p className="truncate"><FontAwesomeIcon icon={faLocationDot} className="mr-2 text-gold" />{c.location}</p>
                  <p><FontAwesomeIcon icon={faUsers} className="mr-2 text-gold" />{c.participants} registered{c.capacity ? ` / ${c.capacity}` : ""}</p>
                </div>
                {c.capacity > 0 && (
                  <div className="mt-4 h-[3px] w-full overflow-hidden bg-white/10" aria-hidden="true">
                    <div className="h-full bg-gradient-to-r from-metallic to-goldbright transition-all duration-1000"
                      style={{ width: `${Math.min(100, Math.round((c.participants / c.capacity) * 100))}%` }} />
                  </div>
                )}
                <Link href={`/campaigns/${c._id}`} className="mt-6 inline-flex items-center gap-2 font-manrope text-[12px] font-extrabold uppercase tracking-[0.22em] text-gold transition hover:gap-3.5 hover:text-goldbright">
                  View &amp; Join <FontAwesomeIcon icon={faArrowRight} className="text-[10px]" />
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </Reveal>
  );
}

export function FaqAccordion({ limit }) {
  const { data, loading } = useFetch("/api/content?type=faq");
  const [open, setOpen] = useState(0);
  if (loading) return <SkeletonCards n={2} />;
  const items = (data?.items || []).slice(0, limit || 99);
  if (!items.length) return <EmptyState title="No FAQs published yet" text="Administrators can publish FAQs from the admin CMS." />;
  return (
    <div className="mx-auto max-w-4xl border-t border-line">
      {items.map((f, i) => {
        const isOpen = open === i;
        return (
          <div key={f._id} className="border-b border-line">
            <button onClick={() => setOpen(isOpen ? -1 : i)} aria-expanded={isOpen}
              className="group flex w-full items-center gap-5 py-6 text-left">
              <span className="index-num shrink-0">{String(i + 1).padStart(2, "0")}</span>
              <span className={`font-display flex-1 text-lg font-bold tracking-tight transition sm:text-xl ${isOpen ? "text-goldbright" : "text-paper group-hover:text-goldbright"}`}>{f.title}</span>
              <span className={`flex h-9 w-9 shrink-0 items-center justify-center border transition-all duration-300 ${isOpen ? "rotate-45 border-gold bg-gold text-ink" : "border-line text-gold group-hover:border-gold"}`}>
                <FontAwesomeIcon icon={faPlus} className="text-xs" />
              </span>
            </button>
            <div className="grid transition-all duration-500 ease-[cubic-bezier(.22,1,.36,1)]"
              style={{ gridTemplateRows: isOpen ? "1fr" : "0fr", opacity: isOpen ? 1 : 0 }}>
              <div className="overflow-hidden">
                <p className="max-w-3xl pb-7 pl-12 pr-4 text-sm leading-relaxed text-sub sm:pl-14">{f.body}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function Meter({ label, value, unit, pct, icon }) {
  return (
    <div className="border-b border-line py-5 last:border-0">
      <div className="flex items-baseline justify-between gap-4">
        <p className="font-manrope text-[11px] font-extrabold uppercase tracking-[0.24em] text-sub">
          {icon && <FontAwesomeIcon icon={icon} className="mr-2 text-gold" />}{label}
        </p>
        <p className="font-display text-3xl font-bold leading-none text-paper">
          {value ?? "—"}{unit && <span className="ml-1 text-sm font-medium text-mute">{unit}</span>}
        </p>
      </div>
      <div className="mt-3 h-[3px] w-full overflow-hidden bg-white/10" aria-hidden="true">
        <div className="h-full bg-gradient-to-r from-metallic via-gold to-goldbright transition-all duration-1000"
          style={{ width: `${Math.max(0, Math.min(100, pct ?? 0))}%` }} />
      </div>
    </div>
  );
}

export function EnvSummary({ mode = "both" }) {
  const { data, loading } = useFetch("/api/environment");
  if (loading) return <SkeletonCards n={2} />;
  if (!data?.available) return <EmptyState icon={faWind} title="Live data unavailable" text={data?.message || "The environmental data provider is currently unavailable. No values are shown rather than invented ones."} />;
  const aqi = data.usAqi;
  const aqiText = aqi == null ? "Unavailable" : aqi <= 50 ? "Good" : aqi <= 100 ? "Moderate" : aqi <= 150 ? "Unhealthy for Sensitive Groups" : aqi <= 200 ? "Unhealthy" : "Very Unhealthy";
  const showHeat = mode !== "aqi";
  const showAqi = mode !== "heat";
  const arc = 2 * Math.PI * 84;
  const aqiFrac = aqi == null ? 0 : Math.min(1, aqi / 300);
  return (
    <div>
      <div className="grid overflow-hidden border border-line bg-surface lg:grid-cols-12">
        {showAqi && (
          <div className="relative flex flex-col items-center justify-center overflow-hidden border-b border-line px-6 py-12 lg:col-span-5 lg:border-b-0 lg:border-r">
            <div className="gold-glow pointer-events-none absolute inset-0" aria-hidden="true" />
            <p className="eyebrow eyebrow-plain relative">US AQI — Karachi</p>
            <div className="relative mt-6 h-52 w-52">
              <svg viewBox="0 0 200 200" className="h-full w-full -rotate-90" role="img" aria-label={`US AQI ${aqi ?? "unavailable"}, ${aqiText}`}>
                <circle cx="100" cy="100" r="84" fill="none" stroke="rgba(214,173,85,.12)" strokeWidth="5" />
                <circle cx="100" cy="100" r="84" fill="none" stroke="url(#aqiGold)" strokeWidth="5" strokeLinecap="butt"
                  strokeDasharray={arc} strokeDashoffset={arc * (1 - aqiFrac)}
                  style={{ transition: "stroke-dashoffset 1.4s cubic-bezier(.22,1,.36,1)" }} />
                <defs>
                  <linearGradient id="aqiGold" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#A98239" /><stop offset="55%" stopColor="#D6AD55" /><stop offset="100%" stopColor="#F4D184" />
                  </linearGradient>
                </defs>
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="font-display text-7xl font-bold leading-none text-paper">{aqi ?? "—"}</span>
                <span className="mt-2 px-6 text-center font-manrope text-[11px] font-extrabold uppercase tracking-[0.22em] text-gold">{aqiText}</span>
              </div>
            </div>
            <div className="relative mt-6 flex w-full max-w-xs justify-between text-[10px] font-bold uppercase tracking-[0.2em] text-mute">
              <span>0 Good</span><span>150</span><span>300+</span>
            </div>
          </div>
        )}
        <div className={`px-6 py-4 sm:px-9 ${showAqi ? "lg:col-span-7" : "lg:col-span-12"}`}>
          {showHeat && (
            <>
              <Meter icon={faTemperatureHalf} label="Karachi Temperature" value={data.temperature} unit="°C" pct={data.temperature == null ? 0 : (data.temperature / 50) * 100} />
              <Meter icon={faDroplet} label="Humidity" value={data.humidity} unit="%" pct={data.humidity} />
              <Meter icon={faWind} label="Wind Speed" value={data.windSpeed} unit="km/h" pct={data.windSpeed == null ? 0 : (data.windSpeed / 60) * 100} />
            </>
          )}
          {showAqi && (
            <>
              <Meter label="PM2.5" value={data.pm25} unit="µg/m³" pct={data.pm25 == null ? 0 : (data.pm25 / 150) * 100} />
              <Meter label="PM10" value={data.pm10} unit="µg/m³" pct={data.pm10 == null ? 0 : (data.pm10 / 250) * 100} />
              <Meter label="European AQI" value={data.europeanAqi} pct={data.europeanAqi == null ? 0 : (data.europeanAqi / 300) * 100} />
            </>
          )}
        </div>
      </div>
      <p className="mt-5 flex items-center gap-3 text-xs text-mute">
        <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-gold" aria-hidden="true" />
        Source: {data.source} · Area: {data.area} · Last updated: {new Date(data.updatedAt).toLocaleString("en-GB")}. Values are live provider readings — never invented.
      </p>
    </div>
  );
}

export function FeatureGrid({ items }) {
  return (
    <Reveal>
      <div className="grid border-t border-line sm:grid-cols-2 lg:grid-cols-3">
        {items.map(([icon, title, text, href], i) => {
          const inner = (
            <>
              <div className="flex items-start justify-between">
                <span className="flex h-12 w-12 items-center justify-center border border-gold/40 bg-gold/[0.06] text-lg text-gold transition group-hover:bg-gold group-hover:text-ink">
                  <FontAwesomeIcon icon={icon} />
                </span>
                <span className="index-num">{String(i + 1).padStart(2, "0")}</span>
              </div>
              <h3 className="font-display mt-7 text-xl font-bold uppercase leading-tight tracking-tight text-paper transition group-hover:text-goldbright">{title}</h3>
              <p className="mt-3 flex-1 text-sm leading-relaxed text-sub">{text}</p>
              {href && (
                <span className="mt-6 inline-flex items-center gap-2 font-manrope text-[11px] font-extrabold uppercase tracking-[0.24em] text-gold transition group-hover:gap-3.5 group-hover:text-goldbright">
                  Explore <FontAwesomeIcon icon={faArrowUpRightFromSquare} className="text-[9px]" />
                </span>
              )}
              <span className="absolute bottom-0 left-0 h-[2px] w-0 bg-gradient-to-r from-metallic via-gold to-goldbright transition-all duration-700 group-hover:w-full" aria-hidden="true" />
            </>
          );
          const cls = "group relative flex flex-col border-b border-line px-1 py-9 transition-colors hover:bg-gold/[0.03] sm:px-7 sm:[&:nth-child(odd)]:border-r lg:[&:nth-child(odd)]:border-r-0 lg:[&:not(:nth-child(3n))]:border-r";
          return href
            ? <Link key={title} href={href} data-stagger className={cls}>{inner}</Link>
            : <div key={title} data-stagger className={cls}>{inner}</div>;
        })}
      </div>
    </Reveal>
  );
}
