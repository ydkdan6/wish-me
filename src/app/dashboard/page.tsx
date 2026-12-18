"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { TreePine, Plus, ExternalLink } from "lucide-react";

interface SavedTree {
  owner_name: string;
  slug: string;
}

export default function DashboardPage() {
  const [trees, setTrees] = useState<SavedTree[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("my_xmas_trees") || "[]");
      setTrees(Array.isArray(saved) ? saved : []);
    } catch {
      setTrees([]);
    } finally {
      setLoaded(true);
    }
  }, []);

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16">
      <div className="flex flex-col items-start justify-between gap-4 border-b border-[#D9AE59]/20 pb-6 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#F7F0DF] sm:text-4xl">
            My Christmas Trees 🎄
          </h1>
          <p className="mt-1 text-sm text-[#F7F0DF]/75">
            Trees you&apos;ve planted on this device.
          </p>
        </div>

        <Link
          href="/create"
          className="inline-flex items-center gap-2 rounded-lg bg-[#B52E37] px-5 py-2.5 text-sm font-semibold text-white ring-1 ring-[#D9AE59]/50 transition hover:bg-[#9E262E]"
        >
          <Plus className="h-4 w-4" />
          <span>New Tree</span>
        </Link>
      </div>

      {!loaded ? null : trees.length === 0 ? (
        <div className="festive-card mt-10 rounded-2xl p-10 text-center">
          <TreePine className="mx-auto h-10 w-10 text-[#F5D99B]" />
          <h2 className="mt-4 font-display text-2xl font-semibold text-[#F7F0DF]">
            You haven&apos;t planted a tree yet
          </h2>
          <p className="mt-2 text-sm text-[#F7F0DF]/75">
            Create your personalized Christmas tree in seconds—no account
            needed.
          </p>
          <Link
            href="/create"
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#B52E37] px-7 py-3 text-sm font-semibold text-white ring-1 ring-[#D9AE59]/50"
          >
            Create My Christmas Tree 🎄
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid gap-5 sm:grid-cols-2">
          {trees.map((tree) => (
            <Link
              key={tree.slug}
              href={`/tree/${tree.slug}`}
              className="festive-card group rounded-xl p-6 transition hover:border-[#D9AE59]/60"
            >
              <div className="flex items-center justify-between">
                <TreePine className="h-5 w-5 text-[#F5D99B]" />
                <ExternalLink className="h-4 w-4 text-[#F5D99B]/60 transition group-hover:text-[#F5D99B]" />
              </div>
              <h2 className="mt-4 font-display text-xl font-bold text-[#F7F0DF]">
                {tree.owner_name}&apos;s Tree
              </h2>
              <p className="mt-1 text-xs text-[#F5D99B]/80">
                /tree/{tree.slug}
              </p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
