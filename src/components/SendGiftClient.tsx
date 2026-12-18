"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  GiftColor,
  GiftMaterial,
  GiftShape,
  GiftSize,
  SafeGiftMetadata,
} from "@/lib/types";
import {
  GIFT_COLORS,
  GIFT_MATERIALS,
  GIFT_SHAPES,
  GIFT_SIZES,
} from "@/lib/constants";
import { GiftBoxSVG } from "@/components/GiftBoxSVG";
import { ArrowLeft, ArrowRight, Loader2, Sparkles, Check } from "lucide-react";

interface SendGiftClientProps {
  ownerName: string;
  slug: string;
  onGiftSent?: (gift: SafeGiftMetadata) => void;
}

export function SendGiftClient({
  ownerName,
  slug,
  onGiftSent,
}: SendGiftClientProps) {
  const router = useRouter();
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [boxSize, setBoxSize] = useState<GiftSize>("medium");
  const [boxColor, setBoxColor] = useState<GiftColor>("red");
  const [boxShape, setBoxShape] = useState<GiftShape>("square");
  const [boxMaterial, setBoxMaterial] = useState<GiftMaterial>("matte");
  const [senderName, setSenderName] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const playGiftSentSound = () => {
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, ctx.currentTime + i * 0.08);
        gain.gain.setValueAtTime(0.001, ctx.currentTime + i * 0.08);
        gain.gain.exponentialRampToValueAtTime(
          0.08,
          ctx.currentTime + i * 0.08 + 0.03
        );
        gain.gain.exponentialRampToValueAtTime(
          0.0001,
          ctx.currentTime + i * 0.08 + 0.45
        );
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime + i * 0.08);
        osc.stop(ctx.currentTime + i * 0.08 + 0.45);
      });
    } catch {
      // Ignore audio errors
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting || !message.trim()) return;

    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch("/api/gifts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          treeSlug: slug,
          boxSize,
          boxColor,
          boxShape,
          boxMaterial,
          senderName: senderName.trim(),
          message: message.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not send your gift. Please try again.");
        setSubmitting(false);
        return;
      }

      playGiftSentSound();

      if (onGiftSent && data.gift) {
        onGiftSent({
          ...data.gift,
          box_shape: boxShape,
          box_material: boxMaterial,
        });
        return;
      }

      router.push(`/tree/${slug}?sent=1`);
      router.refresh();
    } catch {
      setError("Network error. Your message is safe—please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:py-14">
      {step < 4 && (
        <div className="mb-8 text-center">
          <Link
            href={`/tree/${slug}`}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#F5D99B]/80 hover:text-[#F5D99B]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to {ownerName}&apos;s Tree</span>
          </Link>

          <h1 className="mt-4 font-display text-3xl font-bold text-[#F7F0DF] sm:text-4xl">
            Send {ownerName} a Christmas Gift! 🎄
          </h1>
          <p className="mt-2 text-sm text-[#F7F0DF]/80">
            Choose a gift box, fill it with a heartfelt message and place it
            under their Christmas tree.
          </p>

          {/* Step indicator */}
          <div className="mt-6 flex items-center justify-center gap-2">
            {[1, 2, 3].map((s) => (
              <div
                key={s}
                className={`h-2 rounded-full transition-all ${
                  step === s
                    ? "w-8 bg-[#D9AE59]"
                    : step > s
                    ? "w-4 bg-[#D9AE59]/70"
                    : "w-4 bg-[#174B39]"
                }`}
              />
            ))}
          </div>
        </div>
      )}

      <AnimatePresence mode="wait">
        {step === 1 && (
          <motion.div
            key="step-1"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="festive-card rounded-3xl p-6 sm:p-8"
          >
            <h2 className="text-center font-display text-2xl font-semibold text-[#F5D99B]">
              Step 1: Choose Gift Size
            </h2>
            <div className="mt-4 flex snap-x gap-3 overflow-x-auto pb-2">
              {GIFT_SIZES.map((item) => {
                const selected = boxSize === item.value;
                return (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() => setBoxSize(item.value)}
                    className={`flex min-w-[140px] flex-1 snap-center flex-col items-center rounded-2xl border p-3.5 text-center transition ${
                      selected
                        ? "gold-glow border-[#D9AE59] bg-[#174B39]/90"
                        : "border-[#D9AE59]/20 bg-[#09271F]/60 hover:border-[#D9AE59]/50"
                    }`}
                  >
                    <div className="flex h-20 items-center justify-center">
                      <GiftBoxSVG size={item.value} color={boxColor} />
                    </div>
                    <span className="mt-1.5 font-display text-base font-semibold text-[#F7F0DF]">
                      {item.label}
                    </span>
                    <span className="mt-0.5 text-[11px] text-[#F7F0DF]/70">
                      {item.description}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="mt-4">
              <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#F5D99B]/80">
                Box Shape
              </p>
              <div className="flex snap-x gap-2.5 overflow-x-auto pb-2">
                {GIFT_SHAPES.map((s) => {
                  const selected = boxShape === s.value;
                  return (
                    <button
                      key={s.value}
                      type="button"
                      onClick={() => setBoxShape(s.value)}
                      className={`flex min-w-[96px] shrink-0 snap-center flex-col items-center rounded-xl border p-2.5 text-center transition ${
                        selected
                          ? "gold-glow border-[#D9AE59] bg-[#174B39]/90"
                          : "border-[#D9AE59]/20 bg-[#09271F]/60 hover:border-[#D9AE59]/50"
                      }`}
                    >
                      <div className="flex h-10 items-center justify-center">
                        {s.value === "round" || s.value === "circular" ? (
                          <div className="h-7 w-7 rounded-full border-2 border-[#D9AE59] bg-[#B52E37]/80" />
                        ) : s.value === "flat" ? (
                          <div className="h-3.5 w-9 rounded-sm border-2 border-[#D9AE59] bg-[#B52E37]/80" />
                        ) : s.value === "tall" ? (
                          <div className="h-9 w-5 rounded-sm border-2 border-[#D9AE59] bg-[#B52E37]/80" />
                        ) : s.value === "heart" ? (
                          <span className="text-xl leading-none text-[#B52E37]">
                            ♥
                          </span>
                        ) : (
                          <div className="h-7 w-7 rounded-sm border-2 border-[#D9AE59] bg-[#B52E37]/80" />
                        )}
                      </div>
                      <span className="mt-1 text-[11px] font-medium text-[#F7F0DF]">
                        {s.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-3">
              <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#F5D99B]/80">
                Wrapping Material
              </p>
              <div className="flex snap-x gap-2.5 overflow-x-auto pb-2">
                {GIFT_MATERIALS.map((m) => {
                  const selected = boxMaterial === m.value;
                  return (
                    <button
                      key={m.value}
                      type="button"
                      onClick={() => setBoxMaterial(m.value)}
                      className={`flex min-w-[96px] shrink-0 snap-center flex-col items-center rounded-xl border p-2.5 text-center transition ${
                        selected
                          ? "gold-glow border-[#D9AE59] bg-[#174B39]/90"
                          : "border-[#D9AE59]/20 bg-[#09271F]/60 hover:border-[#D9AE59]/50"
                      }`}
                    >
                      <div
                        className="flex h-7 w-7 items-center justify-center rounded-full border border-[#D9AE59]/60"
                        style={{
                          background:
                            m.value === "metallic"
                              ? "linear-gradient(135deg, #F5D99B, #9A7328)"
                              : m.value === "glossy"
                              ? "linear-gradient(135deg, #E25B64, #842B32)"
                              : m.value === "velvet"
                              ? "#5A1820"
                              : m.value === "snowflakes"
                              ? "#1E4D6B"
                              : "#B52E37",
                        }}
                      >
                        {m.value === "snowflakes" && (
                          <span className="text-xs text-white">❄</span>
                        )}
                      </div>
                      <span className="mt-1.5 text-[11px] font-medium text-[#F7F0DF]">
                        {m.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#B52E37] to-[#842B32] px-7 py-3 text-sm font-semibold text-white ring-1 ring-[#D9AE59]/50 transition hover:brightness-110"
              >
                <span>Choose Colour</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </motion.div>
        )}

        {step === 2 && (
          <motion.div
            key="step-2"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="festive-card rounded-3xl p-6 sm:p-8"
          >
            <h2 className="text-center font-display text-2xl font-semibold text-[#F5D99B]">
              Step 2: Choose Gift Colour
            </h2>

            <div className="mt-4 flex snap-x gap-3 overflow-x-auto pb-2">
              {GIFT_COLORS.map((c) => {
                const selected = boxColor === c.value;
                return (
                  <button
                    key={c.value}
                    type="button"
                    onClick={() => setBoxColor(c.value)}
                    className={`relative flex min-w-[105px] snap-center flex-col items-center rounded-2xl border p-3 transition ${
                      selected
                        ? "gold-glow border-[#D9AE59] bg-[#174B39]/90"
                        : "border-[#D9AE59]/20 bg-[#09271F]/60 hover:border-[#D9AE59]/50"
                    }`}
                  >
                    {selected && (
                      <span className="absolute right-2 top-2 flex h-4 w-4 items-center justify-center rounded-full bg-[#D9AE59] text-[#09271F]">
                        <Check className="h-2.5 w-2.5" />
                      </span>
                    )}
                    <GiftBoxSVG size="small" color={c.value} />
                    <span className="mt-1.5 text-[11px] font-medium text-[#F7F0DF]">
                      {c.label}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="mt-8 flex items-center justify-between">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#D9AE59]/30 px-5 py-2.5 text-sm text-[#F7F0DF] hover:bg-[#174B39]"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Back</span>
              </button>
              <button
                type="button"
                onClick={() => setStep(3)}
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#B52E37] to-[#842B32] px-7 py-3 text-sm font-semibold text-white ring-1 ring-[#D9AE59]/50 transition hover:brightness-110"
              >
                <span>Write Message</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </motion.div>
        )}

        {step === 3 && (
          <motion.div
            key="step-3"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="festive-card rounded-3xl p-6 sm:p-8"
          >
            <h2 className="text-center font-display text-2xl font-semibold text-[#F5D99B]">
              Step 3: Write Your Christmas Note
            </h2>

            <div className="mt-5 flex justify-center">
              <GiftBoxSVG size={boxSize} color={boxColor} />
            </div>

            <form onSubmit={handleSubmit} className="mt-6 space-y-5">
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#F5D99B]">
                  Your Name{" "}
                  <span className="font-normal lowercase text-[#F7F0DF]/60">
                    (optional — leave blank to be Anonymous Santa)
                  </span>
                </label>
                <input
                  type="text"
                  maxLength={60}
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                  placeholder="What's your name?"
                  className="w-full rounded-xl border border-[#D9AE59]/30 bg-[#09271F]/85 px-4 py-3 text-sm text-[#F7F0DF] placeholder-[#F7F0DF]/40 focus:border-[#D9AE59] focus:outline-none"
                />
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label className="text-xs font-semibold uppercase tracking-wider text-[#F5D99B]">
                    Christmas Message *
                  </label>
                  <span className="text-xs text-[#F7F0DF]/60">
                    {message.length}/500
                  </span>
                </div>
                <textarea
                  required
                  rows={4}
                  maxLength={500}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Write something special..."
                  className="w-full rounded-xl border border-[#D9AE59]/30 bg-[#09271F]/85 px-4 py-3 text-sm text-[#F7F0DF] placeholder-[#F7F0DF]/40 focus:border-[#D9AE59] focus:outline-none"
                />
              </div>

              {error && (
                <p className="rounded-xl border border-[#B52E37]/50 bg-[#B52E37]/20 px-4 py-2.5 text-xs text-[#F7F0DF]">
                  {error}
                </p>
              )}

              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#D9AE59]/30 px-5 py-2.5 text-sm text-[#F7F0DF] hover:bg-[#174B39]"
                >
                  <ArrowLeft className="h-4 w-4" />
                  <span>Back</span>
                </button>
                <button
                  type="submit"
                  disabled={submitting || !message.trim()}
                  className="gold-glow inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#B52E37] to-[#842B32] px-7 py-3.5 text-sm font-semibold text-white ring-1 ring-[#D9AE59]/50 transition hover:brightness-110 disabled:opacity-60"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Wrapping...</span>
                    </>
                  ) : (
                    <span>Wrap &amp; Send Gift 🎁</span>
                  )}
                </button>
              </div>
            </form>
          </motion.div>
        )}

        {step === 4 && (
          <motion.div
            key="step-4"
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            className="festive-card gold-glow rounded-3xl p-8 text-center sm:p-10"
          >
            <motion.div
              initial={{ y: -20, scale: 0.8 }}
              animate={{ y: 0, scale: 1 }}
              transition={{ type: "spring", stiffness: 180, damping: 14 }}
              className="flex justify-center"
            >
              <GiftBoxSVG size={boxSize} color={boxColor} isLocked />
            </motion.div>

            <h2 className="mt-5 font-display text-3xl font-bold text-[#F5D99B]">
              Your gift has been wrapped!
            </h2>
            <p className="mt-2 text-base text-[#F7F0DF]/90">
              Your Christmas surprise is now waiting under {ownerName}&apos;s
              tree. ❤️
            </p>

            <div className="mt-8 rounded-2xl border border-[#D9AE59]/30 bg-[#09271F]/70 p-6">
              <p className="font-display text-xl font-semibold text-[#F7F0DF]">
                That was thoughtful! ❤️
              </p>
              <p className="mt-2 text-sm text-[#F7F0DF]/80">
                Now it&apos;s your turn. Create your own Christmas tree and let
                your friends surprise you this Christmas.
              </p>
              <div className="mt-5 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <Link
                  href="/create"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#B52E37] to-[#842B32] px-6 py-3.5 text-sm font-semibold text-white ring-1 ring-[#D9AE59]/50 transition hover:brightness-110 sm:w-auto"
                >
                  <Sparkles className="h-4 w-4 text-[#F5D99B]" />
                  <span>Create My Christmas Tree 🎄</span>
                </Link>
                <Link
                  href={`/tree/${slug}`}
                  className="inline-flex w-full items-center justify-center rounded-full border border-[#D9AE59]/35 px-6 py-3.5 text-sm font-medium text-[#F7F0DF] hover:bg-[#174B39] sm:w-auto"
                >
                  View {ownerName}&apos;s Tree
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
