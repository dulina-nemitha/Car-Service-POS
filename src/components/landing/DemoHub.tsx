"use client";

import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, ArrowUpRight, Check, Copy, Inbox, LayoutGrid, Smartphone, UserCog } from "lucide-react";
import { cn } from "@/lib/format";
import { DEMO_ACCOUNTS, type DemoKey } from "@/lib/demo";
import { EASE, Reveal } from "./kit";

export interface DemoShop {
  name: string;
  slug: string;
  address: string | null;
  currency: string;
  slowDayActive: boolean;
  members: number;
  pending: number;
}

const ROLES: {
  key: DemoKey | "driver";
  icon: typeof Inbox;
  title: string;
  body: string;
  sees: string[];
}[] = [
  {
    key: "owner",
    icon: LayoutGrid,
    title: "Shop owner dashboard",
    body: "The whole garage: counter, customers, reminders, reviews and settings.",
    sees: ["Approve check-ins", "Send reminders", "Edit the reward ladder"],
  },
  {
    key: "cashier",
    icon: Inbox,
    title: "Cashier counter",
    body: "What the person at the till sees. Same queue, no settings.",
    sees: ["Live queue", "One-sheet approval", "Customer lookup"],
  },
  {
    key: "admin",
    icon: UserCog,
    title: "Platform console",
    body: "For running Lunex across many garages.",
    sees: ["Onboard a shop", "Pause or go live", "Jump into any dashboard"],
  },
  {
    key: "driver",
    icon: Smartphone,
    title: "Driver tap page",
    body: "What opens when a driver taps the counter board.",
    sees: ["Phone sign-in", "Add a car and check in", "Level and referral link"],
  },
];

function CopyChip({ label, value }: { label: string; value: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value);
          setDone(true);
          setTimeout(() => setDone(false), 1400);
        } catch {
          /* clipboard blocked: nothing to do */
        }
      }}
      className="group flex min-w-0 items-center gap-2 rounded-lg border border-line bg-fill px-2.5 py-1.5 text-left transition-colors hover:border-line-hi"
      aria-label={`Copy ${label}`}
    >
      <span className="text-[11px] text-faint">{label}</span>
      <span className="truncate font-mono text-[12px] text-ink">{value}</span>
      <span className="ml-auto text-faint group-hover:text-ink">
        {done ? <Check className="h-3.5 w-3.5 text-ok" aria-hidden /> : <Copy className="h-3.5 w-3.5" aria-hidden />}
      </span>
    </button>
  );
}

export default function DemoHub({ shops }: { shops: DemoShop[] }) {
  const tapSlug = shops[0]?.slug ?? "apex-auto";

  return (
    <div>
      <div className="grid gap-3 md:grid-cols-2">
        {ROLES.map((r, i) => {
          const acct = r.key === "driver" ? null : DEMO_ACCOUNTS[r.key];
          const href = r.key === "driver" ? `/tap/${tapSlug}` : `/login?demo=${r.key}`;
          return (
            <Reveal key={r.key} delay={i * 0.06}>
              <div className="dx-tile flex h-full flex-col p-5 sm:p-6">
                <div className="flex items-start gap-3.5">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-solid text-on-solid">
                    <r.icon className="h-5 w-5" aria-hidden />
                  </span>
                  <div className="min-w-0">
                    <h3 className="lx-h3">{r.title}</h3>
                    <p className="mt-0.5 text-[14px] text-dim">{r.body}</p>
                  </div>
                </div>

                <ul className="mt-5 flex flex-wrap gap-1.5">
                  {r.sees.map((s) => (
                    <li key={s} className="dx-badge">
                      <Check aria-hidden /> {s}
                    </li>
                  ))}
                </ul>

                <div className="mt-5 grid gap-1.5 sm:grid-cols-2">
                  {acct ? (
                    <>
                      <CopyChip label="Email" value={acct.email} />
                      <CopyChip label="Password" value={acct.password} />
                    </>
                  ) : (
                    <p className="text-[12.5px] leading-snug text-faint sm:col-span-2">
                      Use any phone number. In demo mode the one-time code is filled in for you.
                    </p>
                  )}
                </div>

                <div className="mt-auto flex items-center justify-between gap-3 pt-6">
                  <span className="text-[12px] text-faint">{acct ? acct.who : "No account needed"}</span>
                  <Link href={href} className={cn("dx-btn is-sm", i === 0 ? "is-solid" : "is-ghost")}>
                    {acct ? "Open signed in" : "Open tap page"} <ArrowRight aria-hidden />
                  </Link>
                </div>
              </div>
            </Reveal>
          );
        })}
      </div>

      {shops.length > 0 && (
        <Reveal className="mt-3">
          <div className="dx-tile">
            <div className="flex items-center justify-between px-5 py-4 sm:px-6">
              <p className="text-[13px] font-semibold">Seeded garages</p>
              <span className="dx-badge is-ok">
                <span className="h-1.5 w-1.5 rounded-full bg-ok" /> Live data
              </span>
            </div>
            <ul>
              <AnimatePresence initial={false}>
                {shops.map((s) => {
                  const owner = (Object.keys(DEMO_ACCOUNTS) as DemoKey[]).find(
                    (k) => DEMO_ACCOUNTS[k].shopSlug === s.slug && DEMO_ACCOUNTS[k].role === "owner"
                  );
                  return (
                    <motion.li
                      key={s.slug}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ ease: EASE }}
                      className="flex flex-col gap-3 border-t border-line px-5 py-4 sm:flex-row sm:items-center sm:px-6"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-[15px] font-semibold">{s.name}</p>
                          {s.slowDayActive && <span className="dx-badge is-brand">Slow-day 2× on</span>}
                        </div>
                        <p className="mt-0.5 truncate text-[13px] text-faint">
                          {s.address || `/tap/${s.slug}`} · {s.members} drivers ·{" "}
                          {s.pending > 0 ? `${s.pending} waiting at the counter` : "queue clear"}
                        </p>
                      </div>
                      <div className="flex shrink-0 gap-2">
                        <Link href={`/tap/${s.slug}`} className="dx-btn is-quiet is-sm">
                          Tap page <ArrowUpRight aria-hidden />
                        </Link>
                        <Link href={owner ? `/login?demo=${owner}` : "/login"} className="dx-btn is-ghost is-sm">
                          Dashboard <ArrowUpRight aria-hidden />
                        </Link>
                      </div>
                    </motion.li>
                  );
                })}
              </AnimatePresence>
            </ul>
          </div>
        </Reveal>
      )}
    </div>
  );
}
