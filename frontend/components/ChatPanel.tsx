"use client";

import { useEffect, useRef, useState } from "react";
import type { AgentStatus, Message } from "@/hooks/useVoiceAgent";

const suggestions = ["Hi, how are you?", "Tell me a joke", "What's your name?", "Mausam kaisa hai?"];

export default function ChatPanel({
  messages,
  interim,
  status,
  onSend,
  onClear,
}: {
  messages: Message[];
  interim: string;
  status: AgentStatus;
  onSend: (text: string) => void;
  onClear: () => void;
}) {
  const [draft, setDraft] = useState("");
  const endRef = useRef<HTMLDivElement>(null);
  const busy = status === "thinking" || status === "speaking";

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, interim, status]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (busy || !draft.trim()) return;
    onSend(draft);
    setDraft("");
  };

  return (
    <section className="card chat">
      <header className="chat__head">
        <div>
          <h2>Conversation</h2>
          <p>{messages.length ? `${messages.length} messages` : "Nothing yet. Say hi!"}</p>
        </div>
        {messages.length > 0 && (
          <button className="ghost-btn" onClick={onClear}>Clear</button>
        )}
      </header>

      <div className="chat__body">
        {messages.length === 0 && !interim && (
          <div className="empty">
            <div className="empty__emoji">👋</div>
            <p>Tap the mic and start speaking, or try one of these:</p>
            <div className="chips">
              {suggestions.map((s) => (
                <button key={s} className="chip" onClick={() => onSend(s)} disabled={busy}>
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((m) => (
          <div key={m.id} className={`bubble-row bubble-row--${m.role}`}>
            {m.role === "assistant" && <span className="avatar">Y</span>}
            <div className={`bubble bubble--${m.role}`}>
              <p>{m.text || <span className="caret" />}</p>
              <time>{m.time}</time>
            </div>
          </div>
        ))}

        {interim && (
          <div className="bubble-row bubble-row--user">
            <div className="bubble bubble--user bubble--interim">
              <p>{interim}</p>
            </div>
          </div>
        )}

        {status === "thinking" && (
          <div className="bubble-row bubble-row--assistant">
            <span className="avatar">Y</span>
            <div className="bubble bubble--assistant typing"><i /><i /><i /></div>
          </div>
        )}
        <div ref={endRef} />
      </div>

      <form className="composer" onSubmit={submit}>
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Or type a message…"
          aria-label="Message"
        />
        <button type="submit" className="send-btn" disabled={busy || !draft.trim()} aria-label="Send">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M22 2 11 13" /><path d="M22 2 15 22l-4-9-9-4 20-7z" />
          </svg>
        </button>
      </form>
    </section>
  );
}
