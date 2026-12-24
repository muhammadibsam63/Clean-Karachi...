"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faLeaf, faSpinner, faCircleCheck, faEye, faEyeSlash, faUser, faTruck, faLandmark,
  faBuildingNgo, faShieldHalved, faCopy, faArrowRight, faTriangleExclamation,
} from "@fortawesome/free-solid-svg-icons";
import { api, useToast } from "./ui";
import { AREAS, ROLE_HOME } from "@/lib/constants";

const BORDER = "rgba(214,173,85,.14)";
const SPACE = "'Space Grotesk','Manrope',sans-serif";
const AUTH_CSS = `
@keyframes ck-auth-rise{from{opacity:0;transform:translateY(26px)}to{opacity:1;transform:none}}
@keyframes ck-orbit{to{transform:rotate(360deg)}}
@keyframes ck-orbit-rev{to{transform:rotate(-360deg)}}
.ck-auth-rise{animation:ck-auth-rise .7s cubic-bezier(.22,1,.36,1) both}
.ck-orbit{transform-origin:50% 50%;animation:ck-orbit 46s linear infinite}
.ck-orbit-rev{transform-origin:50% 50%;animation:ck-orbit-rev 64s linear infinite}
.ck-outline-type{color:transparent;-webkit-text-stroke:1.5px rgba(214,173,85,.55)}
@media (prefers-reduced-motion:reduce){.ck-auth-rise,.ck-orbit,.ck-orbit-rev{animation:none!important}}
`;

/* Custom 2D Karachi skyline + orbit graphics (pure SVG, no images). */
function Skyline({ className = "" }) {
  const windows = [];
  const towers = [
    [8, 118, 34], [48, 84, 26], [80, 140, 40], [126, 96, 28], [160, 158, 44], [210, 108, 30],
    [246, 132, 36], [288, 76, 24], [318, 148, 42], [366, 102, 28], [400, 126, 34], [440, 88, 26],
    [472, 142, 40], [518, 112, 30], [554, 92, 26], [586, 134, 38],
  ];
  towers.forEach(([x, h, w], ti) => {
    for (let r = 0; r < Math.floor(h / 22); r += 1) {
      for (let c = 0; c < Math.max(1, Math.floor(w / 14)); c += 1) {
        if ((ti * 7 + r * 3 + c * 5) % 3 === 0) windows.push([x + 6 + c * 13, 196 - h + 10 + r * 20]);
      }
    }
  });
  return (
    <svg aria-hidden viewBox="0 0 640 210" preserveAspectRatio="xMidYMax slice" className={className}>
      <defs>
        <linearGradient id="ck-sky-gold" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#F4D184" /><stop offset="55%" stopColor="#D6AD55" /><stop offset="100%" stopColor="#A98239" />
        </linearGradient>
      </defs>
      <circle cx="520" cy="52" r="30" fill="none" stroke="rgba(214,173,85,.5)" />
      <circle cx="520" cy="52" r="19" fill="none" stroke="rgba(214,173,85,.3)" strokeDasharray="3 5" />
      <circle cx="520" cy="52" r="4" fill="#F4D184" />
      {towers.map(([x, h, w], i) => (
        <g key={i}>
          <rect x={x} y={196 - h} width={w} height={h} fill={i % 3 === 0 ? "#191919" : "#111111"} stroke="rgba(214,173,85,.32)" />
          <rect x={x} y={196 - h} width={w} height="3" fill="url(#ck-sky-gold)" opacity=".85" />
          {i % 4 === 1 && <line x1={x + w / 2} y1={196 - h} x2={x + w / 2} y2={196 - h - 20} stroke="rgba(214,173,85,.6)" />}
          {i % 4 === 1 && <circle cx={x + w / 2} cy={196 - h - 22} r="2.4" fill="#F4D184" />}
        </g>
      ))}
      {windows.map(([x, y], i) => <rect key={i} x={x} y={y} width="5" height="7" fill="#F4D184" opacity={i % 4 === 0 ? .95 : .45} />)}
      {/* Mazar-e-Quaid inspired dome silhouette */}
      <g>
        <path d="M292 196 v-34 a28 28 0 0 1 56 0 v34 z" fill="#0A0A0A" stroke="rgba(244,209,132,.75)" strokeWidth="1.6" />
        <line x1="320" y1="128" x2="320" y2="112" stroke="#F4D184" strokeWidth="1.6" />
        <circle cx="320" cy="108" r="3" fill="#F4D184" />
        <rect x="306" y="172" width="28" height="24" fill="none" stroke="rgba(214,173,85,.5)" />
      </g>
      <line x1="0" y1="196" x2="640" y2="196" stroke="#D6AD55" strokeWidth="1.6" />
      <line x1="0" y1="202" x2="640" y2="202" stroke="rgba(214,173,85,.25)" />
    </svg>
  );
}

