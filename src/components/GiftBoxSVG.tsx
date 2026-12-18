"use client";

import { motion, useReducedMotion } from "framer-motion";
import { GiftColor, GiftSize } from "@/lib/types";
import { getGiftColorConfig } from "@/lib/constants";

interface GiftBoxSVGProps {
  size?: GiftSize;
  color?: GiftColor;
  isLocked?: boolean;
  isOpened?: boolean;
  className?: string;
}

const SIZE_DIMENSIONS: Record<GiftSize, { width: number; height: number }> = {
  small: { width: 64, height: 64 },
  medium: { width: 84, height: 84 },
  large: { width: 108, height: 108 },
};

export function GiftBoxSVG({
  size = "medium",
  color = "red",
  isLocked = false,
  isOpened = false,
  className = "",
}: GiftBoxSVGProps) {
  const shouldReduceMotion = useReducedMotion();
  const palette = getGiftColorConfig(color);
  const dims = SIZE_DIMENSIONS[size];

  return (
    <div
      className={`relative inline-flex items-center justify-center select-none ${className}`}
      style={{ width: dims.width, height: dims.height }}
    >
      <svg
        viewBox="0 0 120 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full drop-shadow-[0_10px_14px_rgba(0,0,0,0.45)]"
      >
        <defs>
          <linearGradient id={`boxGrad-${color}-${size}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={palette.boxPrimary} />
            <stop offset="100%" stopColor={palette.boxSecondary} />
          </linearGradient>
          <linearGradient id={`ribbonGrad-${color}-${size}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={palette.ribbon} />
            <stop offset="100%" stopColor={palette.ribbon} stopOpacity="0.82" />
          </linearGradient>
        </defs>

        {/* Ground shadow */}
        <ellipse cx="60" cy="110" rx="42" ry="6" fill="rgba(0,0,0,0.35)" />

        {/* Gift body */}
        <rect
          x="20"
          y="46"
          width="80"
          height="60"
          rx="6"
          fill={`url(#boxGrad-${color}-${size})`}
        />
        {/* Subtle 3D right-side shading */}
        <rect
          x="74"
          y="46"
          width="26"
          height="60"
          rx="4"
          fill="rgba(0,0,0,0.16)"
        />

        {/* Vertical ribbon on body */}
        <rect
          x="53"
          y="46"
          width="14"
          height="60"
          fill={`url(#ribbonGrad-${color}-${size})`}
        />

        {/* Horizontal ribbon on body */}
        <rect
          x="20"
          y="70"
          width="80"
          height="10"
          fill={`url(#ribbonGrad-${color}-${size})`}
          opacity="0.9"
        />

        {/* Lid (slightly lifted if opened) */}
        <motion.g
          animate={
            isOpened && !shouldReduceMotion
              ? { y: -10, rotate: -6, originX: "20px", originY: "46px" }
              : { y: 0, rotate: 0 }
          }
          transition={{ type: "spring", stiffness: 200, damping: 16 }}
        >
          <rect
            x="15"
            y="34"
            width="90"
            height="16"
            rx="4"
            fill={palette.boxPrimary}
            stroke="rgba(255,255,255,0.18)"
            strokeWidth="1"
          />
          <rect
            x="53"
            y="34"
            width="14"
            height="16"
            fill={palette.ribbon}
          />

          {/* Bow loops */}
          <path
            d="M60 34 C44 14, 24 22, 36 34 C44 38, 55 36, 60 34 Z"
            fill={palette.ribbon}
          />
          <path
            d="M60 34 C76 14, 96 22, 84 34 C76 38, 65 36, 60 34 Z"
            fill={palette.ribbon}
          />
          <circle cx="60" cy="33" r="6" fill={palette.ribbon} stroke="rgba(0,0,0,0.2)" strokeWidth="1" />
        </motion.g>

        {/* Lock badge if locked */}
        {isLocked && (
          <g transform="translate(80, 78)">
            <circle cx="12" cy="12" r="13" fill="#09271F" stroke="#D9AE59" strokeWidth="1.5" />
            <rect x="7" y="11" width="10" height="8" rx="2" fill="#D9AE59" />
            <path
              d="M9 11 V8.5 A3 3 0 0 1 15 8.5 V11"
              stroke="#D9AE59"
              strokeWidth="1.8"
              strokeLinecap="round"
              fill="none"
            />
          </g>
        )}

        {/* Opened sparkle badge */}
        {isOpened && (
          <g transform="translate(80, 78)">
            <circle cx="12" cy="12" r="12" fill="#103B2E" stroke="#F5D99B" strokeWidth="1.5" />
            <path
              d="M7 12.5 L10.5 16 L17 9"
              stroke="#F5D99B"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
          </g>
        )}
      </svg>
    </div>
  );
}
