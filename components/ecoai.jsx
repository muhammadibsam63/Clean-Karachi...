"use client";
import { useEffect, useRef, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faLeaf, faXmark, faPaperPlane, faTrash, faRotateRight } from "@fortawesome/free-solid-svg-icons";
import { api, useToast } from "./ui";

const SUGGESTIONS = ["How do I report garbage?", "How do I recycle plastic?", "What goes in organic waste?", "How do reward points work?", "How can I join a cleanup campaign?"];
const BORDER = "rgba(214,173,85,.14)";
const SPACE = "'Space Grotesk','Manrope',sans-serif";
const ECO_CSS = `
@keyframes ck-eco-in{from{opacity:0;transform:translateY(18px) scale(.985)}to{opacity:1;transform:none}}
@keyframes ck-orb-spin{to{transform:rotate(360deg)}}
@keyframes ck-orb-spin-rev{to{transform:rotate(-360deg)}}
@keyframes ck-orb-pulse{0%,100%{opacity:.55;transform:scale(1)}50%{opacity:1;transform:scale(1.12)}}
@keyframes ck-typing{0%,60%,100%{transform:translateY(0);opacity:.4}30%{transform:translateY(-4px);opacity:1}}
@keyframes ck-msg-in{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
.ck-eco-panel{animation:ck-eco-in .38s cubic-bezier(.22,1,.36,1) both}
.ck-eco-msg{animation:ck-msg-in .32s ease both}
.ck-orb-ring{transform-origin:50% 50%;animation:ck-orb-spin 14s linear infinite}
.ck-orb-ring-rev{transform-origin:50% 50%;animation:ck-orb-spin-rev 22s linear infinite}
.ck-orb-core{transform-origin:50% 50%;animation:ck-orb-pulse 2.6s ease-in-out infinite}
.ck-typing-dot{width:7px;height:7px;border-radius:50%;background:#D6AD55;animation:ck-typing 1.1s ease-in-out infinite}
@media (prefers-reduced-motion:reduce){.ck-eco-panel,.ck-eco-msg,.ck-orb-ring,.ck-orb-ring-rev,.ck-orb-core,.ck-typing-dot{animation:none!important}}
`;

function EcoOrb({ size = 44, busy = false }) {
  return (
    <svg aria-hidden viewBox="0 0 64 64" style={{ width: size, height: size }} className="shrink-0">
      <circle cx="32" cy="32" r="29" fill="none" stroke={BORDER} />
      <g className="ck-orb-ring">
        <circle cx="32" cy="32" r="24" fill="none" stroke="rgba(214,173,85,.5)" strokeDasharray="4 7" />
        <circle cx="32" cy="8" r="2.6" fill="#F4D184" />
        <circle cx="53" cy="44" r="1.8" fill="#D6AD55" />
      </g>
      <g className="ck-orb-ring-rev">
        <ellipse cx="32" cy="32" rx="18" ry="8" fill="none" stroke="rgba(214,173,85,.35)" transform="rotate(-24 32 32)" />
        <circle cx="14" cy="40" r="1.6" fill="#A98239" />
      </g>
      <circle className="ck-orb-core" cx="32" cy="32" r={busy ? 8 : 6.5} fill="#D6AD55" />
      <circle cx="32" cy="32" r="3" fill="#050505" />
    </svg>
  );
}

