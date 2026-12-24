"use client";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faLeaf, faUsers, faTruckFast, faBuildingColumns, faSitemap, faShieldHalved, faRecycle, faTree, faWind, faAward, faMapLocationDot, faArrowRight, faArrowUpRightFromSquare } from "@fortawesome/free-solid-svg-icons";
import { PageHero, Section, StatsRow } from "./public";
import { Reveal } from "./motion";

const gridBg = { backgroundImage: "linear-gradient(rgba(214,173,85,.05) 1px,transparent 1px),linear-gradient(90deg,rgba(214,173,85,.05) 1px,transparent 1px)", backgroundSize: "56px 56px" };

function Orbit({ className = "" }) {
  return (
    <svg viewBox="0 0 320 320" className={className} aria-hidden="true" fill="none">
      <circle cx="160" cy="160" r="150" stroke="rgba(214,173,85,.18)" />
      <circle cx="160" cy="160" r="108" stroke="rgba(214,173,85,.28)" strokeDasharray="3 7" />
      <circle cx="160" cy="160" r="64" stroke="rgba(214,173,85,.4)" />
      <ellipse cx="160" cy="160" rx="150" ry="54" stroke="rgba(214,173,85,.22)" transform="rotate(-24 160 160)" />
      <circle cx="160" cy="160" r="7" fill="#D6AD55" />
      <circle cx="268" cy="160" r="5" fill="#F4D184" /><circle cx="96" cy="96" r="4" fill="#A98239" />
      <circle cx="160" cy="52" r="4" fill="#F4D184" /><circle cx="232" cy="240" r="4" fill="#D6AD55" />
      <path d="M160 160 L268 160 M160 160 L96 96 M160 160 L232 240" stroke="rgba(214,173,85,.25)" />
    </svg>
  );
}

const Eyebrow = ({ children }) => (
  <p className="flex items-center gap-3 text-[11px] font-bold uppercase tracking-[0.32em] text-[#D6AD55]"><span className="h-px w-10 bg-[#D6AD55]" />{children}</p>
);

