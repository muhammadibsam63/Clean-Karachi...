"use client";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faTrash, faMapLocationDot, faCamera, faClipboardCheck, faTruckFast, faCircleCheck,
  faWind, faTemperatureHalf, faLeaf, faUsers, faHandHoldingHeart, faAward, faShieldHalved,
  faChartLine, faArrowRight, faArrowDown, faDumpster, faBan, faBottleWater, faRoadBarrier,
  faTrowelBricks, faBroom, faCity, faTriangleExclamation, faRobot, faPaperPlane, faRecycle,
  faTree, faSeedling, faLocationDot, faDroplet, faCalendarDays,
} from "@fortawesome/free-solid-svg-icons";
import { Section, StatsRow, CampaignCards, EnvSummary } from "@/components/public";
import { Reveal, SplitLines, Magnetic, CountUp, Parallax } from "@/components/motion";
import { useFetch, SkeletonCards, EmptyState } from "@/components/ui";
import { REPORT_CATEGORIES } from "@/lib/constants";

/* CLEAN KARACHI — ONYX GOLD homepage (STREAM A), 13 sections.
   All data is live (/api/stats, /api/reports, /api/campaigns,
   /api/environment, /api/leaderboard) — no invented numbers. */

const MapView = dynamic(() => import("@/components/map").then((m) => m.MapView), {
  ssr: false,
  loading: () => <div className="skeleton h-[460px]" />,
});

/* Hover light-follow: sets --mx/--my for the .spotlight gold radial. */
const spot = (e) => {
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
  e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
};

/* ============================== HERO SKYLINE ============================== */
// Deterministic pseudo-random so SSR/CSR markup matches.
const seeded = (n) => {
  let x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const BACK = [
  [0, 210, 64], [58, 300, 52], [104, 170, 70], [168, 340, 46], [208, 240, 78], [280, 390, 40],
  [314, 200, 66], [374, 320, 54], [422, 260, 72], [488, 370, 44], [526, 220, 68], [588, 300, 52],
];
const FRONT = [
  [18, 150, 84], [96, 250, 64], [154, 120, 96], [244, 290, 58], [296, 180, 88],
  [378, 320, 52], [424, 160, 92], [510, 240, 66], [570, 140, 70],
];
const FAR = [
  [8, 380, 34], [86, 460, 28], [150, 330, 40], [228, 440, 30], [300, 360, 36],
  [368, 480, 26], [432, 350, 38], [500, 430, 30], [566, 370, 34],
];
const POINTS = [[120, 150], [268, 96], [402, 180], [540, 110], [330, 300], [180, 330]];

function Windows({ x, h, w, seedBase, lit }) {
  const cols = Math.max(2, Math.floor(w / 13));
  const rows = Math.max(3, Math.floor(h / 26));
  const cells = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const s = seeded(seedBase + r * 31 + c * 7);
      if (s < 0.4) continue;
      cells.push(
        <rect key={`${r}-${c}`} x={x + 8 + c * ((w - 14) / cols)} y={560 - h + 14 + r * ((h - 26) / rows)}
          width="5" height="6.5" fill={s > 0.86 ? "#F4D184" : "#D6AD55"}
          className="twinkle" style={{ animationDelay: `${(s * 3.2).toFixed(2)}s`, opacity: lit }} />
      );
    }
  }
  return <g>{cells}</g>;
}

function Skyline() {
  return (
    <svg viewBox="0 0 640 560" className="h-full w-full" role="img"
      aria-label="Stylised Karachi skyline with live environmental monitoring points">
      <defs>
        <linearGradient id="skyFade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#D6AD55" stopOpacity="0.14" />
          <stop offset="60%" stopColor="#D6AD55" stopOpacity="0.02" />
          <stop offset="100%" stopColor="#050505" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="groundFade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#D6AD55" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#050505" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect x="0" y="0" width="640" height="560" fill="url(#skyFade)" />
      {/* monitoring rings */}
      <g className="spin-slow" opacity="0.55">
        <circle cx="402" cy="180" r="118" fill="none" stroke="rgba(214,173,85,.28)" strokeDasharray="3 9" />
        <circle cx="402" cy="180" r="76" fill="none" stroke="rgba(214,173,85,.18)" strokeDasharray="2 7" />
      </g>
      <circle cx="120" cy="150" r="52" fill="none" stroke="rgba(214,173,85,.16)" strokeDasharray="3 8" />
      <g className="ring-rotate-rev" opacity="0.6">
        <circle cx="120" cy="150" r="72" fill="none" stroke="rgba(214,173,85,.2)" strokeDasharray="2 10" />
        <circle cx="120" cy="78" r="3" fill="#F4D184" />
      </g>
      <g className="ring-rotate" opacity="0.55">
        <circle cx="540" cy="110" r="58" fill="none" stroke="rgba(214,173,85,.22)" strokeDasharray="3 8" />
        <circle cx="598" cy="110" r="2.6" fill="#F4D184" />
      </g>
      {/* dust / star field */}
      {Array.from({ length: 42 }, (_, i) => (
        <circle key={`st${i}`} cx={seeded(i * 17 + 3) * 640} cy={seeded(i * 29 + 9) * 300}
          r={seeded(i * 7) > 0.8 ? 1.6 : 1} fill="#F4D184" className="twinkle"
          style={{ animationDelay: `${(seeded(i * 13) * 3).toFixed(2)}s` }} opacity="0.7" />
      ))}
      {/* far silhouette layer (deepest parallax) */}
      <g data-layer="0.16" opacity="0.55">
        {FAR.map(([x, h, w], i) => (
          <g key={`far${i}`}>
            <rect x={x} y={560 - h} width={w} height={h} fill="#0c0c0c" stroke="rgba(214,173,85,.08)" />
            <Windows x={x} h={h} w={w} seedBase={900 + i * 71} lit={0.28} />
          </g>
        ))}
      </g>
      {/* back layer */}
      <g data-layer="0.4">
        {BACK.map(([x, h, w], i) => (
          <g key={`b${i}`}>
            <rect x={x} y={560 - h} width={w} height={h} fill="#111111" stroke="rgba(214,173,85,.13)" />
            <Windows x={x} h={h} w={w} seedBase={i * 101} lit={0.5} />
          </g>
        ))}
      </g>
      {/* curved gold data streams with travelling pulses */}
      <path d="M120 150 C 210 52, 320 58, 402 180 C 452 254, 500 190, 540 110" fill="none"
        stroke="rgba(244,209,132,.75)" strokeWidth="1.6" className="data-stream" />
      <path d="M180 330 C 250 250, 300 380, 402 180 C 460 70, 520 70, 540 110" fill="none"
        stroke="rgba(214,173,85,.5)" strokeWidth="1.2" className="data-stream-rev" />
      <path d="M268 96 C 300 200, 300 250, 330 300" fill="none"
        stroke="rgba(244,209,132,.55)" strokeWidth="1.2" className="data-stream-slow" />
      {/* vertical sensor drops to street level */}
      {POINTS.map(([cx, cy], i) => (
        <line key={`drop${i}`} x1={cx} y1={cy + 12} x2={cx} y2="556"
          stroke="rgba(214,173,85,.28)" strokeWidth="1" className="data-stream-slow" />
      ))}
      {/* data network */}
      <path d="M120 150 L268 96 L402 180 L540 110 M268 96 L330 300 L180 330 L120 150 M402 180 L330 300"
        fill="none" stroke="rgba(214,173,85,.4)" strokeWidth="1" strokeDasharray="4 5" className="draw-line" style={{ "--dash": 1400 }} />
      {/* front layer */}
      <g data-layer="1">
        {FRONT.map(([x, h, w], i) => (
          <g key={`f${i}`}>
            <rect x={x} y={560 - h} width={w} height={h} fill="#080808" stroke="rgba(214,173,85,.3)" />
            <rect x={x} y={560 - h} width={w} height="2" fill="#D6AD55" opacity="0.75" />
            {i % 3 === 1 && <line x1={x + w / 2} y1={560 - h} x2={x + w / 2} y2={560 - h - 34} stroke="rgba(214,173,85,.55)" />}
            {i % 3 === 1 && <circle cx={x + w / 2} cy={560 - h - 38} r="3" fill="#F4D184" className="twinkle" />}
            <Windows x={x} h={h} w={w} seedBase={500 + i * 131} lit={0.95} />
          </g>
        ))}
      </g>
      {/* gold data points */}
      {POINTS.map(([cx, cy], i) => (
        <g key={`p${i}`}>
          <circle cx={cx} cy={cy} r="10" fill="none" stroke="rgba(214,173,85,.65)" className="data-ring" style={{ animationDelay: `${i * 0.55}s` }} />
          <circle cx={cx} cy={cy} r="3.4" fill="#F4D184" />
          <circle cx={cx} cy={cy} r="7" fill="none" stroke="rgba(244,209,132,.5)" />
        </g>
      ))}
      {/* floating geometry */}
      <g className="float-y" opacity="0.8">
        <rect x="556" y="196" width="13" height="13" fill="none" stroke="#D6AD55" transform="rotate(45 562 202)" />
        <rect x="66" y="252" width="9" height="9" fill="none" stroke="rgba(214,173,85,.6)" transform="rotate(45 70 256)" />
        <path d="M470 60 l10 18 h-20 Z" fill="none" stroke="rgba(214,173,85,.55)" />
      </g>
      {/* ground */}
      {FRONT.map(([x, , w], i) => (
        <line key={`refl${i}`} x1={x + w / 2} y1="534" x2={x + w / 2} y2="557"
          stroke="rgba(244,209,132,.35)" strokeWidth="2" className="twinkle"
          style={{ animationDelay: `${(i * 0.4).toFixed(2)}s` }} />
      ))}
      <ellipse cx="320" cy="556" rx="300" ry="10" fill="rgba(214,173,85,.1)" />
      <rect x="0" y="558" width="640" height="2" fill="#D6AD55" opacity="0.8" />
      <rect x="0" y="560" width="640" height="0" fill="url(#groundFade)" />
      <text x="24" y="540" fill="#696969" fontSize="10" letterSpacing="3" fontFamily="Manrope,sans-serif" fontWeight="700">CLIFTON</text>
      <text x="292" y="540" fill="#696969" fontSize="10" letterSpacing="3" fontFamily="Manrope,sans-serif" fontWeight="700">SADDAR</text>
      <text x="508" y="540" fill="#696969" fontSize="10" letterSpacing="3" fontFamily="Manrope,sans-serif" fontWeight="700">GULSHAN</text>
    </svg>
  );
}

