"use client";

import { useEffect, useState } from "react";
import { CHRISTMAS_UNLOCK_MS } from "@/lib/constants";

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

function getTimeLeft(): TimeLeft {
  const diff = Math.max(0, CHRISTMAS_UNLOCK_MS - Date.now());
  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  };
}

export function CountdownTimer({ onUnlock }: { onUnlock?: () => void }) {
  const [timeLeft, setTimeLeft] = useState<TimeLeft | null>(null);

  useEffect(() => {
    setTimeLeft(getTimeLeft());
    const interval = setInterval(() => {
      const next = getTimeLeft();
      setTimeLeft(next);
      if (
        next.days === 0 &&
        next.hours === 0 &&
        next.minutes === 0 &&
        next.seconds === 0
      ) {
        onUnlock?.();
        clearInterval(interval);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [onUnlock]);

  if (!timeLeft) return null;

  const units = [
    { label: "Days", value: timeLeft.days },
    { label: "Hours", value: timeLeft.hours },
    { label: "Minutes", value: timeLeft.minutes },
    { label: "Seconds", value: timeLeft.seconds },
  ];

  return (
    <div className="mx-auto max-w-md">
      <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-[#F5D99B]/85">
        Gifts Unlock on Dec 25, 2026 • 12:00 AM WAT
      </p>
      <div className="grid grid-cols-4 gap-2.5 sm:gap-3">
        {units.map((u) => (
          <div
            key={u.label}
            className="festive-card rounded-2xl px-2 py-3 text-center ring-1 ring-[#D9AE59]/30"
          >
            <div className="font-display text-2xl font-bold text-[#F5D99B] sm:text-3xl">
              {String(u.value).padStart(2, "0")}
            </div>
            <div className="mt-0.5 text-[10px] font-medium uppercase tracking-wider text-[#F7F0DF]/70">
              {u.label}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
