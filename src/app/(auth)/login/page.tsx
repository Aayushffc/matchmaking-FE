"use client";

import { Suspense, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, KeyRound, Lock, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { PageTransition } from "@/components/ui/motion";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

const SEEDED_ADMIN_EMAIL = "admin@concordmatch.com";
const SEEDED_ADMIN_PASSWORD = "ConcordAdmin2026!";

function StaffLoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextParam = searchParams.get("next");
  const destination =
    nextParam && nextParam.startsWith("/") ? nextParam : "/dashboard";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const supabase = createSupabaseBrowserClient();
      if (!supabase) {
        router.push(destination);
        return;
      }

      const { error: signInError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (signInError) {
        setError(signInError.message);
        return;
      }

      router.push(destination);
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  function fillAdminCredentials() {
    setEmail(SEEDED_ADMIN_EMAIL);
    setPassword(SEEDED_ADMIN_PASSWORD);
    setError(null);
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4 py-12">
      <PageTransition className="w-full max-w-sm space-y-5">
        <div className="text-center space-y-2">
          <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-lg bg-slate-900 text-white text-sm font-semibold">
            C
          </div>
          <h1 className="text-xl font-semibold tracking-tight text-slate-900">
            Concord Staff Sign In
          </h1>
          <p className="text-xs text-slate-500">
            Sign in required to access workspace and member dossiers
          </p>
        </div>

        <Card>
          <CardContent className="space-y-4">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="email"
                  className="block text-xs font-medium text-slate-600 mb-1"
                >
                  Work Email
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <input
                    id="email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@concordmatch.com"
                    className="w-full rounded-md border border-slate-200 bg-white pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900/10"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="block text-xs font-medium text-slate-600 mb-1"
                >
                  Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <input
                    id="password"
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full rounded-md border border-slate-200 bg-white pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900/10"
                  />
                </div>
              </div>

              {error ? (
                <p className="rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
                  {error}
                </p>
              ) : null}

              <Button
                type="submit"
                size="lg"
                className="w-full"
                disabled={loading}
              >
                {loading ? "Signing in..." : "Sign In"}
              </Button>
            </form>

            <div className="rounded-md border border-slate-200 bg-slate-50 p-3 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 font-medium text-slate-700">
                  <KeyRound className="h-3.5 w-3.5 text-slate-500" />
                  Seeded Admin Account
                </span>
                <button
                  type="button"
                  onClick={fillAdminCredentials}
                  className="font-medium text-slate-900 underline underline-offset-2 hover:text-slate-700 cursor-pointer"
                >
                  Fill Credentials
                </button>
              </div>
              <div className="space-y-0.5 font-mono text-[11px] text-slate-600">
                <div>Email: {SEEDED_ADMIN_EMAIL}</div>
                <div>Pass: {SEEDED_ADMIN_PASSWORD}</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="text-center text-xs text-slate-500">
          <Link
            href="/"
            className="inline-flex items-center gap-1 hover:text-slate-900"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Return to Home
          </Link>
        </div>
      </PageTransition>
    </div>
  );
}

export default function StaffLoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-slate-50 text-xs text-slate-500">
          Loading sign in...
        </div>
      }
    >
      <StaffLoginForm />
    </Suspense>
  );
}
