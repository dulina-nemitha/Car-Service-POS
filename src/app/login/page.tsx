"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Loader2, Lock } from "lucide-react";
import LunexLogo from "@/components/LunexLogo";
import { DEMO_ACCOUNTS, isDemoKey } from "@/lib/demo";

const DEMO_LOGINS = Object.values(DEMO_ACCOUNTS).map((d) => ({
  label: d.label,
  email: d.email,
  pass: d.password,
}));

export default function StaffLoginPage() {
  return (
    <Suspense>
      <StaffLogin />
    </Suspense>
  );
}

function StaffLogin() {
  const router = useRouter();
  const params = useSearchParams();
  const demoParam = params.get("demo");
  const demo = isDemoKey(demoParam) ? DEMO_ACCOUNTS[demoParam] : null;
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [autoSigning, setAutoSigning] = useState(!!demo);
  const started = useRef(false);

  // /login?demo=owner|cashier|admin|kandy signs straight into that seeded account.
  useEffect(() => {
    if (!demo || started.current) return;
    started.current = true;
    setEmail(demo.email);
    setPassword(demo.password);
    signIn(demo.email, demo.password).then((ok) => {
      if (!ok) setAutoSigning(false);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [demo]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    await signIn(email, password);
  }

  async function signIn(email: string, password: string): Promise<boolean> {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/staff/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(json.error || "Login failed.");
        return false;
      }
      if (json.staff.role === "SUPER_ADMIN") {
        router.push("/admin");
      } else if (json.staff.shopSlug) {
        router.push(`/shop/${json.staff.shopSlug}`);
      } else {
        router.push("/");
      }
      return true;
    } catch {
      setError("Couldn't reach the server. Try again.");
      return false;
    } finally {
      setBusy(false);
    }
  }

  if (autoSigning && demo) {
    return (
      <div className="flex min-h-[100svh] flex-col items-center justify-center gap-5 px-4 text-center">
        <LunexLogo height={30} />
        <div className="flex items-center gap-2.5 text-[15px] text-[#C8B09A]" role="status">
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
          Opening the demo as {demo.who}…
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-[100svh] flex-col items-center justify-center px-4 py-10">
      <div className="flex w-full max-w-md flex-col items-center">
        <Link href="/" aria-label="Lunex" className="mb-6 flex items-center text-[#FBF1E6]">
          <LunexLogo height={38} />
        </Link>

        <div className="lunex-glass w-full rounded-3xl p-7">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[rgba(245,166,91,0.28)] bg-[#E26A18]/20 text-[#F5A65B]">
              <Lock className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-[20px] font-semibold tracking-[-0.015em] text-[#FBF1E6]">
                Staff &amp; Admin Sign In
              </h1>
              <p className="text-[12px] text-[#C8B09A]">
                Cashiers, Shop Owners &amp; Lunex Super-Admins
              </p>
            </div>
          </div>

          {error && (
            <div className="mt-4 rounded-2xl border border-red-400/40 bg-red-500/20 px-4 py-2.5 text-xs font-medium text-red-100">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="text-[12px] font-medium text-[#C8B09A]">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="owner@apexauto.lk"
                className="mt-1.5 w-full rounded-2xl border border-[rgba(245,166,91,0.25)] bg-[#0C0603]/80 px-4 py-3 text-sm text-[#FBF1E6] placeholder-[#C8B09A]/50 focus:border-[#F5A65B] focus:outline-none"
              />
            </div>

            <div>
              <label className="text-[12px] font-medium text-[#C8B09A]">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="mt-1.5 w-full rounded-2xl border border-[rgba(245,166,91,0.25)] bg-[#0C0603]/80 px-4 py-3 text-sm text-[#FBF1E6] placeholder-[#C8B09A]/50 focus:border-[#F5A65B] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={busy}
              className="w-full rounded-full bg-[#FBF1E6] py-3.5 text-sm font-semibold text-[#050302] transition-colors duration-150 hover:bg-[#F5A65B] disabled:opacity-50"
            >
              {busy ? "Signing in..." : "Sign In"}
            </button>
          </form>

          <div className="mt-6 border-t border-[rgba(245,166,91,0.16)] pt-4">
            <p className="text-[11px] font-semibold tracking-wider text-[#C8B09A] uppercase">
              One-Click Demo Credentials:
            </p>
            <div className="mt-2.5 grid grid-cols-2 gap-2.5">
              {DEMO_LOGINS.map((d) => (
                <button
                  type="button"
                  key={d.email}
                  onClick={() => {
                    setEmail(d.email);
                    setPassword(d.pass);
                  }}
                  className="rounded-2xl border border-[rgba(245,166,91,0.2)] bg-[#0C0603]/75 px-3.5 py-2.5 text-left text-xs text-[#FBF1E6] transition-colors duration-150 hover:border-[#F5A65B]"
                >
                  <p className="font-semibold">{d.label}</p>
                  <p className="truncate text-[10px] text-[#C8B09A]">{d.email}</p>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
