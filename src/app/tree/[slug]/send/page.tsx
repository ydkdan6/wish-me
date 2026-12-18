import Link from "next/link";
import { createAdminClient } from "@/lib/supabase/admin";
import { SendGiftClient } from "@/components/SendGiftClient";

export default async function SendGiftPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const admin = createAdminClient();

  const { data: tree } = await admin
    .from("trees")
    .select("id, owner_name, slug")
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
            href="/"
            className="mt-6 inline-block rounded-full bg-[#B52E37] px-6 py-3 text-sm font-semibold text-white"
          >
            Go Home
          </Link>
        </div>
      </div>
    );
  }

  return <SendGiftClient ownerName={tree.owner_name} slug={tree.slug} />;
}
