"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faLeaf, faSpinner, faCircleCheck, faEye, faEyeSlash } from "@fortawesome/free-solid-svg-icons";
import { api, useToast } from "./ui";
import { AREAS, ROLE_HOME } from "@/lib/constants";

const Shell = ({ title, text, children, footer }) => (
  <div className="mx-auto flex max-w-7xl items-center justify-center px-4 py-16 sm:px-6">
    <div className="card w-full max-w-md p-8 shadow-card">
      <div className="mb-6 text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gold text-2xl text-ink shadow-gold"><FontAwesomeIcon icon={faLeaf} /></span>
        <h1 className="font-display mt-4 text-2xl font-extrabold">{title}</h1>
        <p className="mt-1.5 text-sm text-sub">{text}</p>
      </div>
      {children}
      {footer && <div className="mt-6 text-center text-sm text-sub">{footer}</div>}
    </div>
  </div>
);

function PasswordField({ label, value, onChange, autoComplete }) {
  const [show, setShow] = useState(false);
  return (
    <div><label className="label">{label}</label>
      <div className="relative">
        <input required type={show ? "text" : "password"} autoComplete={autoComplete} className="input !pr-11" value={value} onChange={onChange} />
        <button type="button" aria-label={show ? "Hide password" : "Show password"} onClick={() => setShow(!show)} className="absolute right-3.5 top-3.5 text-mute hover:text-gold"><FontAwesomeIcon icon={show ? faEyeSlash : faEye} /></button>
      </div>
    </div>
  );
}

export function LoginPage() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [busy, setBusy] = useState(false);
  const router = useRouter(); const toast = useToast();
  const submit = async (e) => {
    e.preventDefault(); setBusy(true);
    try {
      const d = await api("/api/auth/login", { method: "POST", body: JSON.stringify(form) });
      toast(`Welcome back, ${d.user.name}.`);
      router.push(ROLE_HOME[d.user.role]); router.refresh();
    } catch (err) { toast(err.message, "error"); } finally { setBusy(false); }
  };
  return (
    <Shell title="Welcome back" text="Sign in to your CleanKarachi dashboard."
      footer={<>New to CleanKarachi? <Link href="/register" className="font-semibold text-gold hover:underline">Create a free account</Link></>}>
      <form onSubmit={submit} className="space-y-4">
        <div><label className="label">Email</label><input required type="email" autoComplete="email" className="input" placeholder="you@example.com" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
        <PasswordField label="Password" autoComplete="current-password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
        <div className="text-right"><Link href="/forgot-password" className="text-sm font-medium text-gold hover:underline">Forgot password?</Link></div>
        <button disabled={busy} className="btn-gold w-full justify-center text-base">{busy ? <><FontAwesomeIcon icon={faSpinner} spin /> Signing in…</> : "Sign In"}</button>
      </form>
    </Shell>
  );
}

export function RegisterPage() {
  const [form, setForm] = useState({ name: "", email: "", password: "", phone: "", area: AREAS[0], accountType: "citizen", organizationName: "" });
  const [busy, setBusy] = useState(false);
  const router = useRouter(); const toast = useToast();
  const set = (k, v) => setForm({ ...form, [k]: v });
  const submit = async (e) => {
    e.preventDefault(); setBusy(true);
    try {
      const d = await api("/api/auth/register", { method: "POST", body: JSON.stringify(form) });
      toast("Account created. Welcome to CleanKarachi!");
      if (d.emailVerification !== "sent") toast(`Email verification: ${d.emailVerification}`, "error");
      router.push(ROLE_HOME[d.user.role]); router.refresh();
    } catch (err) { toast(err.message, "error"); } finally { setBusy(false); }
  };
  return (
    <Shell title="Join CleanKarachi" text="Free for citizens and environmental organizations."
      footer={<>Already have an account? <Link href="/login" className="font-semibold text-gold hover:underline">Sign in</Link></>}>
      <form onSubmit={submit} className="space-y-4">
        <div className="grid grid-cols-2 gap-2" role="tablist" aria-label="Account type">
          {[["citizen", "Citizen"], ["organization", "Organization"]].map(([v, label]) => (
            <button key={v} type="button" onClick={() => set("accountType", v)} className={`rounded-xl border px-4 py-3 text-sm font-bold transition ${form.accountType === v ? "border-gold bg-gold/10 text-goldbright" : "border-line bg-ink2 text-sub"}`}>{label}</button>
          ))}
        </div>
        {form.accountType === "organization" && (
          <div><label className="label">Organization name *</label><input required className="input" placeholder="e.g. Karachi Green Foundation" value={form.organizationName} onChange={(e) => set("organizationName", e.target.value)} />
            <p className="mt-1.5 text-xs text-mute">Organizations start as Pending Verification. Campaign creation unlocks after authority verification.</p></div>
        )}
        <div><label className="label">Full name *</label><input required minLength={2} autoComplete="name" className="input" value={form.name} onChange={(e) => set("name", e.target.value)} /></div>
        <div><label className="label">Email *</label><input required type="email" autoComplete="email" className="input" placeholder="you@example.com" value={form.email} onChange={(e) => set("email", e.target.value)} /></div>
        <div className="grid grid-cols-2 gap-3">
          <div><label className="label">Phone</label><input className="input" placeholder="03xx-xxxxxxx" value={form.phone} onChange={(e) => set("phone", e.target.value)} /></div>
          <div><label className="label">Area</label><select className="input" value={form.area} onChange={(e) => set("area", e.target.value)}>{AREAS.map((a) => <option key={a}>{a}</option>)}</select></div>
        </div>
        <PasswordField label="Password (minimum 6 characters)" autoComplete="new-password" value={form.password} onChange={(e) => set("password", e.target.value)} />
        <button disabled={busy} className="btn-gold w-full justify-center text-base">{busy ? <><FontAwesomeIcon icon={faSpinner} spin /> Creating account…</> : "Create Account"}</button>
        <p className="text-center text-xs text-mute">By registering you agree to our <Link href="/terms" className="text-gold hover:underline">Terms</Link> and <Link href="/privacy" className="text-gold hover:underline">Privacy Policy</Link>.</p>
      </form>
    </Shell>
  );
}

