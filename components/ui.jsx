"use client";
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCircleCheck, faTriangleExclamation, faXmark, faSpinner } from "@fortawesome/free-solid-svg-icons";
import { statusTone } from "@/lib/constants";

/* Onyx Gold tokens (Stream B shared UI) */
const GOLD = "#D6AD55";
const GOLD_BRIGHT = "#F4D184";
const BORDER = "rgba(214,173,85,.14)";
const SPACE = "'Space Grotesk','Manrope',sans-serif";

const ToastCtx = createContext(() => {});
export const useToast = () => useContext(ToastCtx);
export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const push = useCallback((message, type = "success") => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t.slice(-3), { id, message, type }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 5200);
  }, []);
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <style>{`@keyframes ck-toast-in{from{opacity:0;transform:translateX(28px)}to{opacity:1;transform:none}}@keyframes ck-toast-bar{from{transform:scaleX(1)}to{transform:scaleX(0)}}@media (prefers-reduced-motion:reduce){.ck-toast{animation:none!important}.ck-toast-bar{animation:none!important}}`}</style>
      <div className="fixed bottom-5 right-4 z-[220] flex w-[min(92vw,380px)] flex-col gap-2.5 sm:right-5" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} role={t.type === "error" ? "alert" : "status"}
            className="ck-toast relative flex items-start gap-3 overflow-hidden px-4 py-3.5 text-sm"
            style={{
              background: "linear-gradient(135deg,#191919,#0A0A0A)", color: "#F8F8F8",
              border: `1px solid ${t.type === "error" ? "rgba(220,38,38,.55)" : "rgba(214,173,85,.45)"}`,
              borderLeft: `3px solid ${t.type === "error" ? "#DC2626" : GOLD}`,
              borderRadius: 2, boxShadow: "0 24px 60px -18px rgba(0,0,0,.85)",
              animation: "ck-toast-in .38s cubic-bezier(.22,1,.36,1) both",
            }}>
            <FontAwesomeIcon icon={t.type === "error" ? faTriangleExclamation : faCircleCheck} className="mt-0.5 shrink-0" style={{ color: t.type === "error" ? "#DC2626" : GOLD_BRIGHT }} />
            <span className="min-w-0 flex-1 leading-relaxed">{t.message}</span>
            <button aria-label="Dismiss" onClick={() => setToasts((x) => x.filter((y) => y.id !== t.id))} className="shrink-0 transition hover:opacity-70" style={{ color: "#696969" }}><FontAwesomeIcon icon={faXmark} /></button>
            <span className="ck-toast-bar absolute bottom-0 left-0 h-[2px] w-full origin-left" style={{ background: t.type === "error" ? "#DC2626" : GOLD, animation: "ck-toast-bar 5.2s linear both" }} />
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}

export async function api(path, options = {}) {
  const res = await fetch(path, { headers: { "content-type": "application/json" }, ...options });
  const text = await res.text();
  let json; try { json = JSON.parse(text); } catch { json = { success: false, error: text || "Unexpected server response" }; }
  if (!res.ok || json.success === false) throw new Error(json.error || `Request failed (${res.status})`);
  return json.data;
}

export function ActionButton({ onClick, children, className = "btn-gold", confirm, disabled }) {
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);
  const run = async () => {
    if (busy) return;
    if (confirm && !confirming) { setConfirming(true); clearTimeout(timer.current); timer.current = setTimeout(() => setConfirming(false), 4000); return; }
    clearTimeout(timer.current);
    setConfirming(false); setBusy(true);
    try { await onClick(); } catch (e) { toast(e.message, "error"); } finally { setBusy(false); }
  };
  return (
    <button type="button" disabled={busy || disabled} onClick={run} aria-busy={busy || undefined} className={className}
      style={confirming ? { background: "#DC2626", color: "#fff", borderColor: "#DC2626", boxShadow: "0 0 0 3px rgba(220,38,38,.22)" } : busy ? { opacity: .75, cursor: "wait" } : undefined}>
      {busy ? <FontAwesomeIcon icon={faSpinner} spin /> : null}
      {confirming ? `Confirm: ${confirm}` : children}
    </button>
  );
}

