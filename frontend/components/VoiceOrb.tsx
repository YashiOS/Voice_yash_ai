"use client";

import type { AgentStatus } from "@/hooks/useVoiceAgent";

const labels: Record<AgentStatus, string> = {
  idle: "Tap to talk",
  listening: "Listening…",
  thinking: "Thinking…",
  speaking: "Speaking…",
};

export default function VoiceOrb({
  status,
  level,
  onClick,
}: {
  status: AgentStatus;
  level: number;
  onClick: () => void;
}) {
  return (
    <div className="orb-wrap">
      <button
        className={`orb orb--${status}`}
        style={{ ["--level" as string]: level }}
        onClick={onClick}
        aria-label={status === "idle" ? "Start talking" : "Stop"}
      >
        <span className="orb__ring orb__ring--1" />
        <span className="orb__ring orb__ring--2" />
        <span className="orb__ring orb__ring--3" />
        <span className="orb__core">
          {status === "thinking" ? (
            <span className="dots"><i /><i /><i /></span>
          ) : status === "speaking" ? (
            <span className="bars">{Array.from({ length: 5 }, (_, i) => <i key={i} />)}</span>
          ) : status === "listening" ? (
            <StopIcon />
          ) : (
            <MicIcon />
          )}
        </span>
      </button>
      <p className={`orb-label orb-label--${status}`}>{labels[status]}</p>
    </div>
  );
}

export function MicIcon({ size = 44 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="9" y="2" width="6" height="12" rx="3" />
      <path d="M5 10a7 7 0 0 0 14 0" />
      <line x1="12" y1="17" x2="12" y2="22" />
    </svg>
  );
}

function StopIcon() {
  return (
    <svg width="34" height="34" viewBox="0 0 24 24" fill="currentColor">
      <rect x="6" y="6" width="12" height="12" rx="3" />
    </svg>
  );
}
