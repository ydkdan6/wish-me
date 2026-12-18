"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { Rotating3DTree } from "@/components/Rotating3DTree";
import { Rotating3DGiftBox } from "@/components/Rotating3DGiftBox";

export default function HomePage() {
  return (
    <div className="relative flex min-h-[calc(100vh-64px)] flex-col justify-between overflow-hidden">
      {/* Full-viewport Abeto-style 3D Centerpiece */}
      <section className="mx-auto flex w-full max-w-5xl flex-1 flex-col items-center justify-center px-4 pb-10 pt-6 text-center sm:px-6 sm:pt-10">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="max-w-2xl"
        >
          <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-[#D9AE59]">
            December 25, 2026 • 12:00 AM WAT
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold leading-tight text-[#F7F0DF] sm:text-5xl">
            Everyone deserves a gift.{" "}
            <span className="italic text-[#F5D99B]">Some gifts are words.</span>
          </h1>
          <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-[#F7F0DF]/80 sm:text-base">
            Plant your 3D Christmas tree, share your link, and unwrap heartfelt
            messages on Christmas Day.
          </p>
        </motion.div>

        {/* 3D HD Tree + 3D Gift Boxes Underneath */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, delay: 0.1 }}
          className="relative mt-2 flex w-full max-w-[360px] flex-col items-center sm:max-w-[420px]"
        >
          <Rotating3DTree />
          <div className="-mt-10 flex items-end justify-center gap-2 sm:gap-3">
            <Rotating3DGiftBox size="small" color="gold" isLocked />
            <Rotating3DGiftBox size="large" color="red" isLocked />
            <Rotating3DGiftBox size="medium" color="green" isLocked />
            <Rotating3DGiftBox size="small" color="purple" isLocked />
          </div>
        </motion.div>

        {/* Primary Actions */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mt-7 flex w-full max-w-md flex-col items-center justify-center gap-3 sm:flex-row"
        >
          <Link
            href="/create"
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#B52E37] px-7 py-3.5 text-sm font-semibold text-white ring-1 ring-[#D9AE59]/50 transition hover:bg-[#9E262E] sm:w-auto"
          >
            <span>Create My Christmas Tree 🎄</span>
          </Link>

          <Link
            href="/dashboard"
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#D9AE59]/35 bg-[#103B2E]/60 px-6 py-3.5 text-sm font-medium text-[#F7F0DF] transition hover:border-[#D9AE59] hover:bg-[#174B39] sm:w-auto"
          >
            <span>My Trees</span>
            <ArrowRight className="h-4 w-4 text-[#F5D99B]" />
          </Link>
        </motion.div>
      </section>
    </div>
  );
}