function OrbitGraphic() {
  return (
    <svg aria-hidden viewBox="0 0 420 420" className="pointer-events-none absolute -right-28 -top-28 h-[420px] w-[420px] opacity-70">
      <circle cx="210" cy="210" r="196" fill="none" stroke={BORDER} />
      <g className="ck-orbit">
        <circle cx="210" cy="210" r="158" fill="none" stroke="rgba(214,173,85,.35)" strokeDasharray="2 9" />
        <circle cx="210" cy="52" r="5" fill="#F4D184" />
        <circle cx="352" cy="272" r="3.4" fill="#D6AD55" />
      </g>
      <g className="ck-orbit-rev">
        <ellipse cx="210" cy="210" rx="118" ry="46" fill="none" stroke="rgba(214,173,85,.3)" transform="rotate(-28 210 210)" />
        <circle cx="104" cy="252" r="3" fill="#A98239" />
      </g>
      <circle cx="210" cy="210" r="7" fill="#D6AD55" />
      <circle cx="210" cy="210" r="2.6" fill="#050505" />
    </svg>
  );
}

function BrandingPanel({ eyebrow }) {
  return (
    <aside className="relative hidden overflow-hidden lg:flex lg:flex-col lg:justify-between"
      style={{ background: "radial-gradient(760px 480px at 18% 8%,rgba(214,173,85,.13),transparent 62%),linear-gradient(165deg,#111111,#050505 62%)", borderRight: `1px solid ${BORDER}` }}>
      <OrbitGraphic />
      <div className="relative px-10 pt-10 xl:px-14" data-auth-anim>
        <p className="flex items-center gap-3 text-[10px] font-bold uppercase" style={{ color: "#A98239", letterSpacing: ".34em", fontFamily: SPACE }}>
          <span className="flex h-9 w-9 items-center justify-center text-base" style={{ background: "linear-gradient(135deg,#F4D184,#A98239)", color: "#050505", borderRadius: 2 }}><FontAwesomeIcon icon={faLeaf} /></span>
          {eyebrow}
        </p>
      </div>
      <div className="relative px-10 xl:px-14" data-auth-anim>
        <p className="mb-3 text-[11px] font-bold uppercase" style={{ color: "#F4D184", letterSpacing: ".4em", fontFamily: SPACE }}>Report · Respond · Restore</p>
        <h2 className="font-display font-extrabold uppercase leading-[.88] tracking-tight" style={{ fontSize: "clamp(3.4rem,6.2vw,6.4rem)", color: "#F8F8F8" }}>
          Clean<br /><span className="ck-outline-type">Karachi</span>
        </h2>
        <p className="mt-5 max-w-md text-[15px] leading-relaxed" style={{ color: "#A1A1A1" }}>
          One civic platform for citizens, collection teams, municipal authority and environmental
          organizations — cleaner streets, cooler communities.
        </p>
        <div className="mt-7 flex flex-wrap gap-x-6 gap-y-2 text-[10px] font-bold uppercase" style={{ color: "#696969", letterSpacing: ".24em", fontFamily: SPACE }}>
          <span>01 Citizens</span><span>02 Teams</span><span>03 Authority</span><span>04 Organizations</span>
        </div>
      </div>
      <div className="relative" data-auth-anim>
        <Skyline className="block h-44 w-full xl:h-52" />
      </div>
    </aside>
  );
}

