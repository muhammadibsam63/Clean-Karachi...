"use client";
import { useEffect, useRef, useState } from "react";

/* CLEAN KARACHI — ONYX GOLD motion primitives (STREAM A).
   Legacy exports preserved: Preloader, Reveal, CountUp, WordReveal.
   Added: Magnetic, CustomCursor, CharReveal, SplitLines, Parallax.
   All GSAP is dynamically imported; every effect cleans up. */

const reducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = () =>
  typeof window !== "undefined" && window.matchMedia("(pointer: fine)").matches;

/* ---------------- Preloader ----------------
   Fullscreen onyx, animated wordmark, metallic progress line,
   % counter, curtain exit. ~1.2s, once per session. */
export function Preloader() {
  const [pct, setPct] = useState(0);
  const [leaving, setLeaving] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (sessionStorage.getItem("ck-loaded") || reducedMotion()) { setDone(true); return; }
    let v = 0;
    const i = setInterval(() => {
      v += 6 + Math.ceil(Math.random() * 11);
      if (v >= 100) {
        v = 100;
        clearInterval(i);
        setTimeout(() => {
          setLeaving(true);
          sessionStorage.setItem("ck-loaded", "1");
          setTimeout(() => setDone(true), 650);
        }, 180);
      }
      setPct(v);
    }, 62);
    return () => clearInterval(i);
  }, []);

  if (done) return null;
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-[300] overflow-hidden bg-ink transition-transform duration-[650ms] ease-[cubic-bezier(.76,0,.24,1)]"
      style={{ transform: leaving ? "translateY(-100%)" : "none" }}
    >
      <div className="grid-bg absolute inset-0 opacity-60" />
      <div className="gold-glow absolute left-1/2 top-1/2 h-[420px] w-[720px] max-w-[92vw] -translate-x-1/2 -translate-y-1/2" />
      <div className="relative flex h-full flex-col items-center justify-center px-6">
        <div className="fade-up flex items-center gap-3">
          <span className="flex h-12 w-12 items-center justify-center border border-gold/60 text-gold">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M12 21c-4.5-2.6-7-6.2-7-10.4C5 6.4 7.6 3.6 12 3c4.4.6 7 3.4 7 7.6 0 4.2-2.5 7.8-7 10.4Z" stroke="currentColor" strokeWidth="1.4" />
              <path d="M12 21V9m0 4c1.8-.4 3-1.6 3.4-3.4M12 15c-1.8-.4-3-1.6-3.4-3.4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
            </svg>
          </span>
          <span className="text-left leading-none">
            <span className="font-display block text-[26px] font-bold uppercase tracking-[0.08em] text-paper">
              Clean<span className="text-metallic">Karachi</span>
            </span>
            <span className="mt-1.5 block text-[10px] font-bold uppercase tracking-[0.42em] text-mute">Clean &amp; Cool</span>
          </span>
        </div>
        <div className="mt-10 h-px w-64 max-w-[70vw] overflow-hidden bg-white/10">
          <div
            className="h-full transition-[width] duration-150 ease-out"
            style={{ width: `${pct}%`, background: "linear-gradient(90deg,#A98239,#D6AD55,#F4D184)" }}
          />
        </div>
        <p className="mt-4 text-[10px] font-bold uppercase tracking-[0.4em] text-mute">Reimagining a cleaner Karachi</p>
      </div>
      <div className="font-display absolute bottom-6 right-7 text-6xl font-bold leading-none text-white/10 sm:text-7xl">
        {pct}<span className="text-gold/50">%</span>
      </div>
      <div className="absolute bottom-8 left-7 hidden text-[10px] font-bold uppercase tracking-[0.35em] text-mute sm:block">
        Karachi · Sindh · Pakistan
      </div>
    </div>
  );
}

/* ---------------- Reveal ----------------
   GSAP ScrollTrigger entrance; [data-stagger] children cascade.
   variant: "up" (default) | "clip" | "scale" | "left"          */
