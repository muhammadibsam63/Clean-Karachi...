"use client";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faLeaf, faUsers, faTruckFast, faBuildingColumns, faSitemap, faShieldHalved, faRecycle, faTree, faWind, faTemperatureHalf, faAward, faMapLocationDot } from "@fortawesome/free-solid-svg-icons";
import { PageHero, Section, FeatureGrid, StatsRow } from "./public";

export function AboutPage() {
  return (<>
    <PageHero eyebrow="About CleanKarachi" title="One ecosystem for a cleaner, cooler Karachi" text="CleanKarachi connects citizens, waste collection teams, municipal authorities, environmental organizations and volunteers in a single platform — from the first garbage report to verified resolution, recycling, air quality and urban cooling." />
    <Section eyebrow="Who It Serves" title="Five roles, one shared mission">
      <FeatureGrid items={[
        [faUsers, "Citizens", "Report waste with photos and map pins, track progress, join campaigns and earn verified rewards.", "/register"],
        [faTruckFast, "Collection Teams", "Receive assigned tasks with priorities and instructions, submit before-and-after evidence.", "/waste-management"],
        [faBuildingColumns, "Municipal Authorities", "Review reports, assign teams, verify evidence and monitor environmental analytics.", "/how-it-works"],
        [faSitemap, "Environmental Organizations", "Run verified campaigns, coordinate volunteers and publish impact reports.", "/campaigns"],
        [faShieldHalved, "Super Admin", "Manage users, content, categories, recycling centers and platform settings with audit logs.", "/contact"],
        [faLeaf, "EcoAI", "Environmental guidance for segregation, recycling and awareness — labelled and honest.", "/awareness"],
      ]} />
    </Section>
    <Section eyebrow="Principles" title="Built on verified truth">
      <div className="grid gap-5 md:grid-cols-3">
        {[["No fake statistics", "Every number on this platform is counted from real database records, or shown as unavailable."],
          ["Human verification", "AI assists, but only authorized humans approve reports and verify collection evidence."],
          ["Privacy first", "Private addresses and personal data are never exposed on public maps or pages."]].map(([t, x]) => (
          <div key={t} data-stagger className="card card-hover p-6"><h3 className="font-display text-lg font-bold text-goldbright">{t}</h3><p className="mt-2 text-sm leading-relaxed text-sub">{x}</p></div>
        ))}
      </div>
    </Section>
  </>);
}

export function MissionPage() {
  const goals = ["Make waste reporting easier for every citizen.", "Improve waste collection coordination across Karachi.", "Connect citizens with authorized collection teams.", "Encourage responsible recycling and segregation.", "Support community cleanup campaigns.", "Improve environmental awareness.", "Monitor air quality and urban heat with reliable data.", "Support tree plantation and urban cooling.", "Encourage volunteer participation.", "Make environmental progress measurable and transparent."];
  return (<>
    <PageHero eyebrow="Our Mission" title="Cleaner Streets. Cooler Communities." text="Build a connected digital ecosystem that empowers citizens, waste collection teams, municipal authorities, environmental organizations and communities to reduce waste, improve recycling, monitor environmental conditions, address urban heat and create a cleaner Karachi." />
    <Section eyebrow="Core Objectives" title="Ten goals, one platform">
      <div className="grid gap-4 sm:grid-cols-2">
        {goals.map((g, i) => (
          <div key={g} data-stagger className="card flex items-start gap-4 p-5">
            <span className="font-display flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gold font-extrabold text-ink">{i + 1}</span>
            <p className="pt-2 font-medium text-paper">{g}</p>
          </div>
        ))}
      </div>
      <div className="mt-10 flex flex-wrap gap-4"><Link href="/report-waste" className="btn-gold">Report Waste</Link><Link href="/campaigns" className="btn-ghost">Join a Campaign</Link></div>
    </Section>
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
    <Section>
      <div className="relative mx-auto max-w-3xl">
        <div className="absolute left-5 top-0 h-full w-px bg-line sm:left-1/2" />
        {steps.map(([t, x], i) => (
          <div key={t} data-stagger className={`relative mb-8 flex ${i % 2 ? "sm:justify-end" : ""}`}>
            <div className="card ml-14 w-full p-6 sm:ml-0 sm:w-[46%]">
              <span className="badge badge-gold">Step {i + 1}</span>
              <h3 className="font-display mt-3 text-lg font-bold">{t}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-sub">{x}</p>
            </div>
            <span className="absolute left-5 top-6 h-3 w-3 -translate-x-1/2 rounded-full bg-gold shadow-gold sm:left-1/2" />
          </div>
        ))}
      </div>
      <div className="text-center"><Link href="/report-waste" className="btn-gold">Start Step 1 — Report Waste</Link></div>
    </Section>
  </>);
}

export function ImpactPage() {
  return (<>
    <PageHero eyebrow="Environmental Impact" title="Progress you can verify" text="Impact on CleanKarachi means resolved reports, verified attendance, measured waste quantities and verified trees — counted from real records, never estimated for show." />
    <Section eyebrow="Live Impact" title="Current platform impact"><StatsRow /></Section>
    <Section eyebrow="How Impact Is Counted" title="Verified, or it does not count">
      <FeatureGrid items={[
        [faShieldHalved, "Verified Resolutions", "A report counts as resolved only after authority verification of collection evidence.", "/live-map"],
        [faAward, "Verified Contributions", "Points and badges are awarded server-side once per verified action.", "/community"],
        [faTree, "Verified Trees", "Tree counts rise only after authority verification of plantation initiatives.", "/tree-plantation"],
        [faRecycle, "Measured Waste", "Collection teams record actual kilograms collected and disposal information.", "/waste-management"],
        [faWind, "Real Readings", "Air quality and heat values come from Open-Meteo with attribution.", "/air-quality"],
        [faMapLocationDot, "Transparent Map", "See where reports, campaigns and initiatives actually are.", "/live-map"],
      ]} />
    </Section>
  </>);
}