const Shell = ({ title, text, children, footer, eyebrow = "Clean Karachi · Civic Platform", wide = false }) => {
  const rootRef = useRef(null);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    let ctx;
    let cancelled = false;
    import("gsap").then(({ gsap }) => {
      if (cancelled || !rootRef.current) return;
      ctx = gsap.context(() => {
        gsap.fromTo("[data-auth-anim]", { y: 28, opacity: 0 }, { y: 0, opacity: 1, duration: .8, stagger: .09, ease: "power3.out", clearProps: "transform,opacity" });
      }, rootRef);
    }).catch(() => {});
    return () => { cancelled = true; ctx?.revert(); };
  }, []);
  return (
    <div ref={rootRef} className="relative w-full overflow-hidden" style={{ background: "#050505", color: "#F8F8F8" }}>
      <style>{AUTH_CSS}</style>
      <div className={`grid w-full lg:min-h-[calc(100dvh-72px)] ${wide ? "lg:grid-cols-[minmax(0,42fr)_minmax(0,58fr)]" : "lg:grid-cols-[minmax(0,55fr)_minmax(0,45fr)]"}`}>
        <BrandingPanel eyebrow={eyebrow} />
        <section className="relative flex min-w-0 flex-col justify-center px-4 py-10 sm:px-8 sm:py-14 xl:px-14"
          style={{ background: "radial-gradient(560px 360px at 90% 0%,rgba(214,173,85,.08),transparent 60%),#0A0A0A" }}>
          {/* Mobile branding strip (collapses the editorial panel) */}
          <div className="mb-8 lg:hidden" data-auth-anim>
            <p className="flex items-center gap-2.5 text-[10px] font-bold uppercase" style={{ color: "#A98239", letterSpacing: ".3em", fontFamily: SPACE }}>
              <span className="flex h-8 w-8 items-center justify-center text-sm" style={{ background: "linear-gradient(135deg,#F4D184,#A98239)", color: "#050505", borderRadius: 2 }}><FontAwesomeIcon icon={faLeaf} /></span>
              {eyebrow}
            </p>
            <p className="font-display mt-4 text-4xl font-extrabold uppercase leading-none tracking-tight">Clean <span className="ck-outline-type">Karachi</span></p>
            <Skyline className="mt-3 block h-20 w-full" />
          </div>
          <div className={`mx-auto w-full ${wide ? "max-w-3xl" : "max-w-md"}`}>
            <div data-auth-anim>
              <p className="mb-2 hidden text-[10px] font-bold uppercase lg:block" style={{ color: "#A98239", letterSpacing: ".34em", fontFamily: SPACE }}>{eyebrow}</p>
              <h1 className="font-display text-4xl font-extrabold uppercase leading-[.95] tracking-tight sm:text-5xl">{title}</h1>
              <span aria-hidden className="my-4 block h-[2px] w-16" style={{ background: "linear-gradient(90deg,#F4D184,#A98239)" }} />
              <p className="text-sm leading-relaxed" style={{ color: "#A1A1A1" }}>{text}</p>
            </div>
            <div className="mt-7" data-auth-anim>{children}</div>
            {footer && <div className="mt-7 pt-5 text-sm" style={{ borderTop: `1px solid ${BORDER}`, color: "#A1A1A1" }} data-auth-anim>{footer}</div>}
          </div>
        </section>
      </div>
    </div>
  );
};