export function Reveal({ children, className = "", delay = 0, variant = "up", as: Tag = "div" }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || reducedMotion()) return;
    let ctx;
    let cancelled = false;
    (async () => {
      const gsap = (await import("gsap")).default;
      const { ScrollTrigger } = await import("gsap/ScrollTrigger");
      if (cancelled) return;
      gsap.registerPlugin(ScrollTrigger);
      const from =
        variant === "clip" ? { clipPath: "inset(0 0 100% 0)", y: 24 }
        : variant === "scale" ? { opacity: 0, scale: 0.96, y: 18 }
        : variant === "left" ? { opacity: 0, x: -44 }
        : { opacity: 0, y: 40 };
      const to =
        variant === "clip" ? { clipPath: "inset(0 0 0% 0)", y: 0 }
        : variant === "scale" ? { opacity: 1, scale: 1, y: 0 }
        : variant === "left" ? { opacity: 1, x: 0 }
        : { opacity: 1, y: 0 };
      ctx = gsap.context(() => {
        gsap.fromTo(el, from, {
          ...to, duration: 1, delay, ease: "power3.out",
          scrollTrigger: { trigger: el, start: "top 88%", once: true },
        });
        const cards = el.querySelectorAll("[data-stagger]");
        if (cards.length) {
          gsap.fromTo(cards, { opacity: 0, y: 30 }, {
            opacity: 1, y: 0, duration: 0.8, stagger: 0.09, ease: "power3.out",
            scrollTrigger: { trigger: el, start: "top 86%", once: true },
          });
        }
      }, el);
    })();
    return () => { cancelled = true; ctx?.revert(); };
  }, [delay, variant]);
  return <Tag ref={ref} className={className}>{children}</Tag>;
}

/* ---------------- CountUp ---------------- */
export function CountUp({ value, suffix = "", prefix = "" }) {
  const [display, setDisplay] = useState(0);
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || value == null) return;
    if (reducedMotion()) { setDisplay(value); return; }
    const obs = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      obs.disconnect();
      const start = performance.now();
      const tick = (t) => {
        const p = Math.min(1, (t - start) / 1600);
        setDisplay(Math.round(value * (1 - Math.pow(1 - p, 4))));
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }, { threshold: 0.35 });
    obs.observe(el);
    return () => obs.disconnect();
  }, [value]);
  return <span ref={ref}>{prefix}{Number(display).toLocaleString()}{suffix}</span>;
}

/* ---------------- WordReveal / CharReveal / SplitLines ---------------- */
export function WordReveal({ text, className = "", delay = 0.15 }) {
  const ref = useRef(null);
  useEffect(() => {
    if (reducedMotion()) return;
    let ctx; let cancelled = false;
    (async () => {
      const gsap = (await import("gsap")).default;
      if (cancelled || !ref.current) return;
      ctx = gsap.context(() => {
        gsap.fromTo(ref.current.querySelectorAll(".word"),
          { opacity: 0, y: "0.55em", rotateX: 55 },
          { opacity: 1, y: 0, rotateX: 0, duration: 0.85, stagger: 0.07, ease: "power3.out", delay });
      }, ref);
    })();
    return () => { cancelled = true; ctx?.revert(); };
  }, [delay]);
  return (
    <span ref={ref} className={className} style={{ perspective: 700 }}>
      {text.split(" ").map((w, i) => (
        <span key={i} className="word inline-block will-change-transform">{w}&nbsp;</span>
      ))}
    </span>
  );
}

export function CharReveal({ text, className = "", delay = 0 }) {
  const ref = useRef(null);
  useEffect(() => {
    if (reducedMotion()) return;
    let ctx; let cancelled = false;
    (async () => {
      const gsap = (await import("gsap")).default;
      if (cancelled || !ref.current) return;
      ctx = gsap.context(() => {
        gsap.fromTo(ref.current.querySelectorAll(".char"),
          { opacity: 0, y: "0.6em" },
          { opacity: 1, y: 0, duration: 0.7, stagger: 0.028, ease: "power3.out", delay });
      }, ref);
    })();
    return () => { cancelled = true; ctx?.revert(); };
  }, [delay]);
  return (
    <span ref={ref} className={className} aria-label={text}>
      {text.split("").map((c, i) => (
        <span key={i} aria-hidden="true" className="char inline-block will-change-transform">{c === " " ? "\u00A0" : c}</span>
      ))}
    </span>
  );
}

/* Masked line reveal: pass lines as array of strings/nodes. */
export function SplitLines({ lines, className = "", lineClassName = "", delay = 0 }) {
  const ref = useRef(null);
  useEffect(() => {
    if (reducedMotion()) return;
    let ctx; let cancelled = false;
    (async () => {
      const gsap = (await import("gsap")).default;
      if (cancelled || !ref.current) return;
      ctx = gsap.context(() => {
        const tween = gsap.fromTo(ref.current.querySelectorAll(".split-line-inner"),
          { yPercent: 115 },
          { yPercent: 0, duration: 1.05, stagger: 0.13, ease: "power4.out", delay });
        setTimeout(() => tween.progress(1), 2600); // rAF-throttle safety
      }, ref);
    })();
    return () => { cancelled = true; ctx?.revert(); };
  }, [delay]);
  return (
    <span ref={ref} className={className}>
      {lines.map((line, i) => (
        <span key={i} className={`block overflow-hidden pb-[0.08em] -mb-[0.08em] ${lineClassName}`}>
          <span className="split-line-inner block will-change-transform">{line}</span>
        </span>
      ))}
    </span>
  );
}

