import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { isChristmasUnlocked } from "@/lib/constants";
import { TreeExperienceClient } from "@/components/TreeExperienceClient";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const admin = createAdminClient();
  const { data: tree } = await admin
    .from("trees")
    .select("owner_name")
    .eq("slug", slug)
    .maybeSingle();

  if (!tree) {
    return { title: "Christmas Tree Not Found 🎄" };
  }

  return {
    title: `${tree.owner_name}'s Christmas Tree 🎄`,
    description: `Send ${tree.owner_name} a Christmas gift and heartfelt message—unlocked on Christmas Day!`,
  };
}

export default async function TreePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const admin = createAdminClient();

  const { data: tree } = await admin
    .from("trees")
    .select("id, owner_id, owner_name, slug")
    .eq("slug", slug)
    .maybeSingle();

  if (!tree) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
        <div className="festive-card rounded-3xl p-8">
          <h1 className="font-display text-2xl font-bold text-[#F7F0DF]">
            Oops! We couldn&apos;t find this Christmas tree.
          </h1>
          <p className="mt-3 text-sm text-[#F7F0DF]/75">
            The link may be misspelled or the tree hasn&apos;t been planted yet.
          </p>
          <Link
            href="/create"
            className="mt-6 inline-block rounded-full bg-[#B52E37] px-6 py-3 text-sm font-semibold text-white"
          >
            Create My Christmas Tree 🎄
          </Link>
        </div>
      </div>
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const isOwner = Boolean(user && tree.owner_id === user.id);

  const unlocked = isChristmasUnlocked();

  // CRITICAL: Before unlock, only select safe metadata—never message or sender_name
  const { data: gifts } = unlocked
    ? await admin
        .from("gifts")
        .select(
          "id, tree_id, box_size, box_color, created_at, sender_name, is_anonymous, message"
        )
        .eq("tree_id", tree.id)
        .order("created_at", { ascending: true })
    : await admin
        .from("gifts")
        .select("id, tree_id, box_size, box_color, created_at")
        .eq("tree_id", tree.id)
        .order("created_at", { ascending: true });

  return (
    <TreeExperienceClient
      ownerName={tree.owner_name}
      slug={tree.slug}
      isOwner={isOwner}
      initialUnlocked={unlocked}
      initialGifts={gifts ?? []}
    />
  );
}