function PasswordField({ label, value, onChange, autoComplete, minLength }) {
  const [show, setShow] = useState(false);
  return (
    <div><label className="label">{label}</label>
      <div className="relative">
        <input required type={show ? "text" : "password"} autoComplete={autoComplete} minLength={minLength} className="input !pr-11" style={{ borderRadius: 2 }} value={value} onChange={onChange} />
        <button type="button" aria-label={show ? "Hide password" : "Show password"} onClick={() => setShow(!show)}
          className="absolute right-3.5 top-3.5 transition hover:text-[#F4D184]" style={{ color: "#696969" }}>
          <FontAwesomeIcon icon={show ? faEyeSlash : faEye} />
        </button>
      </div>
    </div>
  );
}

const ErrorNote = ({ error }) => error ? (
  <p role="alert" className="flex items-start gap-2.5 px-4 py-3 text-sm" style={{ background: "rgba(220,38,38,.08)", border: "1px solid rgba(220,38,38,.4)", borderLeft: "3px solid #DC2626", borderRadius: 2, color: "#F8F8F8" }}>
    <FontAwesomeIcon icon={faTriangleExclamation} className="mt-0.5 shrink-0" style={{ color: "#DC2626" }} />{error}
  </p>
) : null;

const SuccessNote = ({ children }) => (
  <p className="px-4 py-3.5 text-sm" style={{ background: "rgba(214,173,85,.08)", border: "1px solid rgba(214,173,85,.4)", borderLeft: "3px solid #D6AD55", borderRadius: 2 }}>
    <FontAwesomeIcon icon={faCircleCheck} className="mr-2" style={{ color: "#F4D184" }} />{children}
  </p>
);

/* ------------------------------------------------------------------ */
/* Demo Account Explorer — credentials come ONLY from NEXT_PUBLIC env. */
/* Gate: NEXT_PUBLIC_DEMO_EXPLORER === "true" and all five accounts    */
/* configured; otherwise the explorer is not rendered at all.         */
/* ------------------------------------------------------------------ */
const DEMO_ROLES = [
  {
    key: "citizen", name: "Citizen", icon: faUser,
    description: "Report waste, join campaigns, track rewards and follow every status change.",
    email: process.env.NEXT_PUBLIC_DEMO_CITIZEN_EMAIL, password: process.env.NEXT_PUBLIC_DEMO_CITIZEN_PASSWORD,
  },
  {
    key: "team", name: "Collection Team", icon: faTruck,
    description: "Receive assigned tasks, start work and submit after-photo evidence for verification.",
    email: process.env.NEXT_PUBLIC_DEMO_TEAM_EMAIL, password: process.env.NEXT_PUBLIC_DEMO_TEAM_PASSWORD,
  },
  {
    key: "authority", name: "Municipal Authority", icon: faLandmark,
    description: "Review reports, assign teams, verify evidence and resolve complaints city-wide.",
    email: process.env.NEXT_PUBLIC_DEMO_AUTHORITY_EMAIL, password: process.env.NEXT_PUBLIC_DEMO_AUTHORITY_PASSWORD,
  },
  {
    key: "org", name: "Organization", icon: faBuildingNgo,
    description: "Run cleanup campaigns, manage volunteers and publish verified green initiatives.",
    email: process.env.NEXT_PUBLIC_DEMO_ORG_EMAIL, password: process.env.NEXT_PUBLIC_DEMO_ORG_PASSWORD,
  },
  {
    key: "admin", name: "Super Admin", icon: faShieldHalved,
    description: "Full platform control — users, roles, centers, CMS content, analytics and audit logs.",
    email: process.env.NEXT_PUBLIC_DEMO_ADMIN_EMAIL, password: process.env.NEXT_PUBLIC_DEMO_ADMIN_PASSWORD,
  },
];
const DEMO_EXPLORER_ON =
  process.env.NEXT_PUBLIC_DEMO_EXPLORER === "true" &&
  DEMO_ROLES.every((r) => r.email && r.password);