export const Badge = ({ children, tone }) => (
  <span className="badge" style={{
    borderRadius: 2, textTransform: "uppercase", letterSpacing: ".08em", fontFamily: SPACE,
    ...(tone ? { color: tone, borderColor: tone + "66", background: tone + "14" } : { borderColor: BORDER }),
  }}>{children}</span>
);
export const StatusBadge = ({ status }) => <Badge tone={statusTone(status)}>{status}</Badge>;

export function EmptyState({ icon, title, text, action }) {
  return (
    <div className="relative flex flex-col items-center overflow-hidden px-6 py-14 text-center"
      style={{ background: "linear-gradient(160deg,#111111,#0A0A0A)", border: `1px solid ${BORDER}`, borderRadius: 2 }}>
      <span aria-hidden className="pointer-events-none absolute left-3 top-3 h-4 w-4" style={{ borderLeft: `1px solid ${GOLD}`, borderTop: `1px solid ${GOLD}` }} />
      <span aria-hidden className="pointer-events-none absolute right-3 top-3 h-4 w-4" style={{ borderRight: `1px solid ${GOLD}`, borderTop: `1px solid ${GOLD}` }} />
      <span aria-hidden className="pointer-events-none absolute bottom-3 left-3 h-4 w-4" style={{ borderBottom: `1px solid ${GOLD}`, borderLeft: `1px solid ${GOLD}` }} />
      <span aria-hidden className="pointer-events-none absolute bottom-3 right-3 h-4 w-4" style={{ borderBottom: `1px solid ${GOLD}`, borderRight: `1px solid ${GOLD}` }} />
      {icon && (
        <div className="relative mb-5 flex h-16 w-16 items-center justify-center text-[22px]" style={{ color: GOLD_BRIGHT }}>
          <svg aria-hidden viewBox="0 0 64 64" className="absolute inset-0 h-full w-full">
            <circle cx="32" cy="32" r="29" fill="none" stroke={BORDER} strokeDasharray="3 5" />
            <circle cx="32" cy="3" r="2.4" fill={GOLD} />
            <rect x="14" y="14" width="36" height="36" fill="none" stroke="rgba(214,173,85,.35)" transform="rotate(45 32 32)" />
          </svg>
          <FontAwesomeIcon icon={icon} className="relative" />
        </div>
      )}
      <p aria-hidden className="mb-2 text-[10px] font-bold uppercase" style={{ color: "#A98239", letterSpacing: ".32em", fontFamily: SPACE }}>Clean Karachi</p>
      <h3 className="font-display max-w-lg text-xl font-extrabold uppercase tracking-tight sm:text-2xl" style={{ color: "#F8F8F8" }}>{title}</h3>
      <span aria-hidden className="my-4 block h-px w-14" style={{ background: `linear-gradient(90deg,transparent,${GOLD},transparent)` }} />
      <p className="max-w-md text-sm leading-relaxed" style={{ color: "#A1A1A1" }}>{text}</p>
      {action}
    </div>
  );
}
export const SkeletonCards = ({ n = 3 }) => (
  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-hidden>
    {Array.from({ length: n }).map((_, i) => (
      <div key={i} className="skeleton relative h-40 overflow-hidden" style={{ borderRadius: 2, border: `1px solid ${BORDER}` }}>
        <span className="absolute left-5 top-5 block h-px w-10" style={{ background: "rgba(214,173,85,.5)" }} />
        <span className="absolute bottom-5 left-5 block h-2 w-1/2" style={{ background: "rgba(248,248,248,.08)" }} />
      </div>
    ))}
  </div>
);

export function useFetch(path, deps = []) {
  const [data, setData] = useState(null); const [error, setError] = useState(""); const [loading, setLoading] = useState(true);
  const reload = useCallback(async () => {
    setLoading(true);
    try { setData(await api(path)); setError(""); } catch (e) { setError(e.message); } finally { setLoading(false); }
  }, [path]); // eslint-disable-line
  useEffect(() => { reload(); }, [reload, ...deps]); // eslint-disable-line
  return { data, error, loading, reload, setData };
}

