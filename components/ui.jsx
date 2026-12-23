"use client";
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCircleCheck, faTriangleExclamation, faXmark, faSpinner } from "@fortawesome/free-solid-svg-icons";
import { statusTone } from "@/lib/constants";

const ToastCtx = createContext(() => {});
export const useToast = () => useContext(ToastCtx);
export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const push = useCallback((message, type = "success") => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, message, type }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 5200);
  }, []);
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="fixed bottom-5 right-5 z-[200] flex w-[min(92vw,360px)] flex-col gap-2" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className="fade-up flex items-start gap-3 rounded-xl border px-4 py-3 text-sm shadow-card"
            style={{ background: "#242424", borderColor: t.type === "error" ? "#DC2626" : "#D6AD55" }}>
            <FontAwesomeIcon icon={t.type === "error" ? faTriangleExclamation : faCircleCheck} className="mt-0.5" style={{ color: t.type === "error" ? "#DC2626" : "#D6AD55" }} />
            <span className="flex-1 text-paper">{t.message}</span>
            <button aria-label="Dismiss" onClick={() => setToasts((x) => x.filter((y) => y.id !== t.id))}><FontAwesomeIcon icon={faXmark} className="text-mute" /></button>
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
  const run = async () => {
    if (confirm && !confirming) { setConfirming(true); setTimeout(() => setConfirming(false), 4000); return; }
    setConfirming(false); setBusy(true);
    try { await onClick(); } catch (e) { toast(e.message, "error"); } finally { setBusy(false); }
  };
  return (
    <button type="button" disabled={busy || disabled} onClick={run} className={className} style={confirming ? { background: "#DC2626", color: "#fff", borderColor: "#DC2626" } : undefined}>
      {busy ? <FontAwesomeIcon icon={faSpinner} spin /> : null}
      {confirming ? `Confirm: ${confirm}` : children}
    </button>
  );
}

export const Badge = ({ children, tone }) => (
  <span className="badge" style={tone ? { color: tone, borderColor: tone + "66", background: tone + "14" } : undefined}>{children}</span>
);
export const StatusBadge = ({ status }) => <Badge tone={statusTone(status)}>{status}</Badge>;

export function EmptyState({ icon, title, text, action }) {
  return (
    <div className="card flex flex-col items-center px-6 py-12 text-center">
      {icon && <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full border border-line bg-ink2 text-xl text-gold"><FontAwesomeIcon icon={icon} /></div>}
      <h3 className="font-display text-lg font-bold text-paper">{title}</h3>
      <p className="mt-1 max-w-md text-sm text-sub">{text}</p>
      {action}
    </div>
  );
}
export const SkeletonCards = ({ n = 3 }) => (
  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{Array.from({ length: n }).map((_, i) => <div key={i} className="skeleton h-40" />)}</div>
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
  const ref = useRef(null);
  useEffect(() => { if (open) ref.current?.querySelector("input,select,textarea,button")?.focus(); }, [open ]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[150] flex items-end justify-center bg-black/70 p-3 sm:items-center" onClick={onClose}>
      <div ref={ref} className="fade-up max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-line bg-card p-6" onClick={(e) => e.stopPropagation()} role="dialog" aria-label={title}>
        <div className="mb-4 flex items-center justify-between">
          <h3 className="font-display text-lg font-bold">{title}</h3>
          <button aria-label="Close" onClick={onClose} className="text-mute hover:text-gold"><FontAwesomeIcon icon={faXmark} /></button>
        </div>
        {children}
      </div>
    </div>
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
