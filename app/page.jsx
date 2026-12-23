"use client";
import Link from "next/link";
import dynamic from "next/dynamic";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faTrash, faMapLocationDot, faCamera, faClipboardCheck, faTruckFast, faCircleCheck, faRecycle, faTree, faWind, faTemperatureHalf, faLeaf, faUsers, faHandHoldingHeart, faAward, faShieldHalved, faChartLine, faSeedling, faSun, faBottleWater } from "@fortawesome/free-solid-svg-icons";
import { Section, StatsRow, CampaignCards, FaqAccordion, EnvSummary, FeatureGrid } from "@/components/public";
import { Reveal, WordReveal } from "@/components/motion";
import { useFetch, SkeletonCards, StatusBadge, EmptyState } from "@/components/ui";

const MapView = dynamic(() => import("@/components/map").then((m) => m.MapView), { ssr: false, loading: () => <div className="skeleton h-[420px]" /> });

function MapPreview() {
  const { data, loading } = useFetch("/api/reports?limit=50");
  if (loading) return <div className="skeleton h-[420px]" />;
  const markers = (data?.items || []).filter((r) => r.lat).map((r) => ({ id: r._id, lat: r.lat, lng: r.lng, title: `${r.reportId} — ${r.title}`, sub: `${r.area} · ${r.status}`, kind: "report" }));
  return (
    <div>
      <MapView markers={markers} height={420} />
      <p className="mt-3 text-sm text-mute">{markers.length} report locations from the live database. <Link href="/live-map" className="font-semibold text-gold hover:text-goldbright">Open the full Live Garbage Map →</Link></p>
    </div>
  );
}

function VerifiedContributions() {
  const { data, loading } = useFetch("/api/leaderboard");
  if (loading) return <SkeletonCards />;
  if (!data?.items?.length) return <EmptyState icon={faAward} title="No verified contributions yet" text="Reward points appear here only after verified resolutions and campaign attendance. Be the first contributor." action={<Link href="/report-waste" className="btn-gold mt-5">Report Waste</Link>} />;
  return (
    <div className="mx-auto max-w-2xl overflow-hidden rounded-2xl border border-line">
      {data.items.slice(0, 8).map((u, i) => (
        <div key={i} className="flex items-center gap-4 border-b border-line bg-card px-5 py-3.5 last:border-0">
          <span className={`font-display flex h-9 w-9 items-center justify-center rounded-full font-extrabold ${i === 0 ? "bg-gold text-ink" : "border border-line text-gold"}`}>{i + 1}</span>
          <span className="flex-1 font-semibold">{u.name}<span className="block text-xs font-normal text-mute">{u.area}</span></span>
          <span className="badge badge-gold">{u.points} pts</span>
        </div>
      ))}
    </div>
  );
}