export function Modal({ open, onClose, title, children }) {
  const panelRef = useRef(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose; // stable handler: inline onClose props never retrigger effects
  const [mounted, setMounted] = useState(false);
  useEffect(() => { setMounted(true); }, []);

  /* Autofocus ONCE per open; deps contain only `open`, so typing/re-renders never steal focus. */
  useEffect(() => {
    if (!open) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const t = setTimeout(() => {
      const panel = panelRef.current;
      if (!panel) return;
      const field = panel.querySelector("input:not([type=hidden]):not([type=file]),select,textarea");
      (field || panel).focus({ preventScroll: true });
    }, 30);
    const onKey = (e) => { if (e.key === "Escape") closeRef.current?.(); };
    document.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(t);
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open ]);

  if (!open || !mounted) return null;
  return createPortal(
    <div className="fixed inset-0 z-[180] flex items-end justify-center p-0 sm:items-center sm:p-5"
      style={{ background: "rgba(5,5,5,.82)", backdropFilter: "blur(6px)", WebkitBackdropFilter: "blur(6px)" }}
      onMouseDown={(e) => { if (e.target === e.currentTarget) closeRef.current?.(); }}>
      <style>{`@keyframes ck-modal-in{from{opacity:0;transform:translateY(22px) scale(.985)}to{opacity:1;transform:none}}@media (prefers-reduced-motion:reduce){.ck-modal{animation:none!important}}`}</style>
      <div ref={panelRef} tabIndex={-1} role="dialog" aria-modal="true" aria-label={title}
        className="ck-modal max-h-[94dvh] w-full max-w-lg overflow-y-auto outline-none sm:max-h-[92vh]"
        style={{
          background: "linear-gradient(165deg,#191919,#0A0A0A 60%)", color: "#F8F8F8",
          border: "1px solid rgba(214,173,85,.32)", borderTop: `2px solid ${GOLD}`, borderRadius: 2,
          boxShadow: "0 40px 100px -20px rgba(0,0,0,.9)", animation: "ck-modal-in .36s cubic-bezier(.22,1,.36,1) both",
        }}>
        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 px-5 py-4 sm:px-6"
          style={{ background: "rgba(10,10,10,.94)", borderBottom: `1px solid ${BORDER}`, backdropFilter: "blur(8px)" }}>
          <div className="min-w-0">
            <p aria-hidden className="mb-1 text-[9px] font-bold uppercase" style={{ color: "#A98239", letterSpacing: ".3em", fontFamily: SPACE }}>Clean Karachi</p>
            <h3 className="font-display break-words text-lg font-extrabold leading-snug tracking-tight">{title}</h3>
          </div>
          <button type="button" aria-label="Close" onClick={() => closeRef.current?.()}
            className="flex h-9 w-9 shrink-0 items-center justify-center transition hover:rotate-90"
            style={{ color: "#A1A1A1", border: `1px solid ${BORDER}`, borderRadius: 2, background: "#111111" }}>
            <FontAwesomeIcon icon={faXmark} />
          </button>
        </div>
        <div className="px-5 py-5 sm:px-6 sm:py-6">{children}</div>
      </div>
    </div>,
    document.body
  );
}

export async function uploadImage(file) {
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) throw new Error("Only JPG, PNG or WebP images are allowed.");
  if (file.size > 2 * 1024 * 1024) throw new Error("Image must be 2 MB or smaller.");
  const form = new FormData(); form.append("file", file);
  const res = await fetch("/api/upload", { method: "POST", body: form });
  const json = await res.json().catch(() => ({}));
  if (!res.ok || !json.success) throw new Error(json.error || "Upload failed");
  return json.data.url;
}
export const fmtDate = (d) => d ? new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "—";
export const fmtDateTime = (d) => d ? new Date(d).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) : "—";