export function ForgotPage() {
  const [email, setEmail] = useState(""); const [busy, setBusy] = useState(false); const [message, setMessage] = useState("");
  const toast = useToast();
  const submit = async (e) => {
    e.preventDefault(); setBusy(true);
    try { const d = await api("/api/auth/forgot", { method: "POST", body: JSON.stringify({ email }) }); setMessage(d.message); toast("Request received."); }
    catch (err) { toast(err.message, "error"); } finally { setBusy(false); }
  };
  return (
    <Shell title="Forgot password" text="Enter your account email and we will prepare a reset link."
      footer={<Link href="/login" className="font-semibold text-gold hover:underline">Back to sign in</Link>}>
      {message ? <p className="rounded-xl border border-gold/40 bg-gold/10 px-4 py-3.5 text-sm text-paper"><FontAwesomeIcon icon={faCircleCheck} className="mr-2 text-gold" />{message}</p> : (
        <form onSubmit={submit} className="space-y-4">
          <div><label className="label">Email</label><input required type="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} /></div>
          <button disabled={busy} className="btn-gold w-full justify-center">{busy ? <><FontAwesomeIcon icon={faSpinner} spin /> Sending…</> : "Send Reset Link"}</button>
        </form>
      )}
    </Shell>
  );
}

function ResetInner() {
  const params = useSearchParams();
  const token = params.get("token") || "";
  const [password, setPassword] = useState(""); const [busy, setBusy] = useState(false); const [done, setDone] = useState(false);
  const toast = useToast(); const router = useRouter();
  const submit = async (e) => {
    e.preventDefault(); setBusy(true);
    try { const d = await api("/api/auth/reset", { method: "POST", body: JSON.stringify({ token, password }) }); setDone(true); toast(d.message); setTimeout(() => router.push("/login"), 1400); }
    catch (err) { toast(err.message, "error"); } finally { setBusy(false); }
  };
  return (
    <Shell title="Reset password" text="Choose a new password for your account."
      footer={<Link href="/login" className="font-semibold text-gold hover:underline">Back to sign in</Link>}>
      {done ? <p className="rounded-xl border border-gold/40 bg-gold/10 px-4 py-3.5 text-sm"><FontAwesomeIcon icon={faCircleCheck} className="mr-2 text-gold" />Password updated. Redirecting to sign in…</p>
        : !token ? <p className="rounded-xl border border-danger/40 bg-danger/10 px-4 py-3.5 text-sm">This page needs a valid reset link from your email. <Link href="/forgot-password" className="font-semibold text-gold">Request a new link</Link>.</p>
        : (
          <form onSubmit={submit} className="space-y-4">
            <PasswordField label="New password (minimum 6 characters)" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} />
            <button disabled={busy} className="btn-gold w-full justify-center">{busy ? <><FontAwesomeIcon icon={faSpinner} spin /> Updating…</> : "Update Password"}</button>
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
  return <Shell title="Email verification" text={state} footer={<Link href="/login" className="font-semibold text-gold hover:underline">Go to sign in</Link>}><div /></Shell>;
}
export const VerifyPage = () => <Suspense fallback={<div className="skeleton mx-auto my-20 h-64 max-w-md" />}><VerifyInner /></Suspense>;
