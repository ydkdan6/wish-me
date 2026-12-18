"use client";

import { motion, useReducedMotion } from "framer-motion";

export function ChristmasTreeSVG({ className = "" }: { className?: string }) {
  const shouldReduceMotion = useReducedMotion();

  const lights = [
    { cx: 145, cy: 115, color: "#F5D99B", delay: 0 },
    { cx: 175, cy: 135, color: "#B52E37", delay: 0.4 },
    { cx: 125, cy: 165, color: "#D9AE59", delay: 0.8 },
    { cx: 165, cy: 180, color: "#F5D99B", delay: 0.2 },
    { cx: 195, cy: 195, color: "#B52E37", delay: 0.6 },
    { cx: 110, cy: 225, color: "#F5D99B", delay: 1.0 },
    { cx: 150, cy: 240, color: "#B52E37", delay: 0.3 },
    { cx: 190, cy: 245, color: "#D9AE59", delay: 0.7 },
    { cx: 215, cy: 265, color: "#F5D99B", delay: 0.5 },
    { cx: 95, cy: 280, color: "#D9AE59", delay: 0.9 },
    { cx: 140, cy: 295, color: "#F5D99B", delay: 0.1 },
    { cx: 185, cy: 300, color: "#B52E37", delay: 0.6 },
    { cx: 225, cy: 310, color: "#D9AE59", delay: 0.3 },
  ];

  const ornaments = [
    { cx: 160, cy: 105, fill: "#B52E37" },
    { cx: 138, cy: 150, fill: "#D9AE59" },
    { cx: 182, cy: 160, fill: "#B52E37" },
    { cx: 122, cy: 205, fill: "#D9AE59" },
    { cx: 172, cy: 215, fill: "#F5D99B" },
    { cx: 105, cy: 260, fill: "#B52E37" },
    { cx: 155, cy: 270, fill: "#D9AE59" },
    { cx: 202, cy: 275, fill: "#B52E37" },
  ];

  return (
    <svg
      viewBox="0 0 320 380"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`w-full h-auto drop-shadow-[0_20px_35px_rgba(0,0,0,0.55)] ${className}`}
      aria-label="Decorated Christmas Tree"
    >
      <defs>
        <radialGradient id="starGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#F5D99B" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#D9AE59" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="treeTier1" x1="160" y1="60" x2="160" y2="155" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1E604A" />
          <stop offset="100%" stopColor="#103B2E" />
        </linearGradient>
        <linearGradient id="treeTier2" x1="160" y1="120" x2="160" y2="230" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1A5440" />
          <stop offset="100%" stopColor="#0C3125" />
        </linearGradient>
        <linearGradient id="treeTier3" x1="160" y1="185" x2="160" y2="325" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#174B39" />
          <stop offset="100%" stopColor="#09271F" />
        </linearGradient>
      </defs>

      {/* Ambient glow behind tree */}
      <ellipse cx="160" cy="210" rx="125" ry="135" fill="url(#starGlow)" opacity="0.18" />

      {/* Tree trunk */}
      <rect x="142" y="315" width="36" height="44" rx="4" fill="#4A2E1B" />
      <rect x="160" y="315" width="18" height="44" rx="2" fill="#351F11" />

      {/* Tree skirt / snow base */}
      <ellipse cx="160" cy="358" rx="115" ry="14" fill="#061A14" opacity="0.7" />

      {/* Bottom Tier */}
      <path
        d="M160 175 L55 322 Q160 338 265 322 Z"
        fill="url(#treeTier3)"
      />
      {/* Middle Tier */}
      <path
        d="M160 112 L75 235 Q160 250 245 235 Z"
        fill="url(#treeTier2)"
      />
      {/* Top Tier */}
      <path
        d="M160 55 L102 155 Q160 168 218 155 Z"
        fill="url(#treeTier1)"
      />

      {/* Golden Garland */}
      <path
        d="M118 135 Q160 155 202 135"
        stroke="#D9AE59"
        strokeWidth="2.5"
        strokeDasharray="4 4"
        opacity="0.75"
        fill="none"
      />
      <path
        d="M95 205 Q160 232 225 205"
        stroke="#D9AE59"
        strokeWidth="2.5"
        strokeDasharray="4 4"
        opacity="0.75"
        fill="none"
      />
      <path
        d="M72 285 Q160 315 248 285"
        stroke="#D9AE59"
        strokeWidth="2.5"
        strokeDasharray="4 4"
        opacity="0.75"
        fill="none"
      />

      {/* Ornaments */}
      {ornaments.map((orn, idx) => (
        <g key={idx}>
          <circle cx={orn.cx} cy={orn.cy} r="7.5" fill={orn.fill} />
          <circle cx={orn.cx - 2} cy={orn.cy - 2} r="2" fill="#FFFFFF" opacity="0.55" />
        </g>
      ))}

      {/* Twinkling Fairy Lights */}
      {lights.map((light, idx) => (
        <motion.circle
          key={idx}
          cx={light.cx}
          cy={light.cy}
          r="3.8"
          fill={light.color}
          animate={
            shouldReduceMotion
              ? { opacity: 0.9 }
              : { opacity: [0.35, 1, 0.35], scale: [0.85, 1.25, 0.85] }
          }
          transition={{
            duration: 2.2,
            repeat: Infinity,
            delay: light.delay,
            ease: "easeInOut",
          }}
        />
      ))}

      {/* Top Star */}
      <circle cx="160" cy="42" r="24" fill="url(#starGlow)" />
      <motion.path
        d="M160 18 L166 34 L183 34 L169 44 L174 60 L160 50 L146 60 L151 44 L137 34 L154 34 Z"
        fill="#F5D99B"
        stroke="#D9AE59"
        strokeWidth="1.5"
        animate={
          shouldReduceMotion
            ? {}
            : { scale: [1, 1.06, 1], rotate: [0, 2, -2, 0] }
        }
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
        style={{ transformOrigin: "160px 42px" }}
      />
    </svg>
  );
}
