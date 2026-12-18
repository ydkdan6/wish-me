import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { sendGiftSchema } from "@/lib/validation";

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const parsed = sendGiftSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid gift details." },
      { status: 400 }
    );
  }

  const { treeSlug, boxSize, boxColor, senderName, message } = parsed.data;
  const admin = createAdminClient();

  // Verify recipient tree exists
  const { data: tree, error: treeErr } = await admin
    .from("trees")
    .select("id, owner_name, slug")
    .eq("slug", treeSlug)
    .maybeSingle();

  if (treeErr || !tree) {
    return NextResponse.json(
      { error: "Oops! We couldn't find this Christmas tree." },
      { status: 404 }
    );
  }

  const cleanSender = senderName.trim();
  const isAnonymous = cleanSender.length === 0;

  const { data: gift, error: insertErr } = await admin
    .from("gifts")
    .insert({
      tree_id: tree.id,
      sender_name: isAnonymous ? null : cleanSender,
      is_anonymous: isAnonymous,
      message: message.trim(),
      box_size: boxSize,
      box_color: boxColor,
    })
    .select("id, tree_id, box_size, box_color, created_at")
    .single();

  if (insertErr || !gift) {
    return NextResponse.json(
      { error: "Could not wrap your gift right now. Please try again." },
      { status: 500 }
    );
  }

  return NextResponse.json({ gift }, { status: 201 });
}
