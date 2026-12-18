"use client";

import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Sparkles, Mail, Lock, ArrowRight } from "lucide-react";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextUrl = searchParams.get("next") || "/dashboard";

  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setMessage(null);

    const supabase = createClient();

    if (mode === "signup") {
      const { data, error: signUpErr } = await supabase.auth.signUp({
        email,
        password,
      });
      if (signUpErr) {
        setError(signUpErr.message);
      } else if (data.session) {
        router.push(nextUrl);
        router.refresh();
      } else {
        setMessage(
          "Check your email to confirm your account, then sign in to plant your tree!"
        );
      }
    } else {
      const { error: signInErr } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (signInErr) {
        setError(signInErr.message);
      } else {
        router.push(nextUrl);
        router.refresh();
      }
    }

    setLoading(false);
  };

  return (
    <div className="mx-auto max-w-md px-4 py-14 sm:py-20">
      <div className="festive-card gold-glow rounded-3xl p-7 sm:p-9">
        <div className="text-center">
          <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#103B2E] text-[#F5D99B] ring-1 ring-[#D9AE59]/40">
            <Sparkles className="h-6 w-6" />
          </span>
          <h1 className="mt-4 font-display text-3xl font-bold text-[#F7F0DF]">
            {mode === "signin" ? "Welcome Back 🎄" : "Join the Magic ✨"}
          </h1>
          <p className="mt-2 text-sm text-[#F7F0DF]/75">
            {mode === "signin"
              ? "Sign in to manage your Christmas tree and unwrap gifts on Christmas Day."
              : "Create an account to plant your own Christmas tree."}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-7 space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-[#F5D99B]">
              Email Address
            </label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#D9AE59]/70" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-[#D9AE59]/30 bg-[#09271F]/80 py-3 pl-10 pr-4 text-sm text-[#F7F0DF] placeholder-[#F7F0DF]/40 focus:border-[#D9AE59] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-[#F5D99B]">
              Password
            </label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#D9AE59]/70" />
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                className="w-full rounded-xl border border-[#D9AE59]/30 bg-[#09271F]/80 py-3 pl-10 pr-4 text-sm text-[#F7F0DF] placeholder-[#F7F0DF]/40 focus:border-[#D9AE59] focus:outline-none"
              />
            </div>
          </div>

          {error && (
            <p className="rounded-xl border border-[#B52E37]/50 bg-[#B52E37]/20 px-4 py-2.5 text-xs text-[#F7F0DF]">
              {error}
            </p>
          )}

          {message && (
            <p className="rounded-xl border border-[#D9AE59]/40 bg-[#174B39]/70 px-4 py-2.5 text-xs text-[#F5D99B]">
              {message}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#B52E37] to-[#842B32] py-3.5 text-sm font-semibold text-white ring-1 ring-[#D9AE59]/50 transition hover:brightness-110 disabled:opacity-60"
          >
            <span>
              {loading
                ? "Please wait..."
                : mode === "signin"
                ? "Sign In"
                : "Create Account"}
            </span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        <div className="mt-6 text-center text-xs text-[#F7F0DF]/75">
          {mode === "signin" ? (
            <>
              New here?{" "}
              <button
                type="button"
                onClick={() => {
                  setMode("signup");
                  setError(null);
                  setMessage(null);
                }}
                className="font-semibold text-[#F5D99B] underline-offset-4 hover:underline"
              >
                Create an account
              </button>
            </>
          ) : (
            <>
              Already have a tree?{" "}
              <button
                type="button"
                onClick={() => {
                  setMode("signin");
                  setError(null);
                  setMessage(null);
                }}
                className="font-semibold text-[#F5D99B] underline-offset-4 hover:underline"
              >
                Sign in
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="py-20 text-center text-sm text-[#F5D99B]">
          Loading...
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
