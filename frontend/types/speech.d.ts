// Minimal Web Speech API typings (not shipped in lib.dom for all TS versions)
interface SpeechRecognitionAlternativeLite {
  transcript: string;
  confidence: number;
}
interface SpeechRecognitionResultLite {
  readonly isFinal: boolean;
  readonly length: number;
  [index: number]: SpeechRecognitionAlternativeLite;
}
interface SpeechRecognitionEventLite extends Event {
  readonly resultIndex: number;
  readonly results: {
    readonly length: number;
    [index: number]: SpeechRecognitionResultLite;
  };
}
interface SpeechRecognitionLite extends EventTarget {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start(): void;
  stop(): void;
  abort(): void;
  onresult: ((e: SpeechRecognitionEventLite) => void) | null;
  onerror: ((e: Event & { error?: string }) => void) | null;
  onend: (() => void) | null;
}
interface Window {
  SpeechRecognition?: new () => SpeechRecognitionLite;
  webkitSpeechRecognition?: new () => SpeechRecognitionLite;
  webkitAudioContext?: typeof AudioContext;
}
