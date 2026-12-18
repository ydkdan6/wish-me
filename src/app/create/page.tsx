"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, XCircle, Loader2 } from "lucide-react";

export default function CreateTreePage() {
  const router = useRouter();
  const [ownerName, setOwnerName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugStatus, setSlugStatus] = useState<
    "idle" | "checking" | "available" | "unavailable"
  >("idle");
  const [slugMessage, setSlugMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const trimmed = slug.trim().toLowerCase();
    if (!trimmed) {
      setSlugStatus("idle");
      setSlugMessage("");
      return;
    }

    setSlugStatus("checking");
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(
          `/api/trees/check-slug?slug=${encodeURIComponent(trimmed)}`
        );
        const data = await res.json();
        if (data.available) {
          setSlugStatus("available");
          setSlugMessage("This Christmas link is available.");
        } else {
          setSlugStatus("unavailable");
          setSlugMessage(
            data.error ||
              "Someone already has this Christmas link. Try another one."
          );
        }
      } catch {
        setSlugStatus("unavailable");
        setSlugMessage("Could not verify link availability.");
      }
    }, 350);

    return () => clearTimeout(timer);
  }, [slug]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (slug && slugStatus === "unavailable") return;

    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch("/api/trees", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ownerName: ownerName.trim(),
          slug: slug.trim().toLowerCase(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to create your Christmas tree.");
        setSubmitting(false);
        return;
      }

      // Save locally so the creator can revisit their tree from "My Tree"
      try {
        const saved = JSON.parse(localStorage.getItem("my_xmas_trees") || "[]");
        const updated = [
          { owner_name: data.tree.owner_name, slug: data.tree.slug },
          ...saved.filter((t: { slug: string }) => t.slug !== data.tree.slug),
        ];
        localStorage.setItem("my_xmas_trees", JSON.stringify(updated));
      } catch {
        // Ignore storage errors
      }

      router.push(`/tree/${data.tree.slug}`);
    } catch {
      setError("Something went wrong. Please try again.");
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-lg px-4 py-12 sm:py-16">
      <div className="festive-card rounded-2xl p-7 sm:p-10">
        <div className="text-center">
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#D9AE59]">
            Plant Your Tree
          </p>
          {/* <h1 className="mt-2 font-display text-3xl font-bold text-[#F7F0DF] sm:text-4xl">
            Create My Christmas Tree 🎄
          </h1> */}
          <p className="mt-2 text-sm text-[#F7F0DF]/75">
            No account needed, pick a name and claim your link in seconds.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-8 space-y-6">
          <div>
            <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-[#F5D99B]">
              Your Name *
            </label>
            <input
              type="text"
              required
              maxLength={60}
              value={ownerName}
              onChange={(e) => setOwnerName(e.target.value)}
              placeholder="e.g. Daniel"
              className="w-full rounded-lg border border-[#D9AE59]/30 bg-[#09271F]/90 px-4 py-3 text-sm text-[#F7F0DF] placeholder-[#F7F0DF]/40 focus:border-[#D9AE59] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-[#F5D99B]">
              Personalized Link{" "}
              <span className="font-normal lowercase text-[#F7F0DF]/60">
                (optional)
              </span>
            </label>
            <div className="flex items-center overflow-hidden rounded-lg border border-[#D9AE59]/30 bg-[#09271F]/90 focus-within:border-[#D9AE59]">
              <span className="hidden border-r border-[#D9AE59]/20 bg-[#103B2E]/60 px-3.5 py-3 text-xs text-[#F7F0DF]/65 sm:inline">
                /tree/
              </span>
              <input
                type="text"
                value={slug}
                onChange={(e) =>
                  setSlug(e.target.value.toLowerCase().replace(/\s+/g, ""))
                }
                placeholder="daniel2026"
                maxLength={30}
                className="w-full bg-transparent px-4 py-3 text-sm text-[#F7F0DF] placeholder-[#F7F0DF]/40 focus:outline-none"
              />
              <div className="pr-3">
                {slugStatus === "checking" && (
                  <Loader2 className="h-4 w-4 animate-spin text-[#F5D99B]" />
                )}
                {slugStatus === "available" && (
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                )}
                {slugStatus === "unavailable" && (
                  <XCircle className="h-4 w-4 text-[#B52E37]" />
                )}
              </div>
            </div>

            {slugMessage && (
              <p
                className={`mt-2 text-xs ${
                  slugStatus === "available"
                    ? "text-emerald-300"
                    : "text-rose-300"
                }`}
              >
                {slugMessage}
              </p>
            )}
          </div>

          {error && (
            <p className="rounded-lg border border-[#B52E37]/50 bg-[#B52E37]/20 px-4 py-3 text-xs text-[#F7F0DF]">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting || slugStatus === "unavailable"}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#B52E37] py-3.5 text-sm font-semibold text-white ring-1 ring-[#D9AE59]/50 transition hover:bg-[#9E262E] disabled:opacity-60"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Planting Your Tree...</span>
              </>
            ) : (
              <span>Create My Christmas Tree 🎄</span>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
