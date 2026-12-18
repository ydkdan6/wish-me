import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { createTreeSchema } from "@/lib/validation";
import { RESERVED_SLUGS } from "@/lib/constants";

function generateAutoSlug(ownerName: string): string {
  const base = ownerName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 20);
  const suffix = Math.random().toString(36).substring(2, 6);
  const candidate = base.length >= 3 ? `${base}-${suffix}` : `tree-${suffix}`;
  return RESERVED_SLUGS.has(candidate) ? `xmas-${suffix}` : candidate;
}

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const parsed = createTreeSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input." },
      { status: 400 }
    );
  }

  const { ownerName, slug } = parsed.data;
  const admin = createAdminClient();

  let finalSlug = slug && slug.length > 0 ? slug : generateAutoSlug(ownerName);

  if (!slug) {
    for (let i = 0; i < 5; i++) {
      const { data: existing } = await admin
        .from("trees")
        .select("id")
        .eq("slug", finalSlug)
        .maybeSingle();
      if (!existing) break;
      finalSlug = generateAutoSlug(ownerName);
    }
  } else {
    const { data: existing } = await admin
      .from("trees")
      .select("id")
      .eq("slug", finalSlug)
      .maybeSingle();
    if (existing) {
      return NextResponse.json(
        { error: "Someone already has this Christmas link. Try another one." },
        { status: 409 }
      );
    }
  }

  const { data: created, error } = await admin
    .from("trees")
    .insert({
      owner_id: null,
      owner_name: ownerName,
      slug: finalSlug,
      event_year: 2026,
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json(
      { error: "Could not create your Christmas tree. Please try again." },
      { status: 500 }
    );
  }

  return NextResponse.json({ tree: created }, { status: 201 });
}