function DemoExplorer({ form, onUse }) {
  const toast = useToast();
  const [copiedKey, setCopiedKey] = useState("");
  if (!DEMO_EXPLORER_ON) return null;

  const copy = async (role) => {
    const text = `Email: ${role.email}\nPassword: ${role.password}`;
    try {
      if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(text);
      else {
        const ta = document.createElement("textarea");
        ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
        document.body.appendChild(ta); ta.select();
        document.execCommand("copy"); ta.remove();
      }
      setCopiedKey(role.key);
      setTimeout(() => setCopiedKey(""), 2600);
      toast(`${role.name} demo credentials copied.`);
    } catch {
      toast("Copy failed — select the credentials manually.", "error");
    }
  };

  return (
    <section aria-label="Demo account explorer" className="mt-10">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <p className="text-[10px] font-bold uppercase" style={{ color: "#A98239", letterSpacing: ".34em", fontFamily: SPACE }}>Explore every role</p>
          <h2 className="font-display mt-1.5 text-2xl font-extrabold uppercase tracking-tight">Demo Account Explorer</h2>
        </div>
        <p className="text-[11px]" style={{ color: "#696969" }}>Demo accounts for evaluation only.</p>
      </div>
      <span aria-hidden className="my-4 block h-px w-full" style={{ background: `linear-gradient(90deg,#D6AD55,${BORDER} 45%,transparent)` }} />
      <div className="grid gap-3 sm:grid-cols-2">
        {DEMO_ROLES.map((role, i) => {
          const selected = form.email === role.email && form.password === role.password;
          return (
            <article key={role.key}
              className={`relative flex min-w-0 flex-col p-5 transition ${i === DEMO_ROLES.length - 1 ? "sm:col-span-2" : ""}`}
              style={{
                background: selected ? "linear-gradient(150deg,rgba(214,173,85,.16),#111111 62%)" : "linear-gradient(150deg,#191919,#0A0A0A)",
                border: `1px solid ${selected ? "#D6AD55" : BORDER}`,
                borderTop: `2px solid ${selected ? "#F4D184" : "rgba(214,173,85,.35)"}`,
                borderRadius: 2,
                boxShadow: selected ? "0 22px 50px -22px rgba(214,173,85,.5)" : "none",
              }}>
              <div className="flex items-start justify-between gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center text-lg"
                  style={{ background: selected ? "linear-gradient(135deg,#F4D184,#A98239)" : "#202020", color: selected ? "#050505" : "#F4D184", border: `1px solid ${BORDER}`, borderRadius: 2 }}>
                  <FontAwesomeIcon icon={role.icon} />
                </span>
                <span className="text-[10px] font-bold uppercase" style={{ color: "#696969", letterSpacing: ".22em", fontFamily: SPACE }}>
                  {selected ? <span style={{ color: "#F4D184" }}>● Selected</span> : `Role 0${i + 1}`}
                </span>
              </div>
              <h3 className="font-display mt-4 text-lg font-extrabold uppercase tracking-tight">{role.name}</h3>
              <p className="mt-1.5 flex-1 text-[13px] leading-relaxed" style={{ color: "#A1A1A1" }}>{role.description}</p>
              <dl className="mt-4 space-y-1.5 px-3.5 py-3 text-[12.5px]" style={{ background: "#050505", border: `1px solid ${BORDER}`, borderRadius: 2, fontFamily: "'Space Grotesk',ui-monospace,monospace" }}>
                <div className="flex min-w-0 gap-2"><dt className="shrink-0 uppercase" style={{ color: "#696969", fontSize: 10, letterSpacing: ".18em", paddingTop: 2 }}>Email</dt><dd className="min-w-0 break-all" style={{ color: "#F8F8F8" }}>{role.email}</dd></div>
                <div className="flex min-w-0 gap-2"><dt className="shrink-0 uppercase" style={{ color: "#696969", fontSize: 10, letterSpacing: ".18em", paddingTop: 2 }}>Pass</dt><dd className="min-w-0 break-all" style={{ color: "#F4D184" }}>{role.password}</dd></div>
              </dl>
              <div className="mt-4 flex flex-wrap gap-2">
                <button type="button" onClick={() => onUse(role)}
                  className="btn-gold flex-1 justify-center !px-3 !py-2.5 text-[13px]" style={{ borderRadius: 2 }}>
                  {selected ? <><FontAwesomeIcon icon={faCircleCheck} /> Account ready</> : <>Use this account <FontAwesomeIcon icon={faArrowRight} /></>}
                </button>
                <button type="button" onClick={() => copy(role)} aria-label={`Copy ${role.name} demo credentials`}
                  className="btn-ghost justify-center !px-3.5 !py-2.5 text-[13px]" style={{ borderRadius: 2 }}>
                  <FontAwesomeIcon icon={copiedKey === role.key ? faCircleCheck : faCopy} />
                  {copiedKey === role.key ? "Copied" : "Copy"}
                </button>
              </div>
            </article>
          );
        })}
      </div>
      <p className="mt-4 text-[11px] leading-relaxed" style={{ color: "#696969" }}>
        These demo accounts are provided for evaluation of each role dashboard. “Use this account” fills the
        sign-in form above — then press Sign In. Please do not store real personal data in demo accounts.
      </p>
    </section>
  );
}

