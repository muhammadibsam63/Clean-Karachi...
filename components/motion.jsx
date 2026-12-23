"use client";
import { useEffect, useRef, useState } from "react";

export function Preloader() {
  const [pct, setPct] = useState(0);
  const [done, setDone] = useState(false);
  useEffect(() => {
    if (sessionStorage.getItem("ck-loaded")) { setDone(true); return; }
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) { setDone(true); return; }
    let v = 0;
    const i = setInterval(() => {
      v += Math.ceil(Math.random() * 14);
      if (v >= 100) { v = 100; clearInterval(i); setTimeout(() => { setDone(true); sessionStorage.setItem("ck-loaded", "1"); }, 320); }
      setPct(v);
    }, 70);
    return () => clearInterval(i);
  }, []);
  if (done) return null;
  return (
    <div className="fixed inset-0 z-[300] flex flex-col items-center justify-center bg-ink" aria-hidden="true">
      <div className="font-display text-3xl font-extrabold">Clean<span className="text-gold">Karachi</span></div>
      <p className="mt-1 text-xs uppercase tracking-[0.3em] text-mute">Clean &amp; Cool</p>
      <div className="mt-8 h-[3px] w-56 overflow-hidden rounded bg-line"><div className="h-full bg-gold transition-all duration-150" style={{ width: `${pct}%` }} /></div>
      <p className="mt-3 font-display text-sm font-bold text-gold">{pct}%</p>
    </div>
  );
}

export function Reveal({ children, className = "", delay = 0 }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let ctx;
    (async () => {
      const gsap = (await import("gsap")).default;
      const { ScrollTrigger } = await import("gsap/ScrollTrigger");
      gsap.registerPlugin(ScrollTrigger);
      ctx = gsap.context(() => {
        gsap.fromTo(el, { opacity: 0, y: 36 }, { opacity: 1, y: 0, duration: 0.85, delay, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 88%" } });
        const cards = el.querySelectorAll("[data-stagger]");
        if (cards.length) gsap.fromTo(cards, { opacity: 0, y: 28 }, { opacity: 1, y: 0, duration: 0.7, stagger: 0.09, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 85%" } });
      }, el);
    })();
    return () => ctx?.revert();
  }, [delay]);
  return <div ref={ref} className={className}>{children}</div>;
}

export function CountUp({ value, suffix = "" }) {
  const [display, setDisplay] = useState(0);
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current; if (!el || value == null) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setDisplay(value); return; }
    const obs = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return; obs.disconnect();
      const start = performance.now();
      const tick = (t) => { const p = Math.min(1, (t - start) / 1400); setDisplay(Math.round(value * (1 - Math.pow(1 - p, 3)))); if (p < 1) requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
    }, { threshold: 0.4 });
    obs.observe(el); return () => obs.disconnect();
  }, [value]);
  return <span ref={ref}>{Number(display).toLocaleString()}{suffix}</span>;
}

export function WordReveal({ text, className = "" }) {
  const ref = useRef(null);
  useEffect(() => {
    (async () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const gsap = (await import("gsap")).default;
      gsap.fromTo(ref.current?.querySelectorAll(".word") || [], { opacity: 0, y: 26, rotateX: 40 }, { opacity: 1, y: 0, rotateX: 0, duration: 0.7, stagger: 0.07, ease: "power3.out", delay: 0.15 });
    })();
  }, []);
  return (
    <span ref={ref} className={className}>
      {text.split(" ").map((w, i) => <span key={i} className="word inline-block">{w}&nbsp;</span>)}
    </span>
  );
}
