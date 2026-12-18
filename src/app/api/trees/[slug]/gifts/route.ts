import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { isChristmasUnlocked } from "@/lib/constants";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const admin = createAdminClient();

  const { data: tree, error: treeErr } = await admin
    .from("trees")
    .select("id, owner_name, slug")
    .eq("slug", slug)
    .maybeSingle();

  if (treeErr || !tree) {
    return NextResponse.json(
      { error: "Oops! We couldn't find this Christmas tree." },
      { status: 404 }
    );
  }

  const unlocked = isChristmasUnlocked();

  if (!unlocked) {
    // Strictly select ONLY safe metadata before Christmas Day
    const { data: safeGifts, error: giftsErr } = await admin
      .from("gifts")
      .select("id, tree_id, box_size, box_color, created_at")
      .eq("tree_id", tree.id)
      .order("created_at", { ascending: true });

    if (giftsErr) {
      return NextResponse.json(
        { error: "Failed to load gifts." },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        unlocked: false,
        count: safeGifts?.length ?? 0,
        gifts: safeGifts ?? [],
      },
      {
        headers: {
          "Cache-Control": "public, s-maxage=15, stale-while-revalidate=60",
        },
      }
    );
  }

  // Unlocked on or after December 25, 2026 00:00:00 WAT
  const { data: unlockedGifts, error: giftsErr } = await admin
    .from("gifts")
    .select(
      "id, tree_id, box_size, box_color, created_at, sender_name, is_anonymous, message"
    )
    .eq("tree_id", tree.id)
    .order("created_at", { ascending: true });

  if (giftsErr) {
    return NextResponse.json(
      { error: "Failed to load gifts." },
      { status: 500 }
    );
  }

  return NextResponse.json({
    unlocked: true,
    count: unlockedGifts?.length ?? 0,
    gifts: unlockedGifts ?? [],
  });
}
