import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-lg px-4 py-20 text-center">
      <div className="festive-card rounded-2xl p-8">
        <h1 className="font-display text-2xl font-bold text-[#F7F0DF]">
          Oops! We couldn&apos;t find this page.
        </h1>
        <p className="mt-3 text-sm text-[#F7F0DF]/75">
          Return home to plant your Christmas tree or send a gift.
        </p>
        <Link
          href="/"
          className="mt-6 inline-block rounded-lg bg-[#B52E37] px-6 py-3 text-sm font-semibold text-white"
        >
          Go Home
        </Link>
      </div>
    </div>
  );
}
