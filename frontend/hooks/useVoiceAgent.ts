"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { chat, speechToText, textToSpeech } from "@/lib/api";
import { startWavRecorder, type WavRecorder } from "@/lib/wavRecorder";

export type AgentStatus = "idle" | "listening" | "thinking" | "speaking";

export interface Message {
  id: string;
  role: "user" | "assistant";
  text: string;
  time: string;
}

const now = () =>
  new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
const uid = () => Math.random().toString(36).slice(2, 10);
const errMsg = (e: unknown) => (e instanceof Error ? e.message : String(e));

export function useVoiceAgent() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [status, setStatus] = useState<AgentStatus>("idle");
  const [interim, setInterim] = useState("");
  const [level, setLevel] = useState(0);
  const [voiceOn, setVoiceOn] = useState(true);
  const [supported, setSupported] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const recRef = useRef<WavRecorder | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioUrlRef = useRef<string | null>(null);
  // bumped whenever the user stops/clears, so in-flight requests are ignored
  const runRef = useRef(0);
  const voiceOnRef = useRef(voiceOn);
  voiceOnRef.current = voiceOn;

  useEffect(() => {
    setSupported(!!navigator.mediaDevices?.getUserMedia);
  }, []);

  const stopAudio = useCallback(() => {
    audioRef.current?.pause();
    audioRef.current = null;
    if (audioUrlRef.current) URL.revokeObjectURL(audioUrlRef.current);
    audioUrlRef.current = null;
  }, []);

  /* ---------- 3. play reply: POST /tts ---------- */
  const speak = useCallback(
    async (text: string, run: number) => {
      const blob = await textToSpeech(text);
      if (run !== runRef.current) return;
      const url = URL.createObjectURL(blob);
      audioUrlRef.current = url;
      const audio = new Audio(url);
      audioRef.current = audio;
      await new Promise<void>((resolve, reject) => {
        audio.onended = () => resolve();
        audio.onerror = () => reject(new Error("Could not play the reply audio"));
        audio.play().catch(reject);
      });
      stopAudio();
    },
    [stopAudio]
  );

  /* ---------- 2. get reply: POST /chat ---------- */
  const send = useCallback(
    async (text: string) => {
      const clean = text.trim();
      if (!clean) return;
      const run = runRef.current;
      setError(null);
      setMessages((m) => [...m, { id: uid(), role: "user", text: clean, time: now() }]);
      setStatus("thinking");

      try {
        const reply = await chat(clean);
        if (run !== runRef.current) return;
        setMessages((m) => [...m, { id: uid(), role: "assistant", text: reply, time: now() }]);

        if (voiceOnRef.current && reply) {
          setStatus("speaking");
          try {
            await speak(reply, run);
          } catch (e) {
            if (run === runRef.current) setError(errMsg(e));
          }
        }
      } catch (e) {
        if (run === runRef.current) setError(errMsg(e));
      } finally {
        if (run === runRef.current) setStatus("idle");
      }
    },
    [speak]
  );

  /* ---------- 1. mic -> text: POST /stt ---------- */
  const finishListening = useCallback(async () => {
    const rec = recRef.current;
    if (!rec) return;
    recRef.current = null;
    const run = runRef.current;
    const { wav, seconds, heardSpeech } = rec.stop();

    // Don't send silence: /stt would fail with UnknownValueError (a 500).
    if (!heardSpeech || seconds < 0.5) {
      setError("I didn't hear anything. Tap the mic, speak, then pause or tap again.");
      setStatus("idle");
      return;
    }

    setStatus("thinking");
    setInterim("Transcribing…");
    try {
      const said = (await speechToText(wav)).trim();
      if (run !== runRef.current) return;
      setInterim("");
      if (said) await send(said);
      else setStatus("idle");
    } catch (e) {
      if (run !== runRef.current) return;
      setInterim("");
      console.error(e);
      // A 500 from /stt almost always means Google couldn't make out any words.
      setError("Sorry, I couldn't catch that. Please speak a bit louder or closer to the mic.");
      setStatus("idle");
    }
  }, [send]);

  const startListening = useCallback(async () => {
    setError(null);
    stopAudio();
    try {
      recRef.current = await startWavRecorder({
        onLevel: setLevel,
        onSilence: () => void finishListening(),
      });
      setStatus("listening");
    } catch (e) {
      const denied = e instanceof DOMException && e.name === "NotAllowedError";
      setError(
        denied
          ? "Microphone access was blocked. Allow it in your browser settings."
          : `Mic error: ${errMsg(e)}`
      );
      setStatus("idle");
    }
  }, [finishListening, stopAudio]);

  const stopAll = useCallback(() => {
    runRef.current++;
    recRef.current?.cancel();
    recRef.current = null;
    stopAudio();
    setInterim("");
    setStatus("idle");
  }, [stopAudio]);

  const toggle = useCallback(() => {
    if (status === "idle") void startListening();
    else if (status === "listening") void finishListening(); // tap again = done talking
    else stopAll();
  }, [status, startListening, finishListening, stopAll]);

  const clear = useCallback(() => {
    stopAll();
    setMessages([]);
    setError(null);
  }, [stopAll]);

  useEffect(
    () => () => {
      recRef.current?.cancel();
      stopAudio();
    },
    [stopAudio]
  );

  return {
    messages, status, interim, level, voiceOn, supported, error,
    setVoiceOn, send, toggle, clear,
  };
}
