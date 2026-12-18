"use client";

import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";

interface Flake {
  id: number;
  x: number;
  size: number;
  duration: number;
  delay: number;
  opacity: number;
  isGold: boolean;
}

export function Snowfall({ count = 32 }: { count?: number }) {
  const shouldReduceMotion = useReducedMotion();
  const [flakes, setFlakes] = useState<Flake[]>([]);

  useEffect(() => {
    const generated: Flake[] = Array.from({ length: count }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      size: Math.random() * 4 + 2,
      duration: Math.random() * 8 + 8,
      delay: Math.random() * -12,
      opacity: Math.random() * 0.5 + 0.2,
      isGold: i % 6 === 0,
    }));
    setFlakes(generated);
  }, [count]);

  if (shouldReduceMotion || flakes.length === 0) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-10 overflow-hidden"
    >
      {flakes.map((flake) => (
        <motion.div
          key={flake.id}
          initial={{ y: -20, x: `${flake.x}vw`, opacity: 0 }}
          animate={{
            y: ["0vh", "105vh"],
            x: [`${flake.x}vw`, `${flake.x + (flake.id % 2 === 0 ? 3 : -3)}vw`],
            opacity: [0, flake.opacity, flake.opacity, 0],
          }}
          transition={{
            duration: flake.duration,
            repeat: Infinity,
            delay: flake.delay,
            ease: "linear",
          }}
          style={{
            width: flake.size,
            height: flake.size,
            borderRadius: "9999px",
            backgroundColor: flake.isGold ? "#F5D99B" : "#FFFFFF",
            boxShadow: flake.isGold
              ? "0 0 8px rgba(217, 174, 89, 0.8)"
              : "0 0 4px rgba(255, 255, 255, 0.5)",
          }}
          className="absolute top-0"
        />
      ))}
    </div>
  );
}