function Hero() {
  const ref = useRef(null);
  const { data: stats } = useFetch("/api/stats");
  const { data: env } = useFetch("/api/environment");
  useEffect(() => {
    const root = ref.current;
    if (!root || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let ctx; let cancelled = false;
    const onMove = (e) => {
      const r = root.getBoundingClientRect();
      const dx = (e.clientX - r.left) / r.width - 0.5;
      const dy = (e.clientY - r.top) / r.height - 0.5;
      root.querySelectorAll("[data-parallax]").forEach((el) => {
        const s = parseFloat(el.dataset.parallax || "10");
        el.style.transform = `translate(${dx * s}px, ${dy * s}px)`;
      });
      root.querySelectorAll("[data-layer]").forEach((el) => {
        const s = parseFloat(el.dataset.layer || "0") * 16;
        el.style.transform = `translate(${dx * s}px, ${dy * s * 0.5}px)`;
      });
    };
    (async () => {
      const gsap = (await import("gsap")).default;
      const { ScrollTrigger } = await import("gsap/ScrollTrigger");
      if (cancelled) return;
      gsap.registerPlugin(ScrollTrigger);
      ctx = gsap.context(() => {
        const tl = gsap.timeline({ defaults: { ease: "power3.out" }, delay: 0.1 });
        // Safety: never leave hero content hidden if rAF is throttled.
        setTimeout(() => { tl.progress(1); root.querySelectorAll("[data-hero]").forEach((el) => { el.style.opacity = ""; el.style.clipPath = ""; }); }, 2800);
        tl
          .fromTo("[data-hero='eyebrow']", { opacity: 0, x: -28 }, { opacity: 1, x: 0, duration: 0.8 })
          .fromTo("[data-hero='sub']", { opacity: 0, y: 26 }, { opacity: 1, y: 0, duration: 0.85 }, "-=0.35")
          .fromTo("[data-hero='cta'] > *", { opacity: 0, y: 22 }, { opacity: 1, y: 0, duration: 0.7, stagger: 0.12 }, "-=0.5")
          .fromTo("[data-hero='trust'] > *", { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.6, stagger: 0.09 }, "-=0.4")
          .fromTo("[data-hero='skyline']", { opacity: 0, clipPath: "inset(0 0 0 100%)" },
            { opacity: 1, clipPath: "inset(0 0 0 0%)", duration: 1.25, ease: "power4.out" }, 0.25);
        gsap.to("[data-hero='skyline-inner']", {
          y: 54, ease: "none",
          scrollTrigger: { trigger: root, start: "top top", end: "bottom top", scrub: 0.7 },
        });
        gsap.to("[data-hero='copy']", {
          y: -36, opacity: 0.25, ease: "none",
          scrollTrigger: { trigger: root, start: "top top", end: "bottom top", scrub: 0.7 },
        });
      }, root);
      if (window.matchMedia("(pointer: fine)").matches) root.addEventListener("mousemove", onMove);
    })();
    return () => { cancelled = true; ctx?.revert(); root.removeEventListener("mousemove", onMove); };
  }, []);

  return (
    <section ref={ref} className="noise relative overflow-hidden border-b border-line bg-ink">
      <div className="grid-bg grid-bg-moving pointer-events-none absolute inset-0" aria-hidden="true" />
      <div className="gold-glow pointer-events-none absolute -top-24 right-0 h-[520px] w-[820px] max-w-[95vw]" aria-hidden="true" />
      <div className="grid-bg-fine pointer-events-none absolute inset-0 opacity-50" aria-hidden="true" />
      <div className="sweep-overlay pointer-events-none absolute inset-0" aria-hidden="true" />
      <span className="font-display ghost-word pointer-events-none absolute -right-4 top-6 hidden select-none text-[11rem] font-bold uppercase leading-none opacity-60 xl:block" aria-hidden="true">CK—24</span>
      <div className="relative mx-auto grid max-w-site items-center gap-12 px-4 pb-16 pt-14 sm:px-6 lg:min-h-[calc(100svh-72px)] lg:grid-cols-12 lg:gap-6 lg:px-10 lg:pb-20 lg:pt-10">
        <div data-hero="copy" className="relative z-10 lg:col-span-7">
          <p data-hero="eyebrow" className="eyebrow">
            <FontAwesomeIcon icon={faLeaf} className="text-[11px]" /> CleanKarachi — Clean &amp; Cool
          </p>
          <h1 className="font-display mt-7 text-[clamp(2.45rem,12vw,4.5rem)] font-bold uppercase leading-[0.94] tracking-tight text-paper lg:text-[4.6rem] xl:text-[5.6rem]">
            <SplitLines delay={0.2} lines={[
              "Reimagining",
              <span key="l2">a <span className="text-metallic-sweep">Cleaner</span></span>,
              <span key="l3"><span className="text-metallic-sweep">Karachi.</span><span className="hero-underline mt-3 w-[74%]" aria-hidden="true" /></span>,
            ]} />
          </h1>
          <p data-hero="sub" className="mt-8 max-w-xl text-lg leading-relaxed text-sub">
            Technology, communities, and collective action working together to build a cleaner,
            smarter, more sustainable Karachi.
          </p>
          <div data-hero="cta" className="mt-10 flex flex-wrap items-center gap-4">
            <Magnetic>
              <Link href="/report-waste" className="btn-gold btn-shine !px-8 !py-4 text-base">
                <FontAwesomeIcon icon={faTrash} /> Report an Issue
              </Link>
            </Magnetic>
            <Magnetic>
              <Link href="/live-map" className="btn-ghost !px-8 !py-4 text-base">
                <FontAwesomeIcon icon={faMapLocationDot} /> Discover the City
              </Link>
            </Magnetic>
          </div>
          <div data-hero="trust" className="mt-12 grid grid-cols-1 gap-3 border-t border-line pt-6 min-[480px]:grid-cols-3">
            {[[faShieldHalved, "Authority-verified", "resolutions"], [faChartLine, "Real database", "statistics"], [faWind, "Live air & heat", "data"]].map(([icon, a, b]) => (
              <span key={a} className="spotlight border-sweep flex items-center gap-3 border border-line bg-surface/60 px-3.5 py-3" onMouseMove={spot}>
                <span className="flex h-9 w-9 shrink-0 items-center justify-center border border-gold/40 bg-gold/[0.07] text-gold"><FontAwesomeIcon icon={icon} /></span>
                <span className="text-[12px] font-semibold leading-tight text-sub">{a}<span className="block text-paper">{b}</span></span>
              </span>
            ))}
          </div>
        </div>

        <div data-hero="skyline" className="relative lg:col-span-5">
          <div data-hero="skyline-inner" className="corner-frame relative border border-line bg-ink2/60">
            <div data-parallax="8" className="transition-transform duration-300 ease-out">
              <div className="h-[340px] sm:h-[440px] lg:h-[560px]">
                <Skyline />
              </div>
            </div>
            <div data-parallax="18" className="glass absolute left-4 top-4 px-3.5 py-2.5 transition-transform duration-300 ease-out">
              <p className="flex items-center gap-2 font-manrope text-[10px] font-extrabold uppercase tracking-[0.24em] text-goldbright">
                <span className="live-dot h-1.5 w-1.5 rounded-full bg-goldbright" /> Live environmental map
              </p>
            </div>
            {stats && (
              <div data-parallax="-16" className="glass chip-float absolute left-4 top-16 hidden max-w-[190px] px-3.5 py-2.5 transition-transform duration-300 ease-out min-[480px]:block">
                <p className="font-display text-xl font-bold leading-none text-paper"><CountUp value={stats.resolved} /><span className="text-gold"> / </span><CountUp value={stats.totalReports} /></p>
                <p className="mt-1 font-manrope text-[9px] font-extrabold uppercase tracking-[0.22em] text-gold">Reports resolved · live DB</p>
              </div>
            )}
            {env?.available && env.usAqi != null ? (
              <div data-parallax="-14" className="glass chip-float-alt absolute bottom-5 right-4 max-w-[210px] px-3.5 py-2.5 transition-transform duration-300 ease-out">
                <p className="font-display text-xl font-bold leading-none text-paper">AQI {env.usAqi}{env.temperature != null && <span className="ml-2 text-base text-goldbright">{env.temperature}°C</span>}</p>
                <p className="mt-1 font-manrope text-[9px] font-extrabold uppercase tracking-[0.22em] text-sub">Karachi air · <span className="text-goldbright">live reading</span></p>
              </div>
            ) : (
              <div data-parallax="-14" className="glass absolute bottom-5 right-4 max-w-[210px] px-3.5 py-2.5 transition-transform duration-300 ease-out">
                <p className="font-manrope text-[10px] font-extrabold uppercase tracking-[0.24em] text-sub">
                  AQI · Heat · Reports — <span className="text-goldbright">monitored live</span>
                </p>
              </div>
            )}
            {stats && (
              <div data-parallax="12" className="glass chip-float absolute bottom-5 left-4 hidden px-3.5 py-2.5 transition-transform duration-300 ease-out sm:block" style={{ animationDelay: "-3s" }}>
                <p className="font-display text-xl font-bold leading-none text-goldbright"><CountUp value={stats.resolutionRate} suffix="%" /></p>
                <p className="mt-1 font-manrope text-[9px] font-extrabold uppercase tracking-[0.22em] text-sub">Resolution rate</p>
              </div>
            )}
          </div>
          <p className="mt-4 flex items-center justify-between text-[10px] font-bold uppercase tracking-[0.32em] text-mute">
            <span>24.8607° N — 67.0011° E</span>
            <span className="hidden sm:inline">Karachi, Pakistan</span>
          </p>
        </div>
      </div>
      <div className="relative hidden justify-center pb-6 lg:flex" aria-hidden="true">
        <span className="flex flex-col items-center gap-2.5 text-[10px] font-bold uppercase tracking-[0.4em] text-mute">
          Scroll <span className="scroll-line" /> <FontAwesomeIcon icon={faArrowDown} className="scroll-hint text-gold" />
        </span>
      </div>
      <div className="marquee relative border-t border-line bg-ink2 py-4" aria-hidden="true">
        <div className="marquee-track font-display text-sm font-bold uppercase tracking-[0.3em] text-sub">
          {[0, 1].map((dup) => (
            <span key={dup} className="flex items-center gap-12">
              {["Report", "Verify", "Respond", "Resolve", "Cleaner Streets", "Cooler Communities", "Recycle", "Plant", "Protect"].map((w) => (
                <span key={w} className="flex items-center gap-12">
                  <span className={w === "Cleaner Streets" || w === "Cooler Communities" ? "text-metallic" : ""}>{w}</span>
                  <span className="text-gold">◆</span>
                </span>
              ))}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}

/* City at a Glance — derived panels from the same live /api/stats.
   Arc = real resolution rate; segments = real report composition. */
function GlanceExtras() {
  const { data } = useFetch("/api/stats");
  if (!data) return null;
  const total = Math.max(1, data.totalReports || 0);
  const resolvedPct = Math.round(((data.resolved || 0) / total) * 100);
  const pendingPct = Math.round(((data.pending || 0) / total) * 100);
  const otherPct = Math.max(0, 100 - resolvedPct - pendingPct);
  const R = 62, ARC = Math.PI * R; // semicircle
  const kpis = [
    [faRecycle, data.wasteCollectedKg, "kg", "Verified waste collected"],
    [faSeedling, data.verifiedTrees, "", "Verified trees planted"],
    [faUsers, data.citizens, "", "Citizens registered"],
    [faMapLocationDot, data.centers, "", "Recycling centers"],
  ];
  return (
    <Reveal className="mt-6">
      <div className="grid overflow-hidden border border-line bg-surface lg:grid-cols-12">
        <div className="spotlight relative flex flex-col items-center justify-center overflow-hidden border-b border-line px-6 py-9 lg:col-span-4 lg:border-b-0 lg:border-r" onMouseMove={spot}>
          <div className="gold-glow pointer-events-none absolute inset-0" aria-hidden="true" />
          <svg viewBox="0 0 160 92" className="relative w-52 max-w-full" role="img" aria-label={`Resolution rate ${data.resolutionRate} percent`}>
            <path d={`M 18 84 A ${R} ${R} 0 0 1 142 84`} fill="none" stroke="rgba(214,173,85,.14)" strokeWidth="7" />
            <path d={`M 18 84 A ${R} ${R} 0 0 1 142 84`} fill="none" stroke="url(#glanceGold)" strokeWidth="7"
              className="arc-draw" style={{ "--len": ARC, "--off": ARC * (1 - Math.min(100, data.resolutionRate || 0) / 100) }} />
            {Array.from({ length: 11 }, (_, i) => {
              const a = Math.PI - (i / 10) * Math.PI;
              return <line key={i} x1={80 + Math.cos(a) * 50} y1={84 - Math.sin(a) * 50} x2={80 + Math.cos(a) * 55} y2={84 - Math.sin(a) * 55} stroke="rgba(244,209,132,.5)" strokeWidth="1" />;
            })}
            <defs><linearGradient id="glanceGold" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#A98239" /><stop offset="60%" stopColor="#D6AD55" /><stop offset="100%" stopColor="#F4D184" />
            </linearGradient></defs>
          </svg>
          <p className="font-display relative -mt-12 text-5xl font-bold leading-none text-paper"><CountUp value={data.resolutionRate} suffix="%" /></p>
          <p className="relative mt-2 font-manrope text-[10px] font-extrabold uppercase tracking-[0.26em] text-gold">Resolution rate · live</p>
        </div>
        <div className="px-6 py-8 sm:px-9 lg:col-span-8">
          <p className="font-manrope text-[11px] font-extrabold uppercase tracking-[0.26em] text-sub">Report composition — {data.totalReports} total</p>
          <div className="mt-4 flex h-3.5 w-full overflow-hidden bg-white/[0.06]" role="img"
            aria-label={`${data.resolved} resolved, ${data.pending} in progress`}>
            <span className="bar-grow h-full bg-gradient-to-r from-metallic to-goldbright" style={{ width: `${resolvedPct}%` }} />
            <span className="bar-grow h-full bg-gold/35" style={{ width: `${pendingPct}%`, animationDelay: ".15s" }} />
            <span className="bar-grow h-full bg-white/15" style={{ width: `${otherPct}%`, animationDelay: ".3s" }} />
          </div>
          <div className="mt-3 flex flex-wrap gap-x-7 gap-y-1.5 text-xs text-sub">
            <span><span className="mr-2 inline-block h-2 w-2 bg-goldbright" />Resolved · {data.resolved}</span>
            <span><span className="mr-2 inline-block h-2 w-2 bg-gold/50" />In progress · {data.pending}</span>
            <span><span className="mr-2 inline-block h-2 w-2 bg-white/25" />Closed other · {Math.max(0, total - (data.resolved || 0) - (data.pending || 0))}</span>
          </div>
          <div className="mt-7 grid grid-cols-2 gap-px border border-line bg-gold/15 xl:grid-cols-4">
            {kpis.map(([icon, value, suffix, label]) => (
              <div key={label} data-stagger className="spotlight group bg-ink2 px-4 py-4" onMouseMove={spot}>
                <FontAwesomeIcon icon={icon} className="text-gold transition duration-500 group-hover:-translate-y-0.5 group-hover:text-goldbright" />
                <p className="font-display mt-2.5 text-2xl font-bold leading-none text-paper"><CountUp value={value} />{suffix && <span className="ml-1 text-sm text-gold">{suffix}</span>}</p>
                <p className="mt-1.5 text-[11px] leading-snug text-mute">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Reveal>
  );
}

/* ============================== MISSION ============================== */
function Mission() {
  const principles = [
    ["Evidence over claims", "Nothing is marked resolved without before-and-after proof verified by an authority."],
    ["Real data, honestly labelled", "Live AQI, heat and database counts — with sources. Unavailable means unavailable, never invented."],
    ["Every citizen counts", "One report from one street can move a whole neighborhood. Points reward verified action only."],
  ];
  return (
    <div className="grid items-center gap-12 lg:grid-cols-12">
      <Reveal className="lg:col-span-6">
        <p className="font-display text-3xl font-bold uppercase leading-[1.08] tracking-tight text-paper sm:text-4xl">
          Karachi does not need another promise. <span className="text-metallic">It needs a system.</span>
        </p>
        <p className="mt-6 max-w-xl leading-relaxed text-sub">
          CleanKarachi connects citizens, collection teams, municipal authorities and environmental
          organizations in one verified workflow — from the first photo of a garbage pile to the
          evidence that proves it is gone.
        </p>
        <div className="mt-9 border-t border-line">
          {principles.map(([t, d], i) => (
            <div key={t} data-stagger className="spotlight group relative flex gap-5 border-b border-line py-5 pl-4 transition-transform duration-500 hover:translate-x-1.5" onMouseMove={spot}>
              <span className="index-num pt-1">{String(i + 1).padStart(2, "0")}</span>
              <div>
                <h3 className="font-display text-lg font-bold uppercase tracking-tight text-paper transition group-hover:text-goldbright">{t}</h3>
                <p className="mt-1.5 max-w-lg text-sm leading-relaxed text-sub">{d}</p>
              </div>
            </div>
          ))}
        </div>
        <Link href="/mission" className="mt-8 inline-flex items-center gap-2 font-manrope text-[12px] font-extrabold uppercase tracking-[0.24em] text-gold transition hover:gap-3.5 hover:text-goldbright">
          Our Mission <FontAwesomeIcon icon={faArrowRight} className="text-[10px]" />
        </Link>
      </Reveal>
      <Reveal variant="clip" className="relative lg:col-span-6">
        <div className="img-frame corner-frame h-[420px] sm:h-[520px]">
          <Parallax speed={56} className="h-full">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/cleanup.jpg" alt="Community cleanup volunteers collecting waste in Karachi"
              className="img-onyx h-[115%] w-full object-cover" loading="lazy" />
          </Parallax>
          <svg viewBox="0 0 200 200" className="spin-slow absolute -right-8 -top-8 z-10 h-44 w-44 opacity-70" aria-hidden="true">
            <circle cx="100" cy="100" r="92" fill="none" stroke="rgba(214,173,85,.5)" strokeDasharray="3 9" />
            <circle cx="100" cy="100" r="62" fill="none" stroke="rgba(214,173,85,.3)" strokeDasharray="2 7" />
            <circle cx="100" cy="8" r="4" fill="#F4D184" />
          </svg>
          <div className="glass chip-float absolute bottom-5 left-5 z-10 max-w-[260px] px-5 py-4">
            <p className="font-manrope text-[10px] font-extrabold uppercase tracking-[0.26em] text-gold">Verified action</p>
            <p className="mt-1.5 text-sm leading-relaxed text-paper">Campaigns, cleanups and plantation — counted only when evidence is approved.</p>
          </div>
        </div>
      </Reveal>
    </div>
  );
}

/* ============================== HOW IT WORKS ============================== */
const STAGES = [
  { icon: faCamera, name: "Report", title: "Citizen Reports", href: "/report-waste",
    text: "Pin the exact location, add photo evidence, choose a category. EcoAI suggests the category and warns about nearby duplicates before you submit.",
    meta: "Unique report ID · status timeline" },
  { icon: faClipboardCheck, name: "Verify", title: "Authority Reviews", href: "/how-it-works",
    text: "Municipal officers review every report, approve or reject with a stated reason, then assign an authorized collection team with priority and instructions.",
    meta: "No silent rejections · reason required" },
  { icon: faTruckFast, name: "Respond", title: "Team Collects", href: "/waste-management",
    text: "The assigned team starts the task, clears the site, records measured quantity and disposal method, and submits before-and-after evidence.",
    meta: "Measured quantities · disposal records" },
  { icon: faCircleCheck, name: "Resolve", title: "Verified Resolution", href: "/impact",
    text: "An authority verifies the evidence before anything is marked Resolved. The citizen is notified and earns reward points for verified action.",
    meta: "Evidence decides · never AI, never guesswork" },
];

function HowItWorks() {
  const sectionRef = useRef(null);
  const trackRef = useRef(null);
  const progressRef = useRef(null);
  const [active, setActive] = useState(0);
  const activeRef = useRef(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let mm; let cancelled = false;
    (async () => {
      const gsap = (await import("gsap")).default;
      const { ScrollTrigger } = await import("gsap/ScrollTrigger");
      if (cancelled) return;
      gsap.registerPlugin(ScrollTrigger);
      mm = gsap.matchMedia();
      mm.add("(min-width: 1024px)", () => {
        const track = trackRef.current;
        const distance = () => Math.max(0, track.scrollWidth - window.innerWidth + 80);
        const tween = gsap.to(track, {
          x: () => -distance(),
          ease: "none",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top top",
            end: () => `+=${distance()}`,
            pin: true,
            scrub: 0.7,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              if (progressRef.current) progressRef.current.style.transform = `scaleX(${self.progress})`;
              const idx = Math.min(3, Math.floor(self.progress * 4));
              if (idx !== activeRef.current) { activeRef.current = idx; setActive(idx); }
            },
          },
        });
        return () => { tween.scrollTrigger?.kill(); tween.kill(); gsap.set(track, { x: 0 }); };
      });
    })();
    return () => { cancelled = true; mm?.revert(); };
  }, []);

  const pick = (i) => { activeRef.current = i; setActive(i); };

  return (
    <section id="features" ref={sectionRef} className="relative scroll-mt-24 overflow-hidden border-y border-line bg-ink2">
      <div className="grid-bg pointer-events-none absolute inset-0 opacity-60" aria-hidden="true" />
      <div className="sweep-overlay pointer-events-none absolute inset-0" aria-hidden="true" />
      <span className="font-display ghost-word pointer-events-none absolute -top-4 right-0 hidden select-none text-[9rem] font-bold uppercase leading-none opacity-50 lg:block" aria-hidden="true">{STAGES[active].name}</span>
      <div className="relative flex flex-col justify-center py-20 lg:min-h-screen lg:py-0">
        <div className="mx-auto w-full max-w-site px-4 sm:px-6 lg:px-10">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="eyebrow">How It Works</p>
              <h2 className="font-display mt-5 text-4xl font-bold uppercase leading-[1.02] tracking-tight text-paper sm:text-5xl lg:text-6xl">
                Report. Verify.<br /><span className="text-metallic">Respond. Resolve.</span>
              </h2>
            </div>
            <div className="flex items-end gap-6">
              <p className="font-display hidden text-6xl font-bold leading-none text-white/10 lg:block" aria-hidden="true">0{active + 1}<span className="text-2xl text-gold/50"> / 04</span></p>
            <p className="max-w-sm text-sm leading-relaxed text-sub">
              A transparent lifecycle where citizens report, authorities verify, collection teams act,
              and evidence decides resolution. <span className="hidden text-mute lg:inline">Keep scrolling — the story moves sideways.</span>
            </p>
            </div>
          </div>
          {/* stage selector + animated connecting line */}
          <div className="relative mt-12">
            <div className="absolute left-0 right-0 top-[22px] h-px bg-white/10" aria-hidden="true" />
            <div ref={progressRef} className="absolute left-0 right-0 top-[22px] h-[2px] origin-left bg-gradient-to-r from-metallic via-gold to-goldbright transition-transform duration-150"
              style={{ transform: `scaleX(${(active + 1) / 4})` }} aria-hidden="true" />
            <div className="relative grid grid-cols-4">
              {STAGES.map((s, i) => (
                <button key={s.name} onClick={() => pick(i)} aria-pressed={active === i}
                  className="group flex flex-col items-center gap-3 text-center">
                  <span className={`flex h-11 w-11 items-center justify-center border transition-all duration-300 ${active === i ? "border-gold bg-gold text-ink shadow-gold" : "border-line bg-ink2 text-gold group-hover:border-gold"}`}>
                    <FontAwesomeIcon icon={s.icon} />
                  </span>
                  <span className={`font-manrope text-[11px] font-extrabold uppercase tracking-[0.26em] transition ${active === i ? "text-goldbright" : "text-mute group-hover:text-sub"}`}>
                    <span className="hidden sm:inline">{String(i + 1).padStart(2, "0")} · </span>{s.name}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-12 overflow-hidden">
          <div ref={trackRef} className="flex flex-col gap-5 px-4 sm:px-6 lg:w-max lg:flex-row lg:gap-6 lg:px-10">
            {STAGES.map((s, i) => (
              <article key={s.name} onClick={() => pick(i)} data-cursor
                className={`spotlight border-sweep group relative flex shrink-0 flex-col justify-between overflow-hidden border p-8 transition-all duration-500 sm:p-10 lg:h-[380px] lg:w-[560px] xl:w-[620px] ${active === i ? "border-gold/60 bg-elevated shadow-gold lg:scale-100" : "border-line bg-surface lg:scale-[0.975] lg:opacity-75"}`} onMouseMove={spot}>
                <span className="font-display pointer-events-none absolute -right-3 -top-7 select-none text-[9rem] font-bold leading-none text-white/[0.04]" aria-hidden="true">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div className="relative">
                  <span className="flex items-center justify-between">
                    <span className="index-num">Stage {String(i + 1).padStart(2, "0")} / 04</span>
                    <span className={`flex h-14 w-14 items-center justify-center border text-xl transition-all duration-500 ${active === i ? "rotate-0 border-gold bg-gold text-ink" : "-rotate-6 border-gold/40 bg-gold/[0.06] text-gold"}`}>
                      <FontAwesomeIcon icon={s.icon} />
                    </span>
                  </span>
                  <h3 className="font-display mt-5 text-3xl font-bold uppercase tracking-tight text-paper sm:text-4xl">{s.title}</h3>
                  <p className="mt-4 max-w-md leading-relaxed text-sub">{s.text}</p>
                </div>
                <div className="relative mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6">
                  <span className="font-manrope text-[11px] font-extrabold uppercase tracking-[0.22em] text-mute">{s.meta}</span>
                  <Link href={s.href} onClick={(e) => e.stopPropagation()}
                    className="inline-flex items-center gap-2 font-manrope text-[12px] font-extrabold uppercase tracking-[0.22em] text-gold transition hover:gap-3.5 hover:text-goldbright">
                    Explore <FontAwesomeIcon icon={faArrowRight} className="text-[10px]" />
                  </Link>
                </div>
                <span className={`absolute bottom-0 left-0 h-[2px] bg-gradient-to-r from-metallic via-gold to-goldbright transition-all duration-700 ${active === i ? "w-full" : "w-0"}`} aria-hidden="true" />
              </article>
            ))}
            <div className="hidden shrink-0 items-center lg:flex lg:w-[300px]">
              <Link href="/report-waste" className="group">
                <span className="font-display block text-3xl font-bold uppercase leading-tight text-paper transition group-hover:text-goldbright">
                  Start<br />stage<br /><span className="text-metallic">one →</span>
                </span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ============================== CATEGORIES ============================== */
const CATEGORY_ICONS = [faTrash, faDumpster, faBan, faBottleWater, faRoadBarrier, faTrowelBricks, faBroom, faCity, faTriangleExclamation];
function Categories() {
  const { data } = useFetch("/api/reports?limit=100");
  const items = data?.items || [];
  const counts = {};
  items.forEach((r) => { if (r.category) counts[r.category] = (counts[r.category] || 0) + 1; });
  return (
    <Reveal>
      <div className="grid grid-cols-1 border border-line min-[480px]:grid-cols-2 lg:grid-cols-3">
        {REPORT_CATEGORIES.map((cat, i) => (
          <Link key={cat} href="/report-waste" data-stagger onMouseMove={spot}
            className="spotlight border-sweep group relative overflow-hidden border-b border-line p-7 transition-colors last:border-b-0 min-[480px]:[&:nth-child(odd)]:border-r lg:[&:nth-child(odd)]:border-r-0 lg:[&:not(:nth-child(3n))]:border-r lg:[&:nth-last-child(-n+3)]:border-b-0">
            <span className="absolute inset-0 origin-bottom scale-y-0 bg-gradient-to-t from-gold/[0.14] to-transparent transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-y-100" aria-hidden="true" />
            <span className="relative flex items-start justify-between">
              <span className="flex h-14 w-14 items-center justify-center border border-gold/35 bg-gold/[0.05] text-2xl text-gold transition-all duration-500 group-hover:-translate-y-1 group-hover:rotate-[-6deg] group-hover:border-gold group-hover:bg-gold group-hover:text-ink">
                <FontAwesomeIcon icon={CATEGORY_ICONS[i] || faTrash} />
              </span>
              <span className="text-right">
                <span className="index-num block">{String(i + 1).padStart(2, "0")}</span>
                {items.length > 0 && (
                  <span className="font-display mt-2 block text-2xl font-bold leading-none text-paper/85 transition group-hover:text-goldbright">
                    {counts[cat] || 0}
                    <span className="mt-1 block font-manrope text-[9px] font-extrabold uppercase tracking-[0.2em] text-mute">in latest {items.length}</span>
                  </span>
                )}
              </span>
            </span>
            <span className="font-display relative mt-8 block text-xl font-bold uppercase leading-tight tracking-tight text-paper transition group-hover:text-goldbright">{cat}</span>
            <span className="relative mt-3 flex items-center gap-2 font-manrope text-[11px] font-extrabold uppercase tracking-[0.24em] text-mute transition group-hover:text-gold">
              Report this <FontAwesomeIcon icon={faArrowRight} className="text-[9px] transition group-hover:translate-x-1.5" />
            </span>
          </Link>
        ))}
      </div>
      <p className="mt-5 text-sm text-mute">
        Nine categories, map pin picking, photo evidence, duplicate warnings and a unique report ID with a full status timeline.
      </p>
    </Reveal>
  );
}

/* ============================== MAP PREVIEW ============================== */
function MapPreview() {
  const { data, loading } = useFetch("/api/reports?limit=50");
  if (loading) return <div className="skeleton h-[460px]" />;
  const markers = (data?.items || []).filter((r) => r.lat).map((r) => ({
    id: r._id, lat: r.lat, lng: r.lng, title: `${r.reportId} — ${r.title}`, sub: `${r.area} · ${r.status}`, kind: "report",
  }));
  const resolvedHere = (data?.items || []).filter((r) => r.lat && r.status === "Resolved").length;
  const areas = new Set((data?.items || []).filter((r) => r.lat && r.area).map((r) => r.area)).size;
  return (
    <Reveal variant="scale">
      <div className="relative">
        <div className="gold-glow pointer-events-none absolute -inset-6" aria-hidden="true" />
        <div className="corner-frame relative overflow-hidden border border-gold/25 shadow-card">
          <MapView markers={markers} height={460} />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[400] h-24 bg-gradient-to-t from-ink/85 to-transparent" aria-hidden="true" />
          <div className="glass pointer-events-none absolute left-4 top-4 z-[500] px-4 py-3">
            <p className="font-display flex items-center gap-2.5 text-2xl font-bold leading-none text-paper">
              <span className="live-dot h-2 w-2 rounded-full bg-goldbright" /><CountUp value={markers.length} />
            </p>
            <p className="mt-1 font-manrope text-[10px] font-extrabold uppercase tracking-[0.24em] text-gold">Live report locations</p>
          </div>
          <div className="pointer-events-none absolute bottom-4 left-4 z-[500] flex max-w-[calc(100%-2rem)] flex-wrap gap-2">
            <span className="glass px-3 py-2 font-manrope text-[10px] font-extrabold uppercase tracking-[0.2em] text-sub"><FontAwesomeIcon icon={faCircleCheck} className="mr-1.5 text-gold" />{resolvedHere} resolved here</span>
            <span className="glass hidden px-3 py-2 font-manrope text-[10px] font-extrabold uppercase tracking-[0.2em] text-sub min-[480px]:block"><FontAwesomeIcon icon={faLocationDot} className="mr-1.5 text-gold" />{areas} areas covered</span>
          </div>
          <span className="glass pointer-events-none absolute bottom-4 right-4 z-[500] hidden px-3 py-2 font-manrope text-[10px] font-extrabold uppercase tracking-[0.2em] text-mute sm:block">24.8607° N · 67.0011° E</span>
        </div>
      </div>
      <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
        <p className="text-sm text-mute">{markers.length} report locations from the live database.</p>
        <Magnetic>
          <Link href="/live-map" className="btn-gold">
            <FontAwesomeIcon icon={faMapLocationDot} /> Open the Full Live Map
          </Link>
        </Magnetic>
      </div>
    </Reveal>
  );
}

/* Campaigns — editorial banner above the live cards; counts are
   summed from the same live campaign records the cards render. */
function CampaignBanner() {
  const { data } = useFetch("/api/campaigns?limit=3");
  const items = data?.items || [];
  const participants = items.reduce((a, c) => a + (c.participants || 0), 0);
  return (
    <Reveal variant="clip" className="group relative mb-6">
      <div className="img-frame corner-frame h-[300px] sm:h-[380px]">
        <Parallax speed={64} className="h-full">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/hero-karachi.jpg" alt="Karachi cityscape — community cleanup campaigns across the city"
            className="img-onyx img-zoom h-[118%] w-full object-cover" loading="lazy" />
        </Parallax>
        <div className="absolute inset-0 z-[1] bg-gradient-to-r from-ink/90 via-ink/45 to-transparent" aria-hidden="true" />
        <div className="absolute bottom-0 left-0 z-10 max-w-xl p-6 sm:p-9">
          <p className="eyebrow">On the ground</p>
          <p className="font-display mt-3 text-3xl font-bold uppercase leading-[1.02] tracking-tight text-paper sm:text-5xl">
            Streets change when <span className="text-metallic-sweep">people show up.</span>
          </p>
          {items.length > 0 && (
            <p className="mt-4 flex flex-wrap gap-2">
              <span className="glass px-3 py-2 font-manrope text-[10px] font-extrabold uppercase tracking-[0.2em] text-sub"><FontAwesomeIcon icon={faCalendarDays} className="mr-1.5 text-gold" />{items.length} featured campaigns</span>
              <span className="glass px-3 py-2 font-manrope text-[10px] font-extrabold uppercase tracking-[0.2em] text-sub"><FontAwesomeIcon icon={faUsers} className="mr-1.5 text-gold" />{participants} registered participants</span>
            </p>
          )}
        </div>
        <span className="font-display ghost-word pointer-events-none absolute right-4 top-3 z-10 hidden select-none text-7xl font-bold uppercase leading-none sm:block" aria-hidden="true">Act</span>
      </div>
    </Reveal>
  );
}

/* Environmental Intelligence — real 24h provider series as gold
   sparklines + an AQI scale marker. Hidden when data is absent. */
function Sparkline({ points, label, unit, icon }) {
  const vals = points.filter((v) => v != null);
  if (vals.length < 2) return null;
  const min = Math.min(...vals), max = Math.max(...vals), range = Math.max(1, max - min);
  const W = 520, H = 110, pad = 8;
  const xy = points.map((v, i) => v == null ? null :
    [pad + (i / (points.length - 1)) * (W - pad * 2), H - pad - ((v - min) / range) * (H - pad * 2)]).filter(Boolean);
  const line = xy.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  const last = xy[xy.length - 1];
  return (
    <div className="spotlight border-sweep border border-line bg-surface px-5 py-5 sm:px-6" onMouseMove={spot}>
      <div className="flex items-baseline justify-between gap-3">
        <p className="font-manrope text-[11px] font-extrabold uppercase tracking-[0.24em] text-sub">
          <FontAwesomeIcon icon={icon} className="mr-2 text-gold" />{label} · last 24h
        </p>
        <p className="text-xs text-mute">min {min}{unit} · max {max}{unit}</p>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="mt-3 w-full" role="img" aria-label={`${label} over the last 24 hours, from ${min} to ${max} ${unit}`}>
        <defs><linearGradient id={`spark-${label.replace(/\s+/g, "-")}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="rgba(214,173,85,.32)" /><stop offset="100%" stopColor="rgba(214,173,85,0)" />
        </linearGradient></defs>
        {[0.25, 0.5, 0.75].map((f) => <line key={f} x1="0" x2={W} y1={H * f} y2={H * f} stroke="rgba(214,173,85,.09)" />)}
        <polygon points={`${pad},${H} ${line} ${W - pad},${H}`} fill={`url(#spark-${label.replace(/\s+/g, "-")})`} />
        <polyline points={line} fill="none" stroke="#F4D184" strokeWidth="2" className="spark-draw" />
        <circle cx={last[0]} cy={last[1]} r="9" fill="none" stroke="rgba(214,173,85,.7)" className="data-ring" />
        <circle cx={last[0]} cy={last[1]} r="3.2" fill="#F4D184" />
      </svg>
    </div>
  );
}

function EnvExtras() {
  const { data } = useFetch("/api/environment");
  if (!data?.available) return null;
  const aqiPct = data.usAqi == null ? null : Math.min(100, (data.usAqi / 300) * 100);
  return (
    <Reveal className="mt-6">
      {aqiPct != null && (
        <div className="border border-line bg-surface px-5 py-5 sm:px-6">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <p className="font-manrope text-[11px] font-extrabold uppercase tracking-[0.24em] text-sub">Where Karachi sits on the US AQI scale</p>
            <p className="font-display text-xl font-bold text-goldbright">{data.usAqi}<span className="ml-1 text-xs font-medium text-mute">/ 300+</span></p>
          </div>
          <div className="relative mt-5 h-2.5 bg-gradient-to-r from-gold/15 via-gold/55 to-goldbright" role="img" aria-label={`US AQI ${data.usAqi} on a 0 to 300 scale`}>
            {[50, 100, 150, 200].map((t) => <span key={t} className="absolute top-0 h-full w-px bg-ink/70" style={{ left: `${(t / 300) * 100}%` }} aria-hidden="true" />)}
            <span className="absolute -top-[7px] h-6 w-[3px] -translate-x-1/2 bg-paper shadow-gold transition-all duration-1000" style={{ left: `${aqiPct}%` }} aria-hidden="true" />
          </div>
          <div className="mt-2.5 flex justify-between text-[10px] font-bold uppercase tracking-[0.18em] text-mute">
            <span>0 Good</span><span>50</span><span>100</span><span>150</span><span>200</span><span>300+</span>
          </div>
          {(data.humidity != null || data.windSpeed != null) && (
            <p className="mt-4 flex flex-wrap gap-x-7 gap-y-1.5 border-t border-line pt-4 text-sm text-sub">
              {data.humidity != null && <span><FontAwesomeIcon icon={faDroplet} className="mr-2 text-gold" />Humidity {data.humidity}%</span>}
              {data.windSpeed != null && <span><FontAwesomeIcon icon={faWind} className="mr-2 text-gold" />Wind {data.windSpeed} km/h</span>}
              {data.pm25 != null && <span><FontAwesomeIcon icon={faLeaf} className="mr-2 text-gold" />PM2.5 {data.pm25} µg/m³</span>}
            </p>
          )}
        </div>
      )}
      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <Sparkline label="US AQI" unit="" icon={faWind} points={(data.hourlyAqi || []).map((h) => h.usAqi)} />
        <Sparkline label="Temperature" unit="°C" icon={faTemperatureHalf} points={(data.hourlyTemp || []).map((h) => h.temperature)} />
      </div>
    </Reveal>
  );
}

/* ============================== COMMUNITY ============================== */
function Leaderboard() {
  const { data, loading } = useFetch("/api/leaderboard");
  if (loading) return <SkeletonCards />;
  if (!data?.items?.length) return <EmptyState icon={faAward} title="No verified contributions yet" text="Reward points appear here only after verified resolutions and campaign attendance. Be the first contributor." action={<Link href="/report-waste" className="btn-gold mt-5">Report Waste</Link>} />;
  return (
    <div className="border border-line bg-surface">
      {data.items.slice(0, 8).map((u, i) => (
        <div key={i} data-stagger className="group flex items-center gap-4 border-b border-line px-5 py-4 transition last:border-0 hover:bg-gold/[0.04] sm:px-7">
          <span className={`font-display flex h-10 w-10 shrink-0 items-center justify-center border font-bold ${i === 0 ? "border-gold bg-gold text-ink" : "border-line text-gold"}`}>
            {String(i + 1).padStart(2, "0")}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate font-semibold text-paper">{u.name}</span>
            <span className="block text-xs text-mute">{u.area}</span>
          </span>
          {i === 0 && <FontAwesomeIcon icon={faAward} className="text-gold" aria-hidden="true" />}
          <span className="badge badge-gold">{u.points} pts</span>
        </div>
      ))}
    </div>
  );
}

function Community() {
  return (
    <div className="grid gap-10 lg:grid-cols-12">
      <Reveal className="lg:col-span-7"><Leaderboard /></Reveal>
      <Reveal className="lg:col-span-5" delay={0.1}>
        <div className="flex h-full flex-col gap-5">
          {[
            [faUsers, "Community Participation", "Join neighbors improving your street, park and coastline.", "/community"],
            [faHandHoldingHeart, "Volunteer", "Register your skills and join cleanup and plantation campaigns.", "/volunteer"],
            [faAward, "Rewards & Badges", "Points only for verified contributions, recorded server-side with full history.", "/community"],
          ].map(([icon, title, text, href], i) => (
            <Link key={title} href={href} data-stagger className="card card-hover spotlight border-sweep group flex flex-1 items-start gap-5 p-6 sm:p-7" onMouseMove={spot}>
              <span className="flex h-12 w-12 shrink-0 items-center justify-center border border-gold/40 bg-gold/[0.06] text-lg text-gold transition group-hover:bg-gold group-hover:text-ink">
                <FontAwesomeIcon icon={icon} />
              </span>
              <span>
                <span className="index-num">{String(i + 1).padStart(2, "0")}</span>
                <span className="font-display mt-1 block text-lg font-bold uppercase tracking-tight text-paper transition group-hover:text-goldbright">{title}</span>
                <span className="mt-1.5 block text-sm leading-relaxed text-sub">{text}</span>
              </span>
              <FontAwesomeIcon icon={faArrowRight} className="ml-auto mt-2 text-gold opacity-0 transition group-hover:opacity-100" />
            </Link>
          ))}
        </div>
      </Reveal>
    </div>
  );
}

/* ============================== ECOAI SHOWCASE ============================== */
function EcoAIShowcase() {
  const openEcoAI = () => {
    const btn = document.querySelector('[aria-label="Open EcoAI assistant"]');
    if (btn) btn.click();
  };
  const prompts = ["How do I recycle plastic?", "How do I report garbage?", "What goes in organic waste?", "How do reward points work?"];
  return (
    <div className="relative grid items-center gap-12 lg:grid-cols-12">
      <svg viewBox="0 0 600 400" className="pointer-events-none absolute inset-0 h-full w-full opacity-40" aria-hidden="true">
        <path d="M60 320 L200 180 L340 260 L480 120 L560 200" fill="none" stroke="rgba(214,173,85,.35)" strokeDasharray="4 6" className="draw-line" style={{ "--dash": 900 }} />
        {[[60, 320], [200, 180], [340, 260], [480, 120], [560, 200]].map(([cx, cy], i) => (
          <g key={i}>
            <circle cx={cx} cy={cy} r="9" fill="none" stroke="rgba(214,173,85,.6)" className="data-ring" style={{ animationDelay: `${i * 0.6}s` }} />
            <circle cx={cx} cy={cy} r="3" fill="#F4D184" />
          </g>
        ))}
      </svg>
      <Reveal className="relative lg:col-span-6">
        <span className="flex h-14 w-14 items-center justify-center border border-gold/50 bg-gold/[0.07] text-2xl text-gold">
          <FontAwesomeIcon icon={faRobot} />
        </span>
        <h3 className="font-display mt-7 text-3xl font-bold uppercase leading-tight tracking-tight text-paper sm:text-4xl">
          Guidance at the speed<br />of a <span className="text-metallic">question.</span>
        </h3>
        <p className="mt-5 max-w-lg leading-relaxed text-sub">
          EcoAI helps with segregation, recycling, reporting and campaigns — clearly labelled,
          rate-limited, and honest about its limits. It never fabricates AQI or weather values,
          never approves complaints, and never marks reports resolved.
        </p>
        <div className="mt-7 flex flex-wrap gap-2">
          {prompts.map((q) => (
            <button key={q} onClick={openEcoAI} className="badge badge-gold !px-3.5 !py-2 !text-[11px] !normal-case !tracking-normal transition hover:-translate-y-0.5 hover:border-gold hover:bg-gold hover:text-ink">{q}</button>
          ))}
        </div>
        <div className="mt-9 flex flex-wrap gap-4">
          <Magnetic>
            <button onClick={openEcoAI} className="btn-gold btn-shine !px-7 !py-3.5">
              <FontAwesomeIcon icon={faRobot} /> Ask EcoAI
            </button>
          </Magnetic>
          <Link href="/awareness" className="btn-ghost !px-7 !py-3.5">Awareness Guides</Link>
        </div>
      </Reveal>
      <Reveal variant="scale" className="relative lg:col-span-6" delay={0.1}>
        <div className="corner-frame border border-line bg-surface shadow-card">
          <div className="flex items-center gap-3 border-b border-line px-6 py-4">
            <span className="flex h-9 w-9 items-center justify-center bg-gold text-ink"><FontAwesomeIcon icon={faLeaf} /></span>
            <div className="leading-tight">
              <p className="font-display font-bold uppercase tracking-wide text-paper">EcoAI</p>
              <p className="text-[11px] text-mute">Environmental guidance · showcase</p>
            </div>
            <span className="ml-auto flex items-center gap-2"><span className="live-dot h-1.5 w-1.5 rounded-full bg-goldbright" aria-hidden="true" /><span className="badge badge-gold">Example</span></span>
          </div>
          <div className="space-y-4 px-6 py-6">
            <div className="chat-in ml-auto max-w-[82%] border border-gold/40 bg-gold/[0.09] px-4 py-3 text-sm text-paper" style={{ animationDelay: ".1s" }}>
              How do I report garbage near my street?
            </div>
            <div className="chat-in flex max-w-[92%] items-start gap-3" style={{ animationDelay: ".45s" }}>
              <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center border border-gold/50 bg-gold/[0.08] text-[11px] text-gold"><FontAwesomeIcon icon={faLeaf} /></span>
              <p className="border border-line bg-ink2 px-4 py-3 text-sm leading-relaxed text-sub">
                Tap <span className="font-semibold text-goldbright">Report an Issue</span>, pin the location on the map,
                add a photo and pick a category. You will get a report ID to track verification,
                assignment and evidence-based resolution.
              </p>
            </div>
            <div className="chat-in ml-auto max-w-[82%] border border-gold/40 bg-gold/[0.09] px-4 py-3 text-sm text-paper" style={{ animationDelay: ".8s" }}>
              What goes in organic waste?
            </div>
            <div className="chat-in flex max-w-[92%] items-start gap-3" style={{ animationDelay: "1.15s" }}>
              <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center border border-gold/50 bg-gold/[0.08] text-[11px] text-gold"><FontAwesomeIcon icon={faLeaf} /></span>
              <p className="border border-line bg-ink2 px-4 py-3 text-sm leading-relaxed text-sub">
                Food scraps, fruit and vegetable peels, tea leaves and garden waste.
                Keep plastic, glass and metal out — those go to recycling.
              </p>
            </div>
            <div className="flex items-center gap-2 px-1" aria-hidden="true">
              <span className="typing-dot" /><span className="typing-dot" style={{ animationDelay: "0.15s" }} /><span className="typing-dot" style={{ animationDelay: "0.3s" }} />
              <span className="ml-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-mute">EcoAI is ready</span>
            </div>
          </div>
          <div className="flex items-center gap-3 border-t border-line px-6 py-4">
            <span className="flex-1 truncate text-sm text-mute">Ask EcoAI anything<span className="caret-blink ml-1" aria-hidden="true" /></span>
            <button onClick={openEcoAI} aria-label="Open EcoAI to chat" className="flex h-10 w-10 items-center justify-center bg-gold text-ink transition hover:bg-goldbright">
              <FontAwesomeIcon icon={faPaperPlane} className="text-sm" />
            </button>
          </div>
        </div>
      </Reveal>
    </div>
  );
}

/* ============================== IMPACT ============================== */
function Impact() {
  const { data, loading, error } = useFetch("/api/stats");
  if (loading) return <SkeletonCards n={3} />;
  if (error || !data) return <EmptyState icon={faTriangleExclamation} title="Impact data unavailable" text="Live impact figures could not be loaded right now. No numbers are shown rather than invented ones." />;
  const rows = [
    [faRecycle, "Waste Collected", data.wasteCollectedKg, "kg recorded by collection teams"],
    [faUsers, "Citizens Registered", data.citizens, "residents on the platform"],
    [faMapLocationDot, "Recycling Centers", data.centers, "verified drop-off locations"],
    [faSeedling, "Green Initiatives", data.initiatives, "plantation & cooling projects"],
    [faClipboardCheck, "Reports In Progress", data.pending, "awaiting verification or resolution"],
  ];
  const maxVal = Math.max(1, ...rows.map((r) => r[2] || 0));
  return (
    <div className="relative grid gap-12 lg:grid-cols-12">
      <div className="ghost-marquee pointer-events-none absolute -top-12 left-0 right-0 select-none" aria-hidden="true">
        <div className="ghost-track font-display text-[5.5rem] font-bold uppercase leading-none">
          {[0, 1].map((d) => <span key={d} className="ghost-word pr-10">Verified Impact · Verified Impact ·&nbsp;</span>)}
        </div>
      </div>
      <Reveal className="relative lg:col-span-5">
        <p className="font-display text-4xl font-bold uppercase leading-[1.05] tracking-tight text-paper sm:text-5xl">
          Impact you can <span className="text-metallic">audit,</span> not just applaud.
        </p>
        <p className="mt-6 max-w-md leading-relaxed text-sub">
          Every figure is counted live from the CleanKarachi database — measured quantities,
          verified trees, approved evidence. Sample records are labelled as sample records.
        </p>
        <Link href="/impact" className="mt-8 inline-flex items-center gap-2 font-manrope text-[12px] font-extrabold uppercase tracking-[0.24em] text-gold transition hover:gap-3.5 hover:text-goldbright">
          Full Impact Report <FontAwesomeIcon icon={faArrowRight} className="text-[10px]" />
        </Link>
      </Reveal>
      <Reveal className="lg:col-span-7" delay={0.1}>
        <div className="border-t border-line">
          {rows.map(([icon, label, value, note], i) => (
            <div key={label} data-stagger onMouseMove={spot} className="spotlight group relative flex items-center gap-5 overflow-hidden border-b border-line py-6 transition hover:bg-gold/[0.03] sm:px-4">
              <span className="bar-grow absolute bottom-0 left-0 h-[2px] bg-gradient-to-r from-metallic via-gold to-goldbright opacity-70" style={{ width: `${Math.max(3, ((value || 0) / maxVal) * 100)}%`, animationDelay: `${i * 0.12}s` }} aria-hidden="true" />
              <span className="index-num hidden sm:block">{String(i + 1).padStart(2, "0")}</span>
              <FontAwesomeIcon icon={icon} className="w-5 text-lg text-gold" />
              <span className="min-w-0 flex-1">
                <span className="font-display block truncate text-lg font-bold uppercase tracking-tight text-paper">{label}</span>
                <span className="block text-xs text-mute">{note}</span>
              </span>
              <span className="font-display relative text-4xl font-bold leading-none text-gold transition group-hover:scale-105 group-hover:text-goldbright sm:text-5xl">
                <CountUp value={value} />
              </span>
            </div>
          ))}
        </div>
      </Reveal>
    </div>
  );
}

/* ============================== PAGE ============================== */
export default function Home() {
  return (
    <>
      {/* 1 — HERO */}
      <Hero />

      {/* 2 — CITY AT A GLANCE */}
      <Section index="01" eyebrow="City at a Glance" title="Measured progress, not invented numbers"
        text="Every figure below is counted live from the CleanKarachi database. If data is unavailable, we show an empty state instead of fake statistics.">
        <StatsRow />
        <GlanceExtras />
      </Section>

      {/* 3 — MISSION */}
      <div className="border-y border-line bg-ink2">
        <Section index="02" eyebrow="The Mission" title="One city. One verified system.">
          <Mission />
        </Section>
      </div>

      {/* 4 — HOW IT WORKS (pinned horizontal on desktop) */}
      <HowItWorks />

      {/* 5 — REPORTING CATEGORIES */}
      <Section index="03" eyebrow="Smart Waste Reporting" title="Report garbage in under a minute"
        text="Choose what you see. EcoAI suggests the category from your description and warns about possible duplicates before you submit.">
        <Categories />
      </Section>

      {/* 6 — LIVE KARACHI MAP */}
      <div className="border-y border-line bg-ink2">
        <Section index="04" eyebrow="Live Karachi" title="See the city's environmental pulse"
          text="Real report locations from the database, with category, status and date filters on the full map.">
          <MapPreview />
        </Section>
      </div>

      {/* 7 — CAMPAIGNS */}
      <Section index="05" eyebrow="Cleanup Campaigns" title="Latest community campaigns"
        text="Neighborhood cleanups, beach drives, plantation days and recycling walks — register and earn verified contribution points.">
        <CampaignBanner />
        <CampaignCards limit={3} />
        <div className="mt-10 flex justify-center">
          <Magnetic><Link href="/campaigns" className="btn-ghost">View All Campaigns <FontAwesomeIcon icon={faArrowRight} className="text-xs" /></Link></Magnetic>
        </div>
      </Section>

      {/* 8 — ENVIRONMENTAL INTELLIGENCE */}
      <div className="noise relative overflow-hidden border-y border-line bg-ink2">
        <div className="gold-glow pointer-events-none absolute -left-40 top-0 h-96 w-[640px] max-w-[90vw]" aria-hidden="true" />
        <Section index="06" eyebrow="Environmental Intelligence" title="Live air & heat conditions"
          text="Real Open-Meteo readings for Karachi with source attribution and update time. Unavailable data is shown honestly — never invented.">
          <EnvSummary />
          <EnvExtras />
          <div className="mt-9 flex flex-wrap gap-4">
            <Link href="/air-quality" className="btn-ghost"><FontAwesomeIcon icon={faWind} /> Air Quality Details</Link>
            <Link href="/heat-monitoring" className="btn-ghost"><FontAwesomeIcon icon={faTemperatureHalf} /> Heat Monitoring</Link>
            <Link href="/tree-plantation" className="btn-ghost"><FontAwesomeIcon icon={faTree} /> Tree Plantation</Link>
          </div>
        </Section>
      </div>

      {/* 9 — COMMUNITY */}
      <Section index="07" eyebrow="Community" title="Citizens, teams & organizations — together"
        text="Ranked by verified reward points. Duplicate claims are impossible — every award is recorded once, server-side.">
        <Community />
      </Section>

      {/* 10 — ECOAI */}
      <div className="border-y border-line bg-ink2">
        <Section index="08" eyebrow="EcoAI" title="Meet EcoAI, your environmental assistant">
          <EcoAIShowcase />
        </Section>
      </div>

      {/* 11 — IMPACT */}
      <Section index="09" eyebrow="Environmental Impact" title="The record so far">
        <Impact />
      </Section>

      {/* 12 — FINAL CTA */}
      <section className="noise relative overflow-hidden border-t border-line bg-ink2">
        <div className="grid-bg grid-bg-moving pointer-events-none absolute inset-0" aria-hidden="true" />
        <div className="gold-glow pointer-events-none absolute left-1/2 top-1/2 h-[420px] w-[900px] max-w-[95vw] -translate-x-1/2 -translate-y-1/2" aria-hidden="true" />
        <div className="sweep-overlay pointer-events-none absolute inset-0" aria-hidden="true" />
        <svg viewBox="0 0 600 600" className="pointer-events-none absolute left-1/2 top-1/2 h-[640px] w-[640px] max-w-[130vw] -translate-x-1/2 -translate-y-1/2 opacity-50" aria-hidden="true">
          <g className="ring-rotate"><circle cx="300" cy="300" r="272" fill="none" stroke="rgba(214,173,85,.22)" strokeDasharray="3 10" /><circle cx="300" cy="28" r="4" fill="#F4D184" /></g>
          <g className="ring-rotate-rev"><circle cx="300" cy="300" r="205" fill="none" stroke="rgba(214,173,85,.16)" strokeDasharray="2 8" /><circle cx="505" cy="300" r="3" fill="#F4D184" /></g>
        </svg>
        <div className="ghost-marquee pointer-events-none absolute left-0 right-0 top-8 select-none" aria-hidden="true">
          <div className="ghost-track ghost-track-rev font-display text-[4.5rem] font-bold uppercase leading-none sm:text-[6rem]">
            {[0, 1].map((d) => <span key={d} className="ghost-word pr-8">Cleaner Streets · Cooler Communities ·&nbsp;</span>)}
          </div>
        </div>
        <div className="relative mx-auto max-w-site px-4 py-24 text-center sm:px-6 lg:px-10 lg:py-36">
          <Reveal>
            <p className="eyebrow eyebrow-plain justify-center">Your move, Karachi</p>
            <h2 className="font-display mx-auto mt-7 max-w-5xl text-[13vw] font-bold uppercase leading-[0.95] tracking-tight text-paper min-[480px]:text-6xl lg:text-8xl">
              Your street can be <span className="text-metallic-sweep">cleaner</span> by this weekend.
            </h2>
            <p className="mx-auto mt-7 max-w-xl leading-relaxed text-sub">
              Report waste, join a campaign, or register your organization.
              Every verified action moves Karachi forward.
            </p>
            <div className="mt-11 flex flex-wrap justify-center gap-4">
              <Magnetic>
                <Link href="/register" className="btn-gold btn-shine !px-9 !py-4 text-base">Create Free Account <FontAwesomeIcon icon={faArrowRight} /></Link>
              </Magnetic>
              <Magnetic>
                <Link href="/campaigns" className="btn-ghost !px-9 !py-4 text-base">Join a Campaign</Link>
              </Magnetic>
            </div>
            <div className="mt-12 flex flex-wrap justify-center gap-2.5">
              {["Free account", "Verified resolutions only", "Live Karachi data"].map((t) => (
                <span key={t} className="glass px-3.5 py-2 font-manrope text-[10px] font-extrabold uppercase tracking-[0.22em] text-sub">{t}</span>
              ))}
            </div>
            <p className="mt-10 font-manrope text-[10px] font-extrabold uppercase tracking-[0.4em] text-mute">
              Cleaner Streets · Cooler Communities
            </p>
          </Reveal>
        </div>
        <span className="font-display pointer-events-none absolute -bottom-10 left-1/2 -translate-x-1/2 select-none whitespace-nowrap text-[16vw] font-bold uppercase leading-none text-white/[0.025]" aria-hidden="true">
          Karachi
        </span>
      </section>
      {/* 13 — FOOTER lives in components/chrome.jsx */}
    </>
  );
}
