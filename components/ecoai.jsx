"use client";
import { useEffect, useRef, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faLeaf, faXmark, faPaperPlane, faTrash, faRotateRight } from "@fortawesome/free-solid-svg-icons";
import { api, useToast } from "./ui";

const SUGGESTIONS = ["How do I report garbage?", "How do I recycle plastic?", "What goes in organic waste?", "How do reward points work?", "How can I join a cleanup campaign?"];

export function EcoAI() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([{ role: "assistant", content: "Assalam-o-Alaikum! I am EcoAI, your environmental assistant. Ask me about waste segregation, recycling, reporting garbage, campaigns or urban cooling." }]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [label, setLabel] = useState("EcoAI · environmental guidance");
  const [conversationId, setConversationId] = useState(null);
  const [history, setHistory] = useState([]);
  const bottom = useRef(null); const toast = useToast();

  useEffect(() => { bottom.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, busy, open]);
  useEffect(() => { if (open) api("/api/ai/chat").then((d) => setHistory(d.items)).catch(() => {}); }, [open ]);

  const send = async (text) => {
    const msg = (text || input).trim();
    if (!msg || busy) return;
    setInput(""); setBusy(true);
    const next = [...messages, { role: "user", content: msg }];
    setMessages(next);
    try {
      const d = await api("/api/ai/chat", { method: "POST", body: JSON.stringify({ message: msg, conversationId, history: next.slice(-8) }) });
      setMessages([...next, { role: "assistant", content: d.reply }]);
      setLabel(d.label); if (d.conversationId) setConversationId(d.conversationId);
    } catch (e) {
      setMessages([...next, { role: "assistant", content: `Sorry, EcoAI could not answer right now: ${e.message}` }]);
    } finally { setBusy(false); }
  };
  const newChat = () => { setMessages([{ role: "assistant", content: "New conversation started. How can EcoAI help you today?" }]); setConversationId(null); };
  const removeChat = async (id) => { try { await api("/api/ai/chat", { method: "DELETE", body: JSON.stringify({ id }) }); setHistory(history.filter((h) => h._id !== id)); toast("Conversation deleted."); } catch (e) { toast(e.message, "error"); } };
  const loadChat = (c) => { setMessages(c.messages.map((m) => ({ role: m.role, content: m.content }))); setConversationId(c._id); };

  return (
    <>
      <button onClick={() => setOpen(!open)} aria-label="Open EcoAI assistant"
        className="fixed bottom-5 left-5 z-[120] flex items-center gap-2 rounded-full bg-gold py-3 pl-4 pr-5 font-bold text-ink shadow-gold transition hover:bg-goldhover">
        <FontAwesomeIcon icon={open ? faXmark : faLeaf} /> EcoAI
      </button>
      {open && (
        <div className="fade-up fixed bottom-24 left-3 right-3 z-[120] flex h-[min(620px,78vh)] flex-col overflow-hidden rounded-2xl border border-line bg-card shadow-card sm:left-5 sm:right-auto sm:w-[420px]" role="dialog" aria-label="EcoAI chat">
          <div className="flex items-center gap-3 border-b border-line bg-ink2 px-4 py-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-gold text-ink"><FontAwesomeIcon icon={faLeaf} /></span>
            <div className="flex-1 leading-tight">
              <p className="font-display font-bold">EcoAI Assistant</p>
              <p className="text-[11px] text-mute">{label}</p>
            </div>
            <button aria-label="New conversation" onClick={newChat} className="text-sub hover:text-gold"><FontAwesomeIcon icon={faRotateRight} /></button>
            <button aria-label="Close EcoAI" onClick={() => setOpen(false)} className="text-sub hover:text-gold"><FontAwesomeIcon icon={faXmark} /></button>
          </div>
          {history.length > 0 && (
            <div className="flex gap-2 overflow-x-auto border-b border-line px-3 py-2">
              {history.slice(0, 6).map((h) => (
                <span key={h._id} className="flex shrink-0 items-center gap-1 rounded-full border border-line bg-ink2 py-1 pl-3 pr-1 text-xs text-sub">
                  <button onClick={() => loadChat(h)} className="max-w-[140px] truncate hover:text-goldbright">{h.title || "Conversation"}</button>
                  <button aria-label="Delete conversation" onClick={() => removeChat(h._id)} className="px-1 text-mute hover:text-danger"><FontAwesomeIcon icon={faTrash} className="text-[10px]" /></button>
                </span>
              ))}
            </div>
          )}
          <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                <div className={`max-w-[86%] whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm leading-relaxed ${m.role === "user" ? "bg-gold font-medium text-ink" : "border border-line bg-ink2 text-paper"}`}>{m.content}</div>
              </div>
            ))}
            {busy && <div className="flex items-center gap-1.5 rounded-2xl border border-line bg-ink2 px-4 py-3 w-fit"><span className="typing-dot" /><span className="typing-dot" style={{ animationDelay: ".15s" }} /><span className="typing-dot" style={{ animationDelay: ".3s" }} /></div>}
            <div ref={bottom} />
          </div>
          <div className="border-t border-line px-3 py-3">
            <div className="mb-2.5 flex flex-wrap gap-1.5">
              {SUGGESTIONS.map((s) => <button key={s} onClick={() => send(s)} disabled={busy} className="rounded-full border border-line bg-ink2 px-3 py-1.5 text-xs text-sub transition hover:border-gold hover:text-goldbright disabled:opacity-50">{s}</button>)}
            </div>
            <div className="flex gap-2">
              <input value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && send()} placeholder="Ask EcoAI anything…" className="input flex-1" aria-label="Message EcoAI" />
              <button onClick={() => send()} disabled={busy || !input.trim()} aria-label="Send" className="btn-gold !px-4 disabled:opacity-50"><FontAwesomeIcon icon={faPaperPlane} /></button>
            </div>
            <p className="mt-2 text-center text-[11px] text-mute">AI guidance only — EcoAI never approves reports or invents AQI/weather values.</p>
          </div>
        </div>
      )}
    </>
  );
}
