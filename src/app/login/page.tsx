"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { AlertCircle, ArrowLeft, ArrowRight, Check, Loader2, Lock } from "lucide-react";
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
      <div className="dx flex min-h-[100svh] flex-col items-center justify-center gap-6 px-4 text-center">
        <LunexLogo height={26} />
        <div className="dx-tile flex items-center gap-3 px-5 py-4 text-[14px] text-dim" role="status">
          <Loader2 className="h-4 w-4 animate-spin text-ink" aria-hidden />
          Opening the demo as <span className="font-semibold text-ink">{demo.who}</span>
        </div>
      </div>
    );
  }

  return (
    <div className="dx flex min-h-[100svh] flex-col px-4 py-6">
      <header className="mx-auto flex w-full max-w-[1200px] items-center justify-between sm:px-4">
        <Link href="/" aria-label="Lunex home" className="text-ink">
          <LunexLogo height={24} />
        </Link>
        <Link href="/" className="dx-btn is-quiet is-sm">
          <ArrowLeft aria-hidden /> Home
        </Link>
      </header>

      <main className="flex flex-1 items-center justify-center py-10">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="w-full max-w-[400px]"
        >
          <div className="text-center">
            <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl border border-line-hi bg-tile-hi shadow-[0_3px_0_0_#0e0906]">
              <Lock className="h-5 w-5 text-brand-soft" aria-hidden />
            </span>
            <h1 className="mt-5 text-[28px] font-semibold tracking-[-0.035em]">Staff sign in</h1>
            <p className="mt-1.5 text-[14.5px] text-dim">For cashiers, shop owners and Lunex admins.</p>
          </div>

          <form onSubmit={handleSubmit} className="dx-tile mt-8 grid gap-4 p-5 sm:p-6">
            <AnimatePresence initial={false}>
              {error && (
                <motion.p
                  role="alert"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="dx-callout is-bad overflow-hidden"
                >
                  <AlertCircle aria-hidden />
                  <span>{error}</span>
                </motion.p>
              )}
            </AnimatePresence>

            <div>
              <label htmlFor="login-email" className="dx-field-label">
                Email
              </label>
              <input
                id="login-email"
                type="email"
                autoComplete="username"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@yourgarage.lk"
                className="dx-input h-12"
              />
            </div>

            <div>
              <label htmlFor="login-password" className="dx-field-label">
                Password
              </label>
              <input
                id="login-password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="dx-input h-12"
              />
            </div>

            <button type="submit" disabled={busy} className="dx-btn is-solid is-lg is-block mt-1">
              {busy ? <Loader2 className="animate-spin" aria-hidden /> : null}
              {busy ? "Signing in…" : "Sign in"}
              {!busy && <ArrowRight aria-hidden />}
            </button>
          </form>

          <section className="dx-tile mt-3">
            <p className="px-5 pb-3 pt-4 text-[13px] font-semibold text-dim">Demo accounts · tap to fill in</p>
            <ul>
              {DEMO_LOGINS.map((d) => {
                const on = email === d.email;
                return (
                  <li key={d.email} className="border-t border-line">
                    <button
                      type="button"
                      aria-pressed={on}
                      onClick={() => {
                        setEmail(d.email);
                        setPassword(d.pass);
                        setError(null);
                      }}
                      className="flex w-full items-center gap-3 px-5 py-3 text-left transition-colors hover:bg-fill"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="text-[14px] font-semibold">{d.label}</p>
                        <p className="truncate font-mono text-[12px] text-faint">{d.email}</p>
                      </div>
                      {on ? (
                        <span className="dx-badge is-ok">
                          <Check aria-hidden /> Filled
                        </span>
                      ) : (
                        <ArrowRight className="h-4 w-4 text-faint" aria-hidden />
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        </motion.div>
      </main>
    </div>
  );
}