export function AboutPage() {
  const roles = [
    [faUsers, "Citizens", "Report waste with photos and map pins, track progress, join campaigns and earn verified rewards.", "/register"],
    [faTruckFast, "Collection Teams", "Receive assigned tasks with priorities and instructions, submit before-and-after evidence.", "/waste-management"],
    [faBuildingColumns, "Municipal Authorities", "Review reports, assign teams, verify evidence and monitor environmental analytics.", "/how-it-works"],
    [faSitemap, "Environmental Organizations", "Run verified campaigns, coordinate volunteers and publish impact reports.", "/campaigns"],
    [faShieldHalved, "Super Admin", "Manage users, content, categories, recycling centers and platform settings with audit logs.", "/contact"],
    [faLeaf, "EcoAI", "Environmental guidance for segregation, recycling and awareness — labelled and honest.", "/awareness"],
  ];
  return (<>
    <PageHero eyebrow="About CleanKarachi" title="One ecosystem for a cleaner, cooler Karachi" text="CleanKarachi connects citizens, waste collection teams, municipal authorities, environmental organizations and volunteers in a single platform — from the first garbage report to verified resolution, recycling, air quality and urban cooling." />
    <section className="relative overflow-hidden border-b border-[rgba(214,173,85,.14)]" style={gridBg}>
      <Orbit className="pointer-events-none absolute -right-24 -top-24 hidden w-[420px] opacity-70 lg:block" />
      <div className="relative mx-auto grid max-w-7xl gap-12 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:py-24">
        <Reveal className="lg:col-span-5">
          <Eyebrow>Who It Serves</Eyebrow>
          <h2 className="font-display mt-5 text-4xl font-extrabold leading-[1.02] tracking-tight sm:text-6xl">Five roles.<br /><span className="text-[#F4D184]">One shared</span><br />mission.</h2>
          <p className="mt-6 max-w-md leading-relaxed text-[#A1A1A1]">Every actor sees the same verified record — the citizen who reported, the team that collected, the officer who verified. No parallel truths.</p>
          <Link href="/how-it-works" className="btn-gold mt-8">See the lifecycle <FontAwesomeIcon icon={faArrowRight} /></Link>
        </Reveal>
        <Reveal className="lg:col-span-7">
          <div className="border-t border-[rgba(214,173,85,.14)]">
            {roles.map(([icon, title, text, href], i) => (
              <Link key={title} href={href} data-stagger className="group grid grid-cols-[auto_1fr_auto] items-start gap-4 border-b border-[rgba(214,173,85,.14)] py-5 transition hover:bg-[#111111] sm:gap-6 sm:px-4">
                <span className="font-display pt-1 text-sm font-bold text-[#696969]">0{i + 1}</span>
                <span className="min-w-0">
                  <span className="flex items-center gap-3"><FontAwesomeIcon icon={icon} className="text-[#D6AD55]" /><span className="font-display text-lg font-bold transition group-hover:text-[#F4D184] sm:text-xl">{title}</span></span>
                  <span className="mt-1.5 block text-sm leading-relaxed text-[#A1A1A1]">{text}</span>
                </span>
                <FontAwesomeIcon icon={faArrowUpRightFromSquare} className="mt-1.5 text-xs text-[#696969] transition group-hover:text-[#F4D184]" />
              </Link>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
    <Section eyebrow="Principles" title="Built on verified truth">
      <Reveal>
        <div className="grid border border-[rgba(214,173,85,.14)] md:grid-cols-3">
          {[["No fake statistics", "Every number on this platform is counted from real database records, or shown as unavailable."],
            ["Human verification", "AI assists, but only authorized humans approve reports and verify collection evidence."],
            ["Privacy first", "Private addresses and personal data are never exposed on public maps or pages."]].map(([t, x], i) => (
            <div key={t} data-stagger className={`group relative overflow-hidden bg-[#0A0A0A] p-7 transition hover:bg-[#111111] sm:p-9 ${i ? "border-t border-[rgba(214,173,85,.14)] md:border-l md:border-t-0" : ""}`}>
              <span className="font-display pointer-events-none absolute -right-2 -top-5 text-[92px] font-extrabold leading-none text-[rgba(214,173,85,.07)] transition group-hover:text-[rgba(214,173,85,.14)]">{i + 1}</span>
              <span className="block h-px w-12 bg-[#D6AD55] transition-all group-hover:w-20" />
              <h3 className="font-display relative mt-6 text-xl font-bold text-[#F4D184]">{t}</h3>
              <p className="relative mt-3 text-sm leading-relaxed text-[#A1A1A1]">{x}</p>
            </div>
          ))}
        </div>
      </Reveal>
    </Section>
  </>);
}

export function MissionPage() {
  const goals = ["Make waste reporting easier for every citizen.", "Improve waste collection coordination across Karachi.", "Connect citizens with authorized collection teams.", "Encourage responsible recycling and segregation.", "Support community cleanup campaigns.", "Improve environmental awareness.", "Monitor air quality and urban heat with reliable data.", "Support tree plantation and urban cooling.", "Encourage volunteer participation.", "Make environmental progress measurable and transparent."];
  return (<>
    <PageHero eyebrow="Our Mission" title="Cleaner Streets. Cooler Communities." text="Build a connected digital ecosystem that empowers citizens, waste collection teams, municipal authorities, environmental organizations and communities to reduce waste, improve recycling, monitor environmental conditions, address urban heat and create a cleaner Karachi." />
    <section className="relative overflow-hidden" style={gridBg}>
      <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-24">
        <Reveal>
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div><Eyebrow>Core Objectives</Eyebrow>
              <h2 className="font-display mt-5 text-4xl font-extrabold leading-none tracking-tight sm:text-6xl">Ten goals,<br /><span className="text-[#F4D184]">one platform.</span></h2></div>
            <p className="font-display text-7xl font-extrabold leading-none text-[rgba(214,173,85,.16)] sm:text-8xl">10</p>
          </div>
        </Reveal>
        <Reveal className="mt-14">
          <ol className="border-t border-[rgba(214,173,85,.14)]">
            {goals.map((g, i) => (
              <li key={g} data-stagger className="group grid grid-cols-[52px_1fr] items-baseline gap-3 border-b border-[rgba(214,173,85,.14)] py-5 transition hover:bg-[#0A0A0A] sm:grid-cols-[110px_1fr_auto] sm:gap-6 sm:px-4">
                <span className="font-display text-2xl font-extrabold text-[#A98239] transition group-hover:text-[#F4D184] sm:text-4xl">{String(i + 1).padStart(2, "0")}</span>
                <p className="font-display min-w-0 text-lg font-semibold leading-snug text-[#F8F8F8] sm:text-2xl">{g}</p>
                <span className="hidden h-px w-16 self-center bg-[rgba(214,173,85,.3)] transition-all group-hover:w-24 group-hover:bg-[#D6AD55] sm:block" />
              </li>
            ))}
          </ol>
        </Reveal>
        <Reveal className="mt-12 flex flex-wrap gap-4">
          <Link href="/report-waste" className="btn-gold">Report Waste <FontAwesomeIcon icon={faArrowRight} /></Link>
          <Link href="/campaigns" className="btn-ghost">Join a Campaign</Link>
        </Reveal>
      </div>
    </section>
  </>);
}

export function HowItWorksPage() {
  const steps = [
    ["Citizen submission", "A citizen reports waste with category, photos, area and map pin, and receives a unique report ID."],
    ["Authority review", "Municipal officers review the report and move it to Under Review."],
    ["Verification & approval", "Valid reports are Approved; invalid ones are Rejected with a clear reason."],
    ["Task assignment", "An authorized collection team is assigned with priority, instructions and schedule."],
    ["Team action", "The team starts work, clears the site and records measured quantity and disposal information."],
    ["Evidence submission", "Before-and-after photos and completion notes are submitted as evidence."],
    ["Authority verification", "Officers verify evidence. Teams can never verify their own work."],
    ["Resolution", "The report becomes Resolved, the citizen is notified, and verified reward points are awarded."],
  ];
  return (<>
    <PageHero eyebrow="How It Works" title="The complete complaint lifecycle" text="Every status change is stored with who did it and when. Citizens and collection teams cannot manipulate report status directly." />
    <section className="relative overflow-hidden">
      <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-24">
        <Reveal>
          <div className="mb-14 flex flex-wrap items-end justify-between gap-4">
            <h2 className="font-display max-w-xl text-4xl font-extrabold leading-[1.02] tracking-tight sm:text-5xl">Eight steps.<br /><span className="text-[#F4D184]">Zero shortcuts.</span></h2>
            <p className="max-w-sm text-sm leading-relaxed text-[#A1A1A1]">A report is only resolved after human verification of collection evidence — never by the team that did the work.</p>
          </div>
        </Reveal>
        <Reveal>
          <div className="relative">
            <div className="absolute bottom-0 left-[19px] top-0 w-px bg-gradient-to-b from-transparent via-[rgba(214,173,85,.45)] to-transparent sm:left-1/2" aria-hidden="true" />
            {steps.map(([t, x], i) => (
              <div key={t} data-stagger className={`relative mb-6 flex sm:mb-10 ${i % 2 ? "sm:justify-end" : ""}`}>
                <span className="font-display absolute left-[19px] top-7 z-10 flex h-10 w-10 -translate-x-1/2 items-center justify-center border border-[#D6AD55] bg-[#050505] text-sm font-extrabold text-[#F4D184] sm:left-1/2">{i + 1}</span>
                <div className={`group ml-14 w-full min-w-0 border border-[rgba(214,173,85,.14)] bg-[#0A0A0A] p-6 transition hover:border-[rgba(214,173,85,.45)] hover:bg-[#111111] sm:ml-0 sm:w-[calc(50%-44px)] sm:p-8 ${i % 2 ? "sm:text-left" : "sm:text-right"}`}>
                  <p className="text-[11px] font-bold uppercase tracking-[0.3em] text-[#A98239]">Step {String(i + 1).padStart(2, "0")} / 08</p>
                  <h3 className="font-display mt-3 text-xl font-bold sm:text-2xl">{t}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#A1A1A1]">{x}</p>
                  <span className={`mt-5 block h-px w-10 bg-[#D6AD55] transition-all group-hover:w-20 ${i % 2 ? "" : "sm:ml-auto"}`} />
                </div>
              </div>
            ))}
          </div>
        </Reveal>
        <Reveal className="mt-6 text-center">
          <Link href="/report-waste" className="btn-gold">Start Step 1 — Report Waste <FontAwesomeIcon icon={faArrowRight} /></Link>
        </Reveal>
      </div>
    </section>
  </>);
}

export function ImpactPage() {
  const ledger = [
    [faShieldHalved, "Verified Resolutions", "A report counts as resolved only after authority verification of collection evidence.", "/live-map"],
    [faAward, "Verified Contributions", "Points and badges are awarded server-side once per verified action.", "/community"],
    [faTree, "Verified Trees", "Tree counts rise only after authority verification of plantation initiatives.", "/tree-plantation"],
    [faRecycle, "Measured Waste", "Collection teams record actual kilograms collected and disposal information.", "/waste-management"],
    [faWind, "Real Readings", "Air quality and heat values come from Open-Meteo with attribution.", "/air-quality"],
    [faMapLocationDot, "Transparent Map", "See where reports, campaigns and initiatives actually are.", "/live-map"],
  ];
  return (<>
    <PageHero eyebrow="Environmental Impact" title="Progress you can verify" text="Impact on CleanKarachi means resolved reports, verified attendance, measured waste quantities and verified trees — counted from real records, never estimated for show." />
    <Section eyebrow="Live Impact" title="Current platform impact">
      <Reveal><StatsRow /></Reveal>
    </Section>
    <section className="relative overflow-hidden border-t border-[rgba(214,173,85,.14)]" style={gridBg}>
      <Orbit className="pointer-events-none absolute -left-28 bottom-0 hidden w-[380px] opacity-50 lg:block" />
      <div className="relative mx-auto grid max-w-7xl gap-12 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:py-24">
        <Reveal className="lg:col-span-4">
          <Eyebrow>How Impact Is Counted</Eyebrow>
          <h2 className="font-display mt-5 text-4xl font-extrabold leading-[1.02] tracking-tight sm:text-5xl">Verified,<br />or it does<br /><span className="text-[#F4D184]">not count.</span></h2>
          <p className="mt-6 max-w-sm leading-relaxed text-[#A1A1A1]">The ledger rules below decide what enters the numbers above. Anything unverified stays out.</p>
        </Reveal>
        <Reveal className="lg:col-span-8">
          <div className="border-t border-[rgba(214,173,85,.14)]">
            {ledger.map(([icon, title, text, href], i) => (
              <Link key={title} href={href} data-stagger className="group grid grid-cols-[auto_1fr_auto] items-start gap-4 border-b border-[rgba(214,173,85,.14)] bg-[#050505]/60 py-6 transition hover:bg-[#111111] sm:gap-7 sm:px-5">
                <span className="flex h-12 w-12 items-center justify-center border border-[rgba(214,173,85,.35)] text-[#D6AD55] transition group-hover:bg-[#D6AD55] group-hover:text-[#050505]"><FontAwesomeIcon icon={icon} /></span>
                <span className="min-w-0">
                  <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#696969]">Rule 0{i + 1}</span>
                  <span className="font-display block text-lg font-bold transition group-hover:text-[#F4D184] sm:text-xl">{title}</span>
                  <span className="mt-1 block text-sm leading-relaxed text-[#A1A1A1]">{text}</span>
                </span>
                <FontAwesomeIcon icon={faArrowRight} className="mt-2 text-[#696969] transition group-hover:translate-x-1 group-hover:text-[#F4D184]" />
              </Link>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  </>);
}