export function LoginPage() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [remember, setRemember] = useState(false);
  const router = useRouter(); const toast = useToast();

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("ck-remember-email");
      if (saved) { setForm((f) => ({ ...f, email: saved })); setRemember(true); }
    } catch { /* storage unavailable */ }
  }, []);

  const submit = async (e) => {
    e.preventDefault(); setBusy(true); setError("");
    try {
      const d = await api("/api/auth/login", { method: "POST", body: JSON.stringify(form) });
      try {
        if (remember) window.localStorage.setItem("ck-remember-email", form.email);
        else window.localStorage.removeItem("ck-remember-email");
      } catch { /* storage unavailable */ }
      toast(`Welcome back, ${d.user.name}.`);
      router.push(ROLE_HOME[d.user.role]); router.refresh();
    } catch (err) { setError(err.message); toast(err.message, "error"); } finally { setBusy(false); }
  };

  const useDemo = (role) => {
    setForm({ email: role.email, password: role.password });
    setError("");
    toast(`${role.name} demo account filled in — press Sign In.`);
    document.getElementById("ck-login-email")?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  return (
    <Shell wide title="Welcome back" text="Sign in to your Clean Karachi dashboard."
      footer={<>New to Clean Karachi? <Link href="/register" className="font-semibold hover:underline" style={{ color: "#F4D184" }}>Create a free account</Link></>}>
      <form onSubmit={submit} className="space-y-4">
        <ErrorNote error={error} />
        <div><label className="label" htmlFor="ck-login-email">Email</label>
          <input id="ck-login-email" required type="email" autoComplete="email" className="input" style={{ borderRadius: 2 }} placeholder="you@example.com" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
        <PasswordField label="Password" autoComplete="current-password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
        <div className="flex flex-wrap items-center justify-between gap-3">
          <label className="flex cursor-pointer items-center gap-2.5 text-sm" style={{ color: "#A1A1A1" }}>
            <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="accent-[#D6AD55]" style={{ width: 18, height: 18 }} />
            Remember my email
          </label>
          <Link href="/forgot-password" className="text-sm font-medium hover:underline" style={{ color: "#F4D184" }}>Forgot password?</Link>
        </div>
        <button disabled={busy} className="btn-gold w-full justify-center text-base" style={{ borderRadius: 2 }}>
          {busy ? <><FontAwesomeIcon icon={faSpinner} spin /> Signing in…</> : <>Sign In <FontAwesomeIcon icon={faArrowRight} /></>}
        </button>
      </form>
      <DemoExplorer form={form} onUse={useDemo} />
    </Shell>
  );
}

