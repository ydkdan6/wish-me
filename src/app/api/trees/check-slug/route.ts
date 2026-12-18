import { NextRequest, NextResponse } from "next/server";
import { slugSchema } from "@/lib/validation";
import { createAdminClient } from "@/lib/supabase/admin";

export async function GET(request: NextRequest) {
  const slugParam = request.nextUrl.searchParams.get("slug") ?? "";
  const parsed = slugSchema.safeParse(slugParam);

  if (!parsed.success) {
    return NextResponse.json(
      {
        available: false,
        error: parsed.error.issues[0]?.message ?? "Invalid link format.",
      },
      { status: 400 }
    );
  }

  try {
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from("trees")
      .select("id")
      .eq("slug", parsed.data)
      .maybeSingle();

    if (error) {
      return NextResponse.json(
        { available: false, error: "Unable to check link availability." },
        { status: 500 }
      );
    }

    if (data) {
      return NextResponse.json({
        available: false,
        error: "Someone already has this Christmas link. Try another one.",
      });
    }

    return NextResponse.json({ available: true, slug: parsed.data });
  } catch {
    return NextResponse.json(
      { available: false, error: "Server configuration error." },
      { status: 500 }
    );
  }
}
