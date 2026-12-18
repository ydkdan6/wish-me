"use client";

import Link from "next/link";
import { useState, useEffect, useRef } from "react";
import { Sparkles, Volume2, VolumeX, TreePine } from "lucide-react";

export function Navbar() {
  const [musicOn, setMusicOn] = useState(false);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const saved = sessionStorage.getItem("xmas_music_on");
    if (saved === "true") {
      // Do not autoplay on mount; user can click to resume
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
      if (audioCtxRef.current) audioCtxRef.current.close().catch(() => {});
    };
  }, []);

  const playFestiveNote = (ctx: AudioContext, freq: number, duration: number) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    gain.gain.setValueAtTime(0.001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.035, ctx.currentTime + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration);
  };

  const toggleMusic = () => {
    if (musicOn) {
      if (intervalRef.current) clearInterval(intervalRef.current);
      intervalRef.current = null;
      setMusicOn(false);
      sessionStorage.setItem("xmas_music_on", "false");
      return;
    }

    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    if (!audioCtxRef.current) {
      audioCtxRef.current = new AudioCtx();
    }
    if (audioCtxRef.current.state === "suspended") {
      audioCtxRef.current.resume();
    }

    // Gentle music-box Christmas melody notes (Jingle Bells / Silent Night feel)
    const notes = [523.25, 659.25, 783.99, 659.25, 587.33, 523.25, 392.0, 523.25];
    let step = 0;

    playFestiveNote(audioCtxRef.current, notes[0], 1.2);
    intervalRef.current = setInterval(() => {
      if (!audioCtxRef.current) return;
      step = (step + 1) % notes.length;
      playFestiveNote(audioCtxRef.current, notes[step], 1.2);
    }, 900);

    setMusicOn(true);
    sessionStorage.setItem("xmas_music_on", "true");
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#D9AE59]/20 bg-[#09271F]/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
        <Link
          href="/"
          className="flex items-center gap-2.5 text-[#F7F0DF] transition hover:text-[#F5D99B]"
        >
          <span className="font-display text-lg font-semibold tracking-wide sm:text-xl">
            WishME
          </span>
        </Link>

        <nav className="flex items-center gap-2 sm:gap-4">
          <button
            type="button"
            onClick={toggleMusic}
            aria-label={musicOn ? "Mute festive music" : "Play festive music"}
            title={musicOn ? "Mute festive chime" : "Play festive chime"}
            className="flex h-9 w-9 items-center justify-center rounded-full text-[#F5D99B] transition hover:border-[#D9AE59] hover:bg-[#174B39]"
          >
            {musicOn ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          </button>

          <Link
            href="/dashboard"
            className="rounded-full px-3 py-1.5 text-xs font-medium text-[#F7F0DF]/90 transition hover:text-[#F5D99B] sm:px-3.5 sm:py-2 sm:text-sm"
          >
            My Tree
          </Link>

          <Link
            href="/create"
            className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#B52E37] to-[#842B32] px-4 py-2 text-xs font-semibold text-white shadow-md ring-1 ring-[#D9AE59]/40 transition hover:brightness-110 sm:text-sm"
          >
            {/* <Sparkles className="h-3.5 w-3.5 text-[#F5D99B]" /> */}
            <span>Create My Tree</span>
          </Link>
        </nav>
      </div>
    </header>
  );
}