export function EcoAI() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([{ role: "assistant", content: "Assalam-o-Alaikum! I am EcoAI, your environmental assistant. Ask me about waste segregation, recycling, reporting garbage, campaigns or urban cooling." }]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [label, setLabel] = useState("EcoAI · environmental guidance");
  const [conversationId, setConversationId] = useState(null);
  const [history, setHistory] = useState([]);
  const bottom = useRef(null); const inputRef = useRef(null); const toast = useToast();

  useEffect(() => { bottom.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, busy, open]);
  useEffect(() => { if (open) api("/api/ai/chat").then((d) => setHistory(d.items)).catch(() => {}); }, [open ]);
  useEffect(() => {
    if (!open) return undefined;
    const t = setTimeout(() => inputRef.current?.focus({ preventScroll: true }), 60);
    const onKey = (e) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("keydown", onKey);
    return () => { clearTimeout(t); document.removeEventListener("keydown", onKey); };
  }, [open ]);

  const send = async (text) => {
    const msg = (text || input).trim();
    if (!msg || busy) return;
    setInput(""); setBusy(true);
    const next = [...messages, { role: "user", content: msg }];
    setMessages(next);
    try {
      const d = await api("/api/ai/chat", { method: "POST", body: JSON.stringify({ message: msg, ...(conversationId ? { conversationId } : {}), history: next.slice(-8) }) });
      setMessages([...next, { role: "assistant", content: d.reply }]);
      setLabel(d.label); if (d.conversationId) setConversationId(d.conversationId);
    } catch (e) {
      const friendly = /busy/i.test(e.message || "")
        ? "EcoAI is busy right now. Please wait a minute and try again."
        : "Sorry, I could not reach EcoAI just now. Please try again in a moment — or ask me about recycling, reporting garbage or cleanup campaigns.";
      setMessages([...next, { role: "assistant", content: friendly }]);
    } finally { setBusy(false); setTimeout(() => inputRef.current?.focus({ preventScroll: true }), 30); }
  };
  const newChat = () => { setMessages([{ role: "assistant", content: "New conversation started. How can EcoAI help you today?" }]); setConversationId(null); };
  const removeChat = async (id) => { try { await api("/api/ai/chat", { method: "DELETE", body: JSON.stringify({ id }) }); setHistory(history.filter((h) => h._id !== id)); toast("Conversation deleted."); } catch (e) { toast(e.message, "error"); } };
  const loadChat = (c) => { setMessages(c.messages.map((m) => ({ role: m.role, content: m.content }))); setConversationId(c._id); };

  return (
    <>
      <style>{ECO_CSS}</style>
      <button onClick={() => setOpen(!open)} aria-label={open ? "Close EcoAI assistant" : "Open EcoAI assistant"} aria-expanded={open}
        className="fixed bottom-5 left-4 z-[120] flex items-center gap-2.5 py-2.5 pl-3 pr-5 text-sm font-extrabold uppercase tracking-wider transition hover:-translate-y-0.5 sm:left-5"
        style={{
          background: "linear-gradient(135deg,#F4D184,#D6AD55 55%,#A98239)", color: "#050505", borderRadius: 2,
          border: "1px solid rgba(244,209,132,.7)", boxShadow: "0 18px 44px -12px rgba(214,173,85,.55)", fontFamily: SPACE,
        }}>
        <FontAwesomeIcon icon={open ? faXmark : faLeaf} /> EcoAI
        <span aria-hidden className="h-1.5 w-1.5 rounded-full" style={{ background: "#050505", opacity: busy ? 1 : .45 }} />
      </button>
      {open && (
        <div className="ck-eco-panel fixed bottom-24 left-3 right-3 z-[120] flex h-[min(640px,80dvh)] flex-col overflow-hidden sm:left-5 sm:right-auto sm:w-[430px] sm:max-w-[calc(100vw-2.5rem)]"
          role="dialog" aria-label="EcoAI chat"
          style={{ background: "linear-gradient(170deg,#111111,#050505 55%)", border: "1px solid rgba(214,173,85,.35)", borderTop: "2px solid #D6AD55", borderRadius: 2, boxShadow: "0 44px 100px -24px rgba(0,0,0,.92)", color: "#F8F8F8" }}>
          <div className="relative flex items-center gap-3 px-4 py-3.5" style={{ borderBottom: `1px solid ${BORDER}`, background: "rgba(25,25,25,.72)" }}>
            <EcoOrb size={46} busy={busy} />
            <div className="min-w-0 flex-1 leading-tight">
              <p className="font-display text-base font-extrabold uppercase tracking-wide">EcoAI <span style={{ color: "#F4D184" }}>Assistant</span></p>
              <p className="mt-0.5 truncate text-[11px]" style={{ color: "#A1A1A1" }}>{busy ? "EcoAI is thinking…" : label}</p>
            </div>
            <button aria-label="New conversation" title="New conversation" onClick={newChat} className="flex h-9 w-9 items-center justify-center transition hover:text-[#F4D184]" style={{ color: "#A1A1A1", border: `1px solid ${BORDER}`, borderRadius: 2, background: "#0A0A0A" }}><FontAwesomeIcon icon={faRotateRight} /></button>
            <button aria-label="Close EcoAI" onClick={() => setOpen(false)} className="flex h-9 w-9 items-center justify-center transition hover:rotate-90 hover:text-[#F4D184]" style={{ color: "#A1A1A1", border: `1px solid ${BORDER}`, borderRadius: 2, background: "#0A0A0A" }}><FontAwesomeIcon icon={faXmark} /></button>
          </div>
          {history.length > 0 && (
            <div className="flex gap-2 overflow-x-auto px-3 py-2.5" style={{ borderBottom: `1px solid ${BORDER}` }}>
              {history.slice(0, 6).map((h) => (
                <span key={h._id} className="flex shrink-0 items-center gap-1 py-1 pl-3 pr-1 text-xs" style={{ border: `1px solid ${BORDER}`, background: "#191919", color: "#A1A1A1", borderRadius: 2 }}>
                  <button onClick={() => loadChat(h)} className="max-w-[140px] truncate transition hover:text-[#F4D184]">{h.title || "Conversation"}</button>
                  <button aria-label="Delete conversation" onClick={() => removeChat(h._id)} className="px-1 transition hover:text-[#DC2626]" style={{ color: "#696969" }}><FontAwesomeIcon icon={faTrash} className="text-[10px]" /></button>
                </span>
              ))}
            </div>
          )}
          <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4" style={{ background: "radial-gradient(420px 220px at 85% 0%,rgba(214,173,85,.07),transparent 65%)" }}>
            {messages.map((m, i) => (
              <div key={i} className={`ck-eco-msg flex items-end gap-2 ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                {m.role !== "user" && <EcoOrb size={26} />}
                <div className="max-w-[84%] whitespace-pre-wrap break-words px-4 py-3 text-sm leading-relaxed"
                  style={m.role === "user"
                    ? { background: "linear-gradient(135deg,#F4D184,#D6AD55)", color: "#050505", fontWeight: 600, borderRadius: "2px 2px 0 2px" }
                    : { background: "#191919", color: "#F8F8F8", border: `1px solid ${BORDER}`, borderLeft: "2px solid #D6AD55", borderRadius: "2px 2px 2px 0" }}>
                  {m.content}
                </div>
              </div>
            ))}
            {busy && (
              <div className="ck-eco-msg flex items-end gap-2" aria-label="EcoAI is typing">
                <EcoOrb size={26} busy />
                <div className="flex w-fit items-center gap-1.5 px-4 py-3.5" style={{ background: "#191919", border: `1px solid ${BORDER}`, borderLeft: "2px solid #D6AD55", borderRadius: "2px 2px 2px 0" }}>
                  <span className="ck-typing-dot" /><span className="ck-typing-dot" style={{ animationDelay: ".15s" }} /><span className="ck-typing-dot" style={{ animationDelay: ".3s" }} />
                </div>
              </div>
            )}
            <div ref={bottom} />
          </div>
          <div className="px-3 py-3" style={{ borderTop: `1px solid ${BORDER}`, background: "rgba(10,10,10,.88)" }}>
            <div className="mb-2.5 flex flex-wrap gap-1.5">
              {SUGGESTIONS.map((s) => (
                <button key={s} onClick={() => send(s)} disabled={busy}
                  className="px-3 py-1.5 text-xs transition hover:border-[#D6AD55] hover:text-[#F4D184] disabled:opacity-50"
                  style={{ border: `1px solid ${BORDER}`, background: "#191919", color: "#A1A1A1", borderRadius: 2 }}>{s}</button>
              ))}
            </div>
            <div className="flex gap-2">
              <input ref={inputRef} value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && send()} placeholder="Ask EcoAI anything…" className="input min-w-0 flex-1" style={{ borderRadius: 2 }} aria-label="Message EcoAI" />
              <button onClick={() => send()} disabled={busy || !input.trim()} aria-label="Send" className="btn-gold shrink-0 !px-4 disabled:opacity-50" style={{ borderRadius: 2 }}><FontAwesomeIcon icon={faPaperPlane} /></button>
            </div>
            <p className="mt-2 text-center text-[11px]" style={{ color: "#696969" }}>AI guidance only — EcoAI never approves reports or invents AQI/weather values.</p>
          </div>
        </div>
      )}
    </>
  );
}
