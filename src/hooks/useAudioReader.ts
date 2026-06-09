import { useCallback, useEffect, useRef, useState } from "react";

export function useAudioReader() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentText, setCurrentText] = useState<string | null>(null);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  const stop = useCallback(() => {
    if (typeof window === "undefined" || !window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    setIsPlaying(false);
    setCurrentText(null);
    utteranceRef.current = null;
  }, []);

  const speak = useCallback((text: string) => {
    if (typeof window === "undefined" || !window.speechSynthesis) return;

    // If already playing the same text, toggle pause/resume
    if (currentText === text && isPlaying) {
      window.speechSynthesis.pause();
      setIsPlaying(false);
      return;
    }
    if (currentText === text && !isPlaying) {
      window.speechSynthesis.resume();
      setIsPlaying(true);
      return;
    }

    // New text: cancel previous and start fresh
    window.speechSynthesis.cancel();

    const u = new SpeechSynthesisUtterance(text);
    u.rate = 0.88;
    u.pitch = 1.0;

    // Prefer a smooth, warm voice
    const voices = window.speechSynthesis.getVoices();
    const preferred = voices.find((v) =>
      v.lang.startsWith("en") && (v.name.includes("Samantha") || v.name.includes("Karen") || v.name.includes("Serena") || v.name.includes("Google"))
    ) ?? voices.find((v) => v.lang.startsWith("en"));
    if (preferred) u.voice = preferred;

    u.onend = () => {
      setIsPlaying(false);
      setCurrentText(null);
      utteranceRef.current = null;
    };
    u.onerror = () => {
      setIsPlaying(false);
      setCurrentText(null);
      utteranceRef.current = null;
    };

    utteranceRef.current = u;
    setCurrentText(text);
    setIsPlaying(true);
    window.speechSynthesis.speak(u);
  }, [currentText, isPlaying]);

  const toggle = useCallback((text: string) => {
    if (isPlaying && currentText === text) {
      stop();
    } else {
      speak(text);
    }
  }, [isPlaying, currentText, speak, stop]);

  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  return { isPlaying, currentText, speak, stop, toggle };
}
