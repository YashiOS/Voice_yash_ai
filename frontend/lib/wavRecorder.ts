// Records the mic as 16 kHz mono 16-bit WAV.
// server.py's /stt uses speech_recognition.AudioFile, which only reads WAV/AIFF/FLAC,
// so the browser's default MediaRecorder output (webm/opus) won't work.

const TARGET_RATE = 16000;

export interface Recording {
  wav: Blob;
  /** Seconds of audio captured. */
  seconds: number;
  /** Whether anything louder than the background noise was heard. */
  heardSpeech: boolean;
}

export interface WavRecorder {
  /** Stop recording and return the WAV file. */
  stop: () => Recording;
  /** Stop and throw the audio away. */
  cancel: () => void;
}

export interface RecorderOptions {
  /** Called every animation frame with the mic level (0..1). */
  onLevel?: (level: number) => void;
  /** Called once the user has spoken and then stayed quiet for `silenceMs`. */
  onSilence?: () => void;
  silenceMs?: number;
}

export async function startWavRecorder(opts: RecorderOptions = {}): Promise<WavRecorder> {
  const { onLevel, onSilence, silenceMs = 1500 } = opts;

  // Create the AudioContext before awaiting anything, while we still have the
  // user's tap; otherwise Chrome can leave it "suspended" and record nothing.
  const Ctx = window.AudioContext || window.webkitAudioContext!;
  const ctx = new Ctx();
  let stream: MediaStream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({
      audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true },
    });
    if (ctx.state !== "running") await ctx.resume();
  } catch (e) {
    ctx.close().catch(() => {});
    throw e;
  }
  const source = ctx.createMediaStreamSource(stream);

  const analyser = ctx.createAnalyser();
  analyser.fftSize = 256;
  source.connect(analyser);

  const processor = ctx.createScriptProcessor(4096, 1, 1);
  const chunks: Float32Array[] = [];
  processor.onaudioprocess = (e) => {
    chunks.push(new Float32Array(e.inputBuffer.getChannelData(0)));
  };
  source.connect(processor);
  processor.connect(ctx.destination); // output is silent; needed so the node runs

  // Level meter + silence detection.
  // The first ~0.4 s measures the room's background noise; "speech" is anything
  // clearly louder than that, so a noisy room doesn't trigger auto-stop early.
  const data = new Uint8Array(analyser.frequencyBinCount);
  const startedAt = performance.now();
  let raf = 0;
  let noiseFloor = 0;
  let noiseSamples = 0;
  let loudMs = 0;
  let lastT = startedAt;
  let heardSpeech = false;
  let quietSince = 0;
  let silenceFired = false;
  const tick = () => {
    analyser.getByteFrequencyData(data);
    const avg = data.reduce((a, b) => a + b, 0) / data.length;
    const level = Math.min(1, avg / 90);
    onLevel?.(level);

    const t = performance.now();
    const dt = t - lastT;
    lastT = t;
    if (t - startedAt < 400) {
      noiseFloor = (noiseFloor * noiseSamples + level) / ++noiseSamples;
      raf = requestAnimationFrame(tick);
      return;
    }
    const loud = level > Math.max(0.12, noiseFloor * 1.8 + 0.05);
    if (loud) {
      loudMs += dt;
      if (loudMs > 250) heardSpeech = true; // ignore clicks/bumps
      quietSince = 0;
    } else if (heardSpeech) {
      if (!quietSince) quietSince = t;
      else if (!silenceFired && t - quietSince > silenceMs) {
        silenceFired = true;
        onSilence?.();
      }
    }
    raf = requestAnimationFrame(tick);
  };
  tick();

  const teardown = () => {
    cancelAnimationFrame(raf);
    processor.onaudioprocess = null;
    processor.disconnect();
    source.disconnect();
    stream.getTracks().forEach((tr) => tr.stop());
    ctx.close().catch(() => {});
    onLevel?.(0);
  };

  return {
    stop: () => {
      const rate = ctx.sampleRate;
      teardown();
      const samples = downsample(merge(chunks), rate, TARGET_RATE);
      return {
        wav: encodeWav(samples, TARGET_RATE),
        seconds: samples.length / TARGET_RATE,
        heardSpeech,
      };
    },
    cancel: teardown,
  };
}

function merge(chunks: Float32Array[]): Float32Array {
  const out = new Float32Array(chunks.reduce((n, c) => n + c.length, 0));
  let o = 0;
  for (const c of chunks) {
    out.set(c, o);
    o += c.length;
  }
  return out;
}

function downsample(buf: Float32Array, from: number, to: number): Float32Array {
  if (to >= from) return buf;
  const ratio = from / to;
  const out = new Float32Array(Math.floor(buf.length / ratio));
  for (let i = 0; i < out.length; i++) {
    const start = Math.floor(i * ratio);
    const end = Math.min(buf.length, Math.floor((i + 1) * ratio));
    let sum = 0;
    for (let j = start; j < end; j++) sum += buf[j];
    out[i] = sum / Math.max(1, end - start);
  }
  return out;
}

function encodeWav(samples: Float32Array, rate: number): Blob {
  const buffer = new ArrayBuffer(44 + samples.length * 2);
  const v = new DataView(buffer);
  const str = (off: number, s: string) => {
    for (let i = 0; i < s.length; i++) v.setUint8(off + i, s.charCodeAt(i));
  };
  str(0, "RIFF");
  v.setUint32(4, 36 + samples.length * 2, true);
  str(8, "WAVE");
  str(12, "fmt ");
  v.setUint32(16, 16, true); // PCM chunk size
  v.setUint16(20, 1, true); // PCM
  v.setUint16(22, 1, true); // mono
  v.setUint32(24, rate, true);
  v.setUint32(28, rate * 2, true); // byte rate
  v.setUint16(32, 2, true); // block align
  v.setUint16(34, 16, true); // bits per sample
  str(36, "data");
  v.setUint32(40, samples.length * 2, true);
  let o = 44;
  for (let i = 0; i < samples.length; i++, o += 2) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    v.setInt16(o, s < 0 ? s * 0x8000 : s * 0x7fff, true);
  }
  return new Blob([buffer], { type: "audio/wav" });
}
