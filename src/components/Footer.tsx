import Link from "next/link";

export function Footer() {
  return (
    <footer className="relative z-10 border-t border-[#D9AE59]/20 bg-[#061A14]/90 py-10 text-center text-sm text-[#F7F0DF]/75">
      <div className="mx-auto max-w-5xl px-4">
        <p className="font-display text-base italic text-[#F5D99B]">
          &ldquo;Your tree may be full of gifts, but the best part is the people behind them. Merry Christmas! 🎄❤️&rdquo;
        </p>
        <div className="mt-4 flex flex-wrap items-center justify-center gap-6 text-xs text-[#F7F0DF]/60">
          <Link href="/" className="hover:text-[#F5D99B]">
            Home
          </Link>
          <Link href="/create" className="hover:text-[#F5D99B]">
            Create My Tree
          </Link>
          <Link href="/dashboard" className="hover:text-[#F5D99B]">
            My Trees
          </Link>
        </div>
        <p className="mt-4 text-xs text-[#F7F0DF]/45">
          Gifts unlock December 25, 2026 at 12:00 AM WAT (Africa/Lagos).
          <br/> Built by AnonyDev💚
        </p>
      </div>
    </footer>
  );
}