/* ---------------- Magnetic ---------------- */
export function Magnetic({ children, className = "", strength = 0.32 }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || reducedMotion() || !finePointer()) return;
    let raf = 0;
    const onMove = (e) => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - (r.left + r.width / 2)) * strength;
      const y = (e.clientY - (r.top + r.height / 2)) * strength;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => { el.style.transform = `translate(${x}px,${y}px)`; });
    };
    const onLeave = () => {
      cancelAnimationFrame(raf);
      el.style.transition = "transform .55s cubic-bezier(.22,1,.36,1)";
      el.style.transform = "translate(0,0)";
      setTimeout(() => { if (el) el.style.transition = ""; }, 560);
    };
    el.addEventListener("mousemove", onMove);
    el.addEventListener("mouseleave", onLeave);
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("mousemove", onMove);
      el.removeEventListener("mouseleave", onLeave);
    };
  }, [strength]);
  return <span ref={ref} className={`magnetic-wrap ${className}`}>{children}</span>;
}

/* ---------------- CustomCursor ----------------
   Gold ring + dot, lerped follow, expands over interactive
   elements. Desktop pointer:fine only; never on touch/reduced. */
export function CustomCursor() {
  const ringRef = useRef(null);
  const dotRef = useRef(null);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    if (!finePointer() || reducedMotion()) return;
    setEnabled(true);
    document.body.classList.add("ck-has-cursor");
    const pos = { x: -100, y: -100 };
    const ring = { x: -100, y: -100 };
    let raf = 0;
    let visible = false;

    const onMove = (e) => {
      pos.x = e.clientX; pos.y = e.clientY;
      if (!visible) {
        visible = true; ring.x = pos.x; ring.y = pos.y;
        if (ringRef.current) ringRef.current.style.opacity = "1";
        if (dotRef.current) dotRef.current.style.opacity = "1";
      }
      if (dotRef.current) dotRef.current.style.transform = `translate(${pos.x}px,${pos.y}px) translate(-50%,-50%)`;
      const hover = e.target.closest?.("a,button,[data-cursor],[role='button'],label");
      if (ringRef.current) ringRef.current.dataset.hover = hover ? "true" : "false";
    };
    const onLeave = () => {
      visible = false;
      if (ringRef.current) ringRef.current.style.opacity = "0";
      if (dotRef.current) dotRef.current.style.opacity = "0";
    };
    const loop = () => {
      ring.x += (pos.x - ring.x) * 0.16;
      ring.y += (pos.y - ring.y) * 0.16;
      if (ringRef.current) ringRef.current.style.transform = `translate(${ring.x}px,${ring.y}px) translate(-50%,-50%)`;
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    window.addEventListener("mousemove", onMove, { passive: true });
    document.documentElement.addEventListener("mouseleave", onLeave);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("mousemove", onMove);
      document.documentElement.removeEventListener("mouseleave", onLeave);
      document.body.classList.remove("ck-has-cursor");
    };
  }, []);

  if (!enabled) return null;
  return (
    <>
      <div ref={ringRef} className="ck-cursor-ring" style={{ opacity: 0 }} aria-hidden="true" />
      <div ref={dotRef} className="ck-cursor-dot" style={{ opacity: 0 }} aria-hidden="true" />
    </>
  );
}

/* ---------------- Parallax ----------------
   Scroll-scrubbed vertical drift. speed: px of travel (±). */
export function Parallax({ children, className = "", speed = 60 }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || reducedMotion()) return;
    let ctx; let cancelled = false;
    (async () => {
      const gsap = (await import("gsap")).default;
      const { ScrollTrigger } = await import("gsap/ScrollTrigger");
      if (cancelled) return;
      gsap.registerPlugin(ScrollTrigger);
      ctx = gsap.context(() => {
        gsap.fromTo(el, { y: -speed / 2 }, {
          y: speed / 2, ease: "none",
          scrollTrigger: { trigger: el.parentElement || el, start: "top bottom", end: "bottom top", scrub: 0.6 },
        });
      }, el);
    })();
    return () => { cancelled = true; ctx?.revert(); };
  }, [speed]);
  return <div ref={ref} className={className}>{children}</div>;
}