export default function Home() {
  return (
    <>
      {/* HERO */}
      <div className="relative overflow-hidden border-b border-line">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(214,173,85,0.16),transparent_55%)]" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-20 sm:px-6 lg:grid-cols-2 lg:py-28">
          <div>
            <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-gold/40 bg-gold/10 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.2em] text-goldbright">
              <FontAwesomeIcon icon={faLeaf} /> Clean &amp; Cool Karachi
            </p>
            <h1 className="font-display text-4xl font-extrabold leading-[1.08] sm:text-5xl lg:text-6xl">
              <WordReveal text="Together, Let's Make Karachi" /> <span className="text-gold"><WordReveal text="Cleaner & Cooler." /></span>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-sub">One connected platform empowering communities to report waste, improve recycling, support greener neighborhoods, and build a healthier Karachi.</p>
            <div className="mt-9 flex flex-wrap gap-4">
              <Link href="/report-waste" className="btn-gold text-base"><FontAwesomeIcon icon={faTrash} /> Report Waste</Link>
              <Link href="/live-map" className="btn-ghost text-base"><FontAwesomeIcon icon={faMapLocationDot} /> Explore Live Map</Link>
            </div>
            <div className="mt-10 flex flex-wrap gap-x-8 gap-y-3 text-sm text-sub">
              <span><FontAwesomeIcon icon={faShieldHalved} className="mr-2 text-gold" />Authority-verified resolutions</span>
              <span><FontAwesomeIcon icon={faChartLine} className="mr-2 text-gold" />Real database statistics</span>
              <span><FontAwesomeIcon icon={faWind} className="mr-2 text-gold" />Live air &amp; heat data</span>
            </div>
          </div>
          <Reveal>
            <div className="card overflow-hidden p-2 shadow-card">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/hero-karachi.jpg" alt="Karachi city skyline at golden hour" className="h-[420px] w-full rounded-xl object-cover" loading="eager" />
              <div className="flex items-center justify-between px-4 py-3 text-sm">
                <span className="font-semibold">Karachi, Pakistan</span>
                <span className="badge badge-gold">Cleaner Streets. Cooler Communities.</span>
              </div>
            </div>
          </Reveal>
        </div>
      </div>

      <Section eyebrow="Environmental Impact" title="Measured progress, not invented numbers" text="Every figure below is counted live from the CleanKarachi database. If data is unavailable, we show an empty state instead of fake statistics.">
        <StatsRow />
      </Section>

      <Section id="features" eyebrow="How It Works" title="From report to verified resolution" text="A transparent lifecycle where citizens report, authorities verify, collection teams act, and evidence decides resolution — never AI, never guesswork.">
        <FeatureGrid items={[
          [faCamera, "1. Citizen Reports", "Pin the location, add photos, choose a category. EcoAI suggests the category and warns about nearby duplicates.", "/report-waste"],
          [faClipboardCheck, "2. Authority Reviews", "Municipal officers review, approve or reject with a reason, then assign an authorized collection team.", "/how-it-works"],
          [faTruckFast, "3. Team Collects", "The team starts the task, clears the site, records quantity and disposal, and submits before-and-after evidence.", "/waste-management"],
          [faCircleCheck, "4. Verified Resolution", "Authority verifies evidence before anything is marked Resolved. The citizen is notified and earns reward points.", "/impact"],
          [faMapLocationDot, "Live Environmental Map", "Reports, campaigns, verified recycling centers and green initiatives on one Karachi map.", "/live-map"],
          [faLeaf, "EcoAI Assistant", "Segregation guidance, recycling help and report support — clearly labelled, never fabricating measurements.", "/awareness"],
        ]} />
      </Section>

      <div className="border-y border-line bg-ink2">
        <Section eyebrow="Smart Waste Reporting" title="Report garbage in under a minute" text="Nine report categories, map pin picking, photo evidence, duplicate warnings and a unique report ID with a full status timeline.">
          <div className="grid items-center gap-8 lg:grid-cols-2">
            <div className="space-y-4">
              {["Garbage piles, overflowing bins, illegal dumping and more", "AI category suggestion from your description", "Possible duplicate warning before you submit", "Track Submitted → Assigned → Resolved in your dashboard"].map((t) => (
                <p key={t} className="flex gap-3 text-sub"><FontAwesomeIcon icon={faCircleCheck} className="mt-1 text-gold" />{t}</p>
              ))}
              <Link href="/report-waste" className="btn-gold mt-2"><FontAwesomeIcon icon={faTrash} /> Start a Report</Link>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/cleanup.jpg" alt="Community cleanup volunteers collecting waste" className="h-80 w-full rounded-2xl border border-line object-cover" loading="lazy" />
          </div>
        </Section>
      </div>

      <Section eyebrow="Live Garbage Map" title="See Karachi's environmental pulse" text="Real report locations from the database, with category, status and date filters on the full map.">
        <MapPreview />
      </Section>

      <Section eyebrow="Waste Management" title="Connected collection, end to end" text="Waste categories, collection requests, scheduling, task assignment, measured quantities and disposal records — one workforce system.">
        <FeatureGrid items={[
          [faTruckFast, "Collection Workforce", "Authorized teams with priorities, instructions, evidence uploads and performance analytics.", "/waste-management"],
          [faRecycle, "Recycling & Segregation", "Material-by-material guides for plastic, organic, paper, glass, metal and e-waste.", "/recycling-guide"],
          [faBottleWater, "Segregation at Source", "Simple home segregation that makes collection faster and recycling possible.", "/segregation-guide"],
        ]} />
      </Section>

      <div className="border-y border-line bg-ink2">
        <Section eyebrow="Cleanup Campaigns" title="Latest community campaigns" text="Neighborhood cleanups, beach drives, plantation days and recycling walks — register and earn verified contribution points.">
          <CampaignCards limit={3} />
          <div className="mt-8 text-center"><Link href="/campaigns" className="btn-ghost">View All Campaigns</Link></div>
        </Section>
      </div>

      <Section eyebrow="Urban Cooling" title="A cooler Karachi is a healthier Karachi" text="Tree plantation, green spaces and community cooling initiatives with verified progress tracking.">
        <FeatureGrid items={[
          [faTree, "Tree Plantation", "Plantation campaigns with registration, photo evidence and verified tree counts.", "/tree-plantation"],
          [faSeedling, "Green Initiatives", "A directory of verified greening projects across Karachi neighborhoods.", "/urban-cooling"],
          [faSun, "Heat Awareness", "Live temperature, heat safety guidance and cooling recommendations.", "/heat-monitoring"],
        ]} />
      </Section>

      <Section eyebrow="Air Quality & Heat" title="Live environmental conditions" text="Real Open-Meteo readings for Karachi with source attribution and update time. Unavailable data is shown honestly — never invented.">
        <EnvSummary />
        <div className="mt-8 flex flex-wrap gap-4">
          <Link href="/air-quality" className="btn-ghost"><FontAwesomeIcon icon={faWind} /> Air Quality Details</Link>
          <Link href="/heat-monitoring" className="btn-ghost"><FontAwesomeIcon icon={faTemperatureHalf} /> Heat Monitoring</Link>
        </div>
      </Section>

      <div className="border-y border-line bg-ink2">
        <Section eyebrow="EcoAI" title="Meet EcoAI, your environmental assistant" text="Ask about segregation, recycling, reporting or campaigns using the EcoAI button. AI guidance is labelled, rate-limited, and never replaces authority verification.">
          <div className="card mx-auto max-w-2xl p-6">
            <p className="text-sm text-mute">Try asking EcoAI:</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {["How do I recycle plastic?", "How do I report garbage?", "What goes in organic waste?", "How do reward points work?"].map((q) => <span key={q} className="badge badge-gold !px-3 !py-1.5 !text-xs">{q}</span>)}
            </div>
            <p className="mt-4 text-sm leading-relaxed text-sub">EcoAI never fabricates AQI or weather values, never approves complaints, and never marks reports resolved.</p>
          </div>
        </Section>
      </div>

      <Section eyebrow="Community" title="Citizens, teams and organizations — together" text="Announcements, awareness content, badges, leaderboards and monthly contribution summaries powered by verified actions only.">
        <FeatureGrid items={[
          [faUsers, "Community Participation", "Join neighbors improving your street, park and coastline.", "/community"],
          [faHandHoldingHeart, "Volunteer", "Register your skills and join cleanup and plantation campaigns.", "/volunteer"],
          [faAward, "Rewards & Badges", "Points only for verified contributions, recorded server-side with full history.", "/community"],
        ]} />
      </Section>

      <Section eyebrow="Verified Contributions" title="Community leaderboard" text="Ranked by verified reward points. Duplicate claims are impossible — every award is recorded once.">
        <VerifiedContributions />
      </Section>

      <div className="border-t border-line bg-ink2">
        <Section eyebrow="FAQ" title="Frequently asked questions">
          <FaqAccordion limit={5} />
          <div className="mt-8 text-center"><Link href="/faq" className="btn-ghost">All Questions</Link></div>
        </Section>
      </div>

      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
        <Reveal>
          <div className="card relative overflow-hidden p-10 text-center sm:p-14">
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(214,173,85,0.14),transparent_65%)]" />
            <div className="relative">
              <h2 className="font-display mx-auto max-w-2xl text-3xl font-extrabold sm:text-4xl">Your street can be cleaner by this weekend.</h2>
              <p className="mx-auto mt-4 max-w-xl text-sub">Report waste, join a campaign, or register your organization. Every verified action moves Karachi forward.</p>
              <div className="mt-8 flex flex-wrap justify-center gap-4">
                <Link href="/register" className="btn-gold">Create Free Account</Link>
                <Link href="/campaigns" className="btn-ghost">Join a Campaign</Link>
              </div>
            </div>
          </div>
        </Reveal>
      </section>
    </>
  );
}
