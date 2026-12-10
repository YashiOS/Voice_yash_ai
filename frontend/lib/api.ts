// Calls to the FastAPI backend (server.py).
// Requests go to /api/* and Next.js proxies them to the Python server
// (see next.config.ts), so server.py needs no CORS setup.

const BASE = "/api";

async function fail(res: Response, name: string): Promise<never> {
  const body = await res.text().catch(() => "");
  throw new Error(`${name} failed (${res.status})${body ? `: ${body.slice(0, 200)}` : ""}`);
}

/** POST /chat  { message }  ->  { message } */
export async function chat(message: string): Promise<string> {
  const res = await fetch(`${BASE}/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message }),
  });
  if (!res.ok) await fail(res, "Chat");
  const data: { message: string } = await res.json();
  return data.message;
}

/** POST /stt  multipart "file" (WAV)  ->  { text } */
export async function speechToText(wav: Blob): Promise<string> {
  const form = new FormData();
  form.append("file", wav, "recording.wav");
  const res = await fetch(`${BASE}/stt`, { method: "POST", body: form });
  if (!res.ok) await fail(res, "Speech-to-text");
  const data: { text: string } = await res.json();
  return data.text;
}

/** POST /tts  { text }  ->  audio/mpeg stream */
export async function textToSpeech(text: string): Promise<Blob> {
  const res = await fetch(`${BASE}/tts`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text }),
  });
  if (!res.ok) await fail(res, "Text-to-speech");
  const blob = await res.blob();
  if (blob.size === 0) throw new Error("Text-to-speech returned no audio");
  return blob;
}