export function RegisterPage() {
  const [form, setForm] = useState({ name: "", email: "", password: "", phone: "", area: AREAS[0], accountType: "citizen", organizationName: "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter(); const toast = useToast();
  const set = (k, v) => setForm({ ...form, [k]: v });
  const submit = async (e) => {
    e.preventDefault(); setBusy(true); setError("");
    try {
      const d = await api("/api/auth/register", { method: "POST", body: JSON.stringify(form) });
      toast("Account created. Welcome to Clean Karachi!");
      if (d.emailVerification !== "sent") toast(`Email verification: ${d.emailVerification}`, "error");
      router.push(ROLE_HOME[d.user.role]); router.refresh();
    } catch (err) { setError(err.message); toast(err.message, "error"); } finally { setBusy(false); }
  };
  return (
    <Shell title="Join Clean Karachi" text="Free for citizens and environmental organizations."
      footer={<>Already have an account? <Link href="/login" className="font-semibold hover:underline" style={{ color: "#F4D184" }}>Sign in</Link></>}>
      <form onSubmit={submit} className="space-y-4">
        <ErrorNote error={error} />
        <div className="grid grid-cols-2 gap-2" role="tablist" aria-label="Account type">
          {[["citizen", "Citizen"], ["organization", "Organization"]].map(([v, label]) => (
            <button key={v} type="button" role="tab" aria-selected={form.accountType === v} onClick={() => set("accountType", v)}
              className="px-4 py-3 text-sm font-bold uppercase tracking-wide transition"
              style={{
                borderRadius: 2, fontFamily: SPACE,
                border: `1px solid ${form.accountType === v ? "#D6AD55" : BORDER}`,
                background: form.accountType === v ? "rgba(214,173,85,.12)" : "#111111",
                color: form.accountType === v ? "#F4D184" : "#A1A1A1",
              }}>{label}</button>
          ))}
        </div>
        {form.accountType === "organization" && (
          <div><label className="label">Organization name *</label><input required className="input" style={{ borderRadius: 2 }} placeholder="e.g. Karachi Green Foundation" value={form.organizationName} onChange={(e) => set("organizationName", e.target.value)} />
            <p className="mt-1.5 text-xs" style={{ color: "#696969" }}>Organizations start as Pending Verification. Campaign creation unlocks after authority verification.</p></div>
        )}
        <div><label className="label">Full name *</label><input required minLength={2} autoComplete="name" className="input" style={{ borderRadius: 2 }} value={form.name} onChange={(e) => set("name", e.target.value)} /></div>
        <div><label className="label">Email *</label><input required type="email" autoComplete="email" className="input" style={{ borderRadius: 2 }} placeholder="you@example.com" value={form.email} onChange={(e) => set("email", e.target.value)} /></div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div><label className="label">Phone</label><input className="input" style={{ borderRadius: 2 }} placeholder="03xx-xxxxxxx" value={form.phone} onChange={(e) => set("phone", e.target.value)} /></div>
          <div><label className="label">Area</label><select className="input" style={{ borderRadius: 2 }} value={form.area} onChange={(e) => set("area", e.target.value)}>{AREAS.map((a) => <option key={a}>{a}</option>)}</select></div>
        </div>
        <PasswordField label="Password (minimum 6 characters)" autoComplete="new-password" minLength={6} value={form.password} onChange={(e) => set("password", e.target.value)} />
        <button disabled={busy} className="btn-gold w-full justify-center text-base" style={{ borderRadius: 2 }}>
          {busy ? <><FontAwesomeIcon icon={faSpinner} spin /> Creating account…</> : <>Create Account <FontAwesomeIcon icon={faArrowRight} /></>}
        </button>
        <p className="text-center text-xs" style={{ color: "#696969" }}>By registering you agree to our <Link href="/terms" className="hover:underline" style={{ color: "#F4D184" }}>Terms</Link> and <Link href="/privacy" className="hover:underline" style={{ color: "#F4D184" }}>Privacy Policy</Link>.</p>
      </form>
    </Shell>
  );
}

export function ForgotPage() {
  const [email, setEmail] = useState(""); const [busy, setBusy] = useState(false); const [message, setMessage] = useState(""); const [error, setError] = useState("");
  const toast = useToast();
  const submit = async (e) => {
    e.preventDefault(); setBusy(true); setError("");
    try { const d = await api("/api/auth/forgot", { method: "POST", body: JSON.stringify({ email }) }); setMessage(d.message); toast("Request received."); }
    catch (err) { setError(err.message); toast(err.message, "error"); } finally { setBusy(false); }
  };
  return (
    <Shell title="Forgot password" text="Enter your account email and we will prepare a reset link."
      footer={<Link href="/login" className="font-semibold hover:underline" style={{ color: "#F4D184" }}>Back to sign in</Link>}>
      {message ? <SuccessNote>{message}</SuccessNote> : (
        <form onSubmit={submit} className="space-y-4">
          <ErrorNote error={error} />
          <div><label className="label">Email</label><input required type="email" autoComplete="email" className="input" style={{ borderRadius: 2 }} value={email} onChange={(e) => setEmail(e.target.value)} /></div>
          <button disabled={busy} className="btn-gold w-full justify-center" style={{ borderRadius: 2 }}>{busy ? <><FontAwesomeIcon icon={faSpinner} spin /> Sending…</> : "Send Reset Link"}</button>
        </form>
      )}
    </Shell>
  );
}

function ResetInner() {
  const params = useSearchParams();
  const token = params.get("token") || "";
  const [password, setPassword] = useState(""); const [busy, setBusy] = useState(false); const [done, setDone] = useState(false); const [error, setError] = useState("");
  const toast = useToast(); const router = useRouter();
  const submit = async (e) => {
    e.preventDefault(); setBusy(true); setError("");
    try { const d = await api("/api/auth/reset", { method: "POST", body: JSON.stringify({ token, password }) }); setDone(true); toast(d.message); setTimeout(() => router.push("/login"), 1400); }
    catch (err) { setError(err.message); toast(err.message, "error"); } finally { setBusy(false); }
  };
  return (
    <Shell title="Reset password" text="Choose a new password for your account."
      footer={<Link href="/login" className="font-semibold hover:underline" style={{ color: "#F4D184" }}>Back to sign in</Link>}>
      {done ? <SuccessNote>Password updated. Redirecting to sign in…</SuccessNote>
        : !token ? <p className="px-4 py-3.5 text-sm" style={{ background: "rgba(220,38,38,.08)", border: "1px solid rgba(220,38,38,.4)", borderLeft: "3px solid #DC2626", borderRadius: 2 }}>This page needs a valid reset link from your email. <Link href="/forgot-password" className="font-semibold" style={{ color: "#F4D184" }}>Request a new link</Link>.</p>
        : (
          <form onSubmit={submit} className="space-y-4">
            <ErrorNote error={error} />
            <PasswordField label="New password (minimum 6 characters)" autoComplete="new-password" minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} />
            <button disabled={busy} className="btn-gold w-full justify-center" style={{ borderRadius: 2 }}>{busy ? <><FontAwesomeIcon icon={faSpinner} spin /> Updating…</> : "Update Password"}</button>
          </form>
        )}
    </Shell>
  );
}
export const ResetPage = () => <Suspense fallback={<div className="skeleton mx-auto my-20 h-80 max-w-md" />}><ResetInner /></Suspense>;

function VerifyInner() {
  const params = useSearchParams(); const token = params.get("token") || "";
  const [state, setState] = useState("Verifying your email…");
  useEffect(() => {
    if (!token) { setState("This page needs a verification link from your email."); return; }
    api("/api/auth/verify", { method: "POST", body: JSON.stringify({ token }) })
      .then((d) => setState(d.message)).catch((e) => setState(e.message));
  }, [token]);
  return <Shell title="Email verification" text={state} footer={<Link href="/login" className="font-semibold hover:underline" style={{ color: "#F4D184" }}>Go to sign in</Link>}><div /></Shell>;
}
export const VerifyPage = () => <Suspense fallback={<div className="skeleton mx-auto my-20 h-64 max-w-md" />}><VerifyInner /></Suspense>;
