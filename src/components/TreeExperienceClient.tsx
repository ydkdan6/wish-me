"use client";

import { useState, useCallback, useEffect } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { SafeGiftMetadata, UnlockedGift } from "@/lib/types";
import { Rotating3DTree } from "@/components/Rotating3DTree";
import { Rotating3DGiftBox } from "@/components/Rotating3DGiftBox";
import { GiftBoxSVG } from "@/components/GiftBoxSVG";
import { CountdownTimer } from "@/components/CountdownTimer";
import { SendGiftClient } from "@/components/SendGiftClient";
import { BottomSheet } from "@/components/BottomSheet";
import {
  Copy,
  Check,
  Gift,
  X,
  Lock,
  MessageCircle,
} from "lucide-react";

interface TreeExperienceClientProps {
  ownerName: string;
  slug: string;
  isOwner: boolean;
  initialUnlocked: boolean;
  initialGifts: (SafeGiftMetadata | UnlockedGift)[];
}

export function TreeExperienceClient({
  ownerName,
  slug,
  isOwner: initialIsOwner,
  initialUnlocked,
  initialGifts,
}: TreeExperienceClientProps) {
  const [isOwner, setIsOwner] = useState(initialIsOwner);
  const [unlocked, setUnlocked] = useState(initialUnlocked);
  const [gifts, setGifts] = useState(initialGifts);
  const [copied, setCopied] = useState(false);
  const [lockedToast, setLockedToast] = useState(false);
  const [openedIds, setOpenedIds] = useState<Set<string>>(new Set());
  const [activeGift, setActiveGift] = useState<UnlockedGift | null>(null);
  const [unwrapStage, setUnwrapStage] = useState<"ribbon" | "lid" | "revealed">(
    "ribbon"
  );
  const [sendSheetOpen, setSendSheetOpen] = useState(false);
  const [sentModalGift, setSentModalGift] = useState<SafeGiftMetadata | null>(
    null
  );

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("my_xmas_trees") || "[]");
      if (
        Array.isArray(saved) &&
        saved.some((t: { slug: string }) => t.slug === slug)
      ) {
        setIsOwner(true);
      }
    } catch {
      // Ignore storage errors
    }
  }, [slug]);

  const shareUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/tree/${slug}`
      : `/tree/${slug}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback ignored
    }
  };

  const handleWhatsAppShare = () => {
    const text = `Send me a Christmas gift and heartfelt message under my tree! 🎄🎁 ${shareUrl}`;
    window.open(
      `https://wa.me/?text=${encodeURIComponent(text)}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  const handleUnlockReached = useCallback(async () => {
    try {
      const res = await fetch(`/api/trees/${slug}/gifts`);
      if (res.ok) {
        const data = await res.json();
        if (data.unlocked) {
          setUnlocked(true);
          setGifts(data.gifts);
        }
      }
    } catch {
      // Ignore transient error
    }
  }, [slug]);

  const handleGiftClick = (gift: SafeGiftMetadata | UnlockedGift) => {
    if (!unlocked) {
      setLockedToast(true);
      setTimeout(() => setLockedToast(false), 3500);
      return;
    }
    const unlockedGift = gift as UnlockedGift;
    setOpenedIds((prev) => new Set(prev).add(gift.id));
    setUnwrapStage("ribbon");
    setActiveGift(unlockedGift);
    setTimeout(() => setUnwrapStage("lid"), 500);
    setTimeout(() => setUnwrapStage("revealed"), 1050);
  };

  return (
    <div className="mx-auto flex min-h-[calc(100vh-64px)] max-w-5xl flex-col justify-start px-4 py-4 sm:px-6 sm:py-8">
      {/* Compact Header so Tree & Stand sit above the fold on mobile */}
      <div className="text-center">
        <h1 className="font-display text-2xl font-bold text-[#F7F0DF] sm:text-4xl">
          {ownerName}&apos;s Christmas Tree 🎄
        </h1>
        <p className="mt-1 text-xs text-[#F7F0DF]/80 sm:text-sm">
          {isOwner
            ? `Your Christmas tree is waiting for a little magic, ${ownerName}.`
            : `Send ${ownerName} a heartfelt Christmas surprise! 🎁`}
        </p>
        <div className="mt-2 inline-flex items-center gap-2 rounded-lg border border-[#D9AE59]/40 bg-[#174B39]/80 px-4 py-1.5 text-xs font-semibold text-[#F5D99B] sm:text-sm">
          <Gift className="h-3.5 w-3.5 text-[#D9AE59]" />
          <span>
            {gifts.length === 0
              ? "No gifts under the tree yet"
              : `${gifts.length} Christmas ${
                  gifts.length === 1 ? "Gift" : "Gifts"
                } on the Stand 🎁`}
          </span>
        </div>
      </div>

      {/* Owner-only Controls (Countdown, Reveal, Share) */}
      {isOwner && (
        <>
          <div className="mt-7 text-center">
            {!unlocked ? (
              <CountdownTimer onUnlock={handleUnlockReached} />
            ) : (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="festive-card gold-glow mx-auto max-w-xl rounded-2xl p-5"
              >
                <h2 className="font-display text-2xl font-bold text-[#F5D99B]">
                  Merry Christmas, {ownerName}! 🎄
                </h2>
                <p className="mt-1.5 text-sm text-[#F7F0DF]/90">
                  The wait is over! Tap any gift below to unwrap it!
                </p>
              </motion.div>
            )}
          </div>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={handleWhatsAppShare}
              className="inline-flex items-center gap-2 rounded-lg border border-[#D9AE59]/40 bg-[#174B39] px-5 py-3 text-sm font-semibold text-[#F7F0DF] transition hover:bg-[#1E604A]"
            >
              <MessageCircle className="h-4 w-4 text-[#F5D99B]" />
              <span>Share on WhatsApp</span>
            </button>

            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-2 rounded-lg border border-[#D9AE59]/40 bg-[#103B2E] px-5 py-3 text-sm font-semibold text-[#F5D99B] transition hover:bg-[#174B39]"
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4 text-emerald-400" />
                  <span>Link Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" />
                  <span>Share My Christmas Tree</span>
                </>
              )}
            </button>
          </div>
        </>
      )}

      {/* Motorized Rotating 3D Tree & Stand with 3D Gift Boxes */}
      <div className="relative mt-2 flex flex-col items-center">
        <div className="w-full max-w-[360px] sm:max-w-[460px]">
          <Rotating3DTree gifts={gifts} onGiftClick={handleGiftClick} />
        </div>

        {gifts.length === 0 && (
          <div className="festive-card mt-2 max-w-md rounded-xl p-5 text-center">
            <p className="font-display text-lg font-semibold text-[#F5D99B]">
              {isOwner
                ? "Your tree is waiting for its first Christmas surprise! 🎄"
                : `Be the first to place a gift under ${ownerName}'s tree! 🎄`}
            </p>
          </div>
        )}
      </div>

      {/* Visitor CTA to open Bottom Sheet (keeps tree centered above the fold) */}
      {!isOwner && (
        <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => setSendSheetOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-[#B52E37] px-7 py-3.5 text-sm font-semibold text-white ring-1 ring-[#D9AE59]/50 transition hover:bg-[#9E262E]"
          >
            <Gift className="h-4 w-4 text-[#F5D99B]" />
            <span>Send {ownerName} a Gift 🎁</span>
          </button>
        </div>
      )}

      <BottomSheet
        open={sendSheetOpen}
        onClose={() => setSendSheetOpen(false)}
        title={`Send ${ownerName} a Gift 🎄`}
      >
        <SendGiftClient
          ownerName={ownerName}
          slug={slug}
          onGiftSent={(newGift) => {
            setGifts((prev) => [...prev, newGift]);
            setSendSheetOpen(false);
            setSentModalGift(newGift);
          }}
        />
      </BottomSheet>

      {/* Gift Wrapped Confirmation Modal */}
      <AnimatePresence>
        {sentModalGift && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
            onClick={() => setSentModalGift(null)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 16, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.92, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="festive-card gold-glow relative w-full max-w-md rounded-2xl p-7 text-center shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setSentModalGift(null)}
                aria-label="Close"
                className="absolute right-4 top-4 rounded-full p-1.5 text-[#F7F0DF]/65 hover:bg-[#174B39] hover:text-[#F7F0DF]"
              >
                <X className="h-5 w-5" />
              </button>

              <div className="flex justify-center">
                <GiftBoxSVG
                  size={sentModalGift.box_size}
                  color={sentModalGift.box_color}
                  isLocked
                />
              </div>

              <h2 className="mt-4 font-display text-2xl font-bold text-[#F5D99B]">
                Your gift has been wrapped! 🎁
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#F7F0DF]/85">
                Your Christmas surprise is now on {ownerName}&apos;s tree and
                will be visible to them on{" "}
                <span className="font-semibold text-[#F5D99B]">
                  December 25th
                </span>
                .
              </p>

              <div className="mt-6 rounded-xl border border-[#D9AE59]/25 bg-[#09271F]/70 p-4">
                <p className="text-xs text-[#F7F0DF]/80">
                  Want to receive your own Christmas surprises?
                </p>
                <Link
                  href="/create"
                  className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#B52E37] px-5 py-3 text-sm font-semibold text-white ring-1 ring-[#D9AE59]/50 transition hover:bg-[#9E262E]"
                >
                  Create My Christmas Tree 🎄
                </Link>
              </div>

              <button
                type="button"
                onClick={() => setSentModalGift(null)}
                className="mt-4 text-xs font-medium text-[#F5D99B]/80 underline underline-offset-4 hover:text-[#F5D99B]"
              >
                Close &amp; View Tree
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Locked Gift Toast */}
      <AnimatePresence>
        {lockedToast && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-6 left-1/2 z-50 w-[90%] max-w-sm -translate-x-1/2 rounded-xl border border-[#D9AE59]/50 bg-[#09271F]/95 p-4 text-center shadow-2xl backdrop-blur-md"
          >
            <div className="flex items-center justify-center gap-2 font-display text-base font-semibold text-[#F5D99B]">
              <Lock className="h-4 w-4" />
              <span>Your Christmas surprise is waiting! 🎄</span>
            </div>
            <p className="mt-1 text-xs text-[#F7F0DF]/80">
              Come back on December 25 to unwrap your gifts.
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Unwrapped Gift Message Modal */}
      <AnimatePresence>
        {activeGift && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
            onClick={() => setActiveGift(null)}
          >
            <motion.div
              initial={{ scale: 0.85, y: 20, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ type: "spring", stiffness: 220, damping: 18 }}
              onClick={(e) => e.stopPropagation()}
              className="festive-card-cream relative w-full max-w-md rounded-2xl p-7 shadow-2xl sm:p-9"
            >
              <button
                type="button"
                onClick={() => setActiveGift(null)}
                aria-label="Close message"
                className="absolute right-4 top-4 rounded-full p-1.5 text-[#18251F]/60 transition hover:bg-[#18251F]/10 hover:text-[#18251F]"
              >
                <X className="h-5 w-5" />
              </button>

              <motion.div
                animate={
                  unwrapStage === "ribbon"
                    ? { scale: [1, 1.06, 0.98], rotate: [0, -3, 3, 0] }
                    : { scale: 1, rotate: 0 }
                }
                transition={{ duration: 0.45 }}
                className="flex justify-center"
              >
                <GiftBoxSVG
                  size="medium"
                  color={activeGift.box_color}
                  isOpened={unwrapStage === "lid" || unwrapStage === "revealed"}
                />
              </motion.div>

              {unwrapStage !== "revealed" ? (
                <p className="mt-4 text-center font-display text-lg font-semibold text-[#B52E37]">
                  {unwrapStage === "ribbon"
                    ? "Untying the ribbon..."
                    : "Opening the lid..."}
                </p>
              ) : (
                <motion.div
                  initial={{ opacity: 0, y: 14, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: 0.4 }}
                >
                  <p className="mt-4 text-center font-display text-xl font-bold text-[#B52E37]">
                    {activeGift.is_anonymous || !activeGift.sender_name
                      ? "From Anonymous Santa 🎅"
                      : `From ${activeGift.sender_name} ❤️`}
                  </p>

                  <div className="mt-4 rounded-xl border border-[#D9AE59]/40 bg-white/70 p-5 text-center">
                    <p className="whitespace-pre-wrap text-sm leading-relaxed text-[#18251F] sm:text-base">
                      {activeGift.message}
                    </p>
                  </div>

                  <div className="mt-6 text-center">
                    <button
                      type="button"
                      onClick={() => setActiveGift(null)}
                      className="rounded-lg bg-[#103B2E] px-6 py-2.5 text-xs font-semibold text-[#F7F0DF] transition hover:bg-[#174B39]"
                    >
                      Back to Tree
                    </button>
                  </div>
                </motion.div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
