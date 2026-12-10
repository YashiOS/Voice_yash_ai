"use client";

import VoiceOrb from "@/components/VoiceOrb";
import ChatPanel from "@/components/ChatPanel";
import { useVoiceAgent } from "@/hooks/useVoiceAgent";

export default function Home() {
  const agent = useVoiceAgent();
  const { status } = agent;

  return (
    <main className="page">
      <div className="blob blob--a" />
      <div className="blob blob--b" />
      <div className="blob blob--c" />

      <nav className="nav">
        <div className="brand">
          <span className="brand__logo">Y</span>
          <span className="brand__name">Yash <b>AI</b></span>
        </div>
        <div className="nav__right">
          <span className={`status-pill status-pill--${status}`}>
            <span className="status-pill__dot" />
            {status === "idle" ? "Ready" : status[0].toUpperCase() + status.slice(1)}
          </span>
          <button
            className={`toggle ${agent.voiceOn ? "toggle--on" : ""}`}
            onClick={() => agent.setVoiceOn(!agent.voiceOn)}
            aria-pressed={agent.voiceOn}
            title="Speak replies out loud"
          >
            <span className="toggle__track"><span className="toggle__thumb" /></span>
            Voice replies
          </button>
        </div>
      </nav>

      <div className="layout">
        <section className="stage">
          <h1>
            Hey, I&apos;m <span className="grad">Yash</span>.<br />
            Let&apos;s talk!
          </h1>
          <p className="sub">Your friendly voice buddy. Speak in English or Hinglish.</p>

          <VoiceOrb status={status} level={agent.level} onClick={agent.toggle} />

          {!agent.supported && (
            <p className="notice">
              Microphone isn&apos;t available in this browser. You can still type below.
            </p>
          )}
          {agent.error && <p className="notice notice--error">{agent.error}</p>}

          <ol className="steps">
            <li className={status === "listening" ? "on" : ""}><span>🎙️</span>Listen</li>
            <li className={status === "thinking" ? "on" : ""}><span>🧠</span>Think</li>
            <li className={status === "speaking" ? "on" : ""}><span>🔊</span>Speak</li>
          </ol>
        </section>

        <ChatPanel
          messages={agent.messages}
          interim={agent.interim}
          status={status}
          onSend={agent.send}
          onClear={agent.clear}
        />
      </div>
    </main>
  );
}
