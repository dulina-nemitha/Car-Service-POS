"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView } from "motion/react";
import { BellRing, Check, Gift, Inbox, QrCode, Settings, Star, Users, Wifi } from "lucide-react";
import LunexLogo from "@/components/LunexLogo";
import { cn, initialsOf } from "@/lib/format";
import { EASE, WindowFrame } from "./kit";

type Arrival = { id: number; name: string; car: string; plate: string; level: number };

const PEOPLE: Omit<Arrival, "id">[] = [
  { name: "Kasun Perera", car: "Toyota Axio", plate: "CAB-4821", level: 3 },
  { name: "Nimali Fernando", car: "Honda Vezel", plate: "KX-2290", level: 4 },
  { name: "Ravindu Silva", car: "Suzuki Wagon R", plate: "BHA-1187", level: 1 },
  { name: "Dinesh Kumar", car: "Toyota Prius", plate: "CBC-5512", level: 5 },
  { name: "Tharushi Jayasena", car: "Nissan Leaf", plate: "CAR-9034", level: 2 },
];

const NAV = [
  { icon: Inbox, label: "Counter", on: true },
  { icon: Users, label: "Customers" },
  { icon: BellRing, label: "Reminders" },
  { icon: Star, label: "Reviews" },
  { icon: QrCode, label: "Board" },
  { icon: Settings, label: "Settings" },
];

function Meter({ level }: { level: number }) {
  return (
    <div className="flex gap-1" aria-hidden>
      {[1, 2, 3, 4, 5].map((n) => (
        <span
          key={n}
          className={cn(
            "h-1.5 flex-1 rounded-full",
            n <= level ? (level >= 5 ? "bg-brand" : "bg-ink") : "bg-fill-hi"
          )}
        />
      ))}
    </div>
  );
}

/**
 * A self-running miniature of the real Counter screen: drivers arrive, the
 * first card gets approved every few seconds and a toast confirms the level.
 */
export default function HeroDemo() {
  const root = useRef<HTMLDivElement>(null);
  const inView = useInView(root, { margin: "-10% 0px" });
  const [queue, setQueue] = useState<Arrival[]>(() =>
    PEOPLE.slice(0, 2).map((p, i) => ({ ...p, id: i }))
  );
  const [approved, setApproved] = useState(7);
  const [pressing, setPressing] = useState<number | null>(null);
  const [toast, setToast] = useState<{ id: number; text: string } | null>(null);
  const queueRef = useRef(queue);
  const nextRef = useRef(2);
  useEffect(() => {
    queueRef.current = queue;
  }, [queue]);

  useEffect(() => {
    if (!inView) return;
    let pending: ReturnType<typeof setTimeout> | undefined;
    const t = setInterval(() => {
      const first = queueRef.current[0];
      if (!first) return;
      setPressing(first.id);
      pending = setTimeout(() => {
        const n = nextRef.current++;
        const p = PEOPLE[n % PEOPLE.length];
        setPressing(null);
        setApproved((a) => a + 1);
        setToast({
          id: first.id,
          text:
            first.level >= 5
              ? `${first.name.split(" ")[0]} redeemed 50% off · now VIP`
              : `${first.name.split(" ")[0]} moved to Level ${first.level + 1}`,
        });
        setQueue((cur) => [...cur.filter((x) => x.id !== first.id), { ...p, id: n }]);
      }, 650);
    }, 3400);
    return () => {
      clearInterval(t);
      clearTimeout(pending);
    };
  }, [inView]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2400);
    return () => clearTimeout(t);
  }, [toast]);

  return (
    <div ref={root} className="relative" aria-label="Preview of the shop dashboard" role="img">
      <WindowFrame title="lunex.auto/shop/apex-auto" className="relative">
        <div className="grid grid-cols-1 md:grid-cols-[200px_minmax(0,1fr)]">
          {/* Sidebar */}
          <aside className="hidden flex-col gap-3 border-r border-line p-3 md:flex">
            <div className="px-2 pt-1 text-ink">
              <LunexLogo height={18} />
            </div>
            <div className="rounded-xl border border-line bg-tile px-3 py-2">
              <p className="text-[12.5px] font-semibold">Apex Auto Care</p>
              <p className="text-[11px] text-faint">Colombo 05 · Owner</p>
            </div>
            <ul className="grid gap-0.5">
              {NAV.map(({ icon: Icon, label, on }) => (
                <li
                  key={label}
                  className={cn(
                    "flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-[12.5px] font-medium",
                    on ? "bg-fill-hi text-ink" : "text-faint"
                  )}
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden />
                  {label}
                  {on && (
                    <span className="ml-auto rounded-full bg-brand px-1.5 text-[10.5px] font-bold text-on-solid tabular-nums">
                      {queue.length}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </aside>

          {/* Main */}
          <div className="relative min-w-0 p-4 sm:p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[18px] font-semibold tracking-[-0.02em]">Counter</p>
                <p className="text-[11.5px] text-faint">Approve visits as drivers check in</p>
              </div>
              <span className="dx-badge is-ok">
                <span className="h-1.5 w-1.5 rounded-full bg-ok" /> Live
              </span>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-4">
              {[
                { k: "Waiting", v: queue.length },
                { k: "Approved today", v: approved },
                { k: "Revenue", v: `LKR ${(approved * 18.4).toFixed(0)}k` },
                { k: "Rewards ready", v: 3 },
              ].map((s) => (
                <div key={s.k} className="bg-tile px-3 py-2.5">
                  <p className="text-[10.5px] font-medium text-faint">{s.k}</p>
                  <motion.p
                    key={String(s.v)}
                    initial={{ opacity: 0.3, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mt-0.5 text-[16px] font-semibold tabular-nums tracking-[-0.02em]"
                  >
                    {s.v}
                  </motion.p>
                </div>
              ))}
            </div>

            <p className="mb-2 mt-5 text-[11px] font-semibold uppercase tracking-[0.12em] text-faint">
              Waiting at the counter
            </p>
            <div className="grid gap-3 sm:grid-cols-2">
              <AnimatePresence mode="popLayout" initial={false}>
                {queue.map((a) => {
                  const reward = a.level >= 5;
                  return (
                    <motion.div
                      layout
                      key={a.id}
                      initial={{ opacity: 0, y: 16, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.25 } }}
                      transition={{ duration: 0.5, ease: EASE }}
                      className="rounded-xl border border-line bg-tile p-3"
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="grid h-8 w-8 place-items-center rounded-full bg-fill-hi text-[11px] font-semibold">
                          {initialsOf(a.name)}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-[13px] font-semibold">{a.name}</p>
                          <p className="truncate text-[11px] text-faint">
                            {a.car} · <span className="font-mono">{a.plate}</span>
                          </p>
                        </div>
                        <span className={cn("dx-badge ml-auto", reward ? "is-brand" : "")}>
                          {reward ? <Gift aria-hidden /> : null}
                          {reward ? "Reward" : `L${a.level}`}
                        </span>
                      </div>
                      <div className="mt-3">
                        <Meter level={a.level} />
                      </div>
                      <div className="mt-3 flex justify-end gap-2">
                        <span className="rounded-full px-2.5 py-1 text-[11.5px] font-semibold text-faint">Reject</span>
                        <motion.span
                          animate={pressing === a.id ? { scale: 0.93 } : { scale: 1 }}
                          className={cn(
                            "inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11.5px] font-semibold transition-colors",
                            pressing === a.id ? "bg-brand text-on-solid" : "bg-solid text-on-solid"
                          )}
                        >
                          <Check className="h-3 w-3" aria-hidden /> Approve visit
                        </motion.span>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>

            <p className="mb-2 mt-5 text-[11px] font-semibold uppercase tracking-[0.12em] text-faint">
              Recent services
            </p>
            <ul className="overflow-hidden rounded-xl border border-line">
              {[
                { n: "Rohan Silva", c: "Honda Fit", inv: "INV-0139", amt: "LKR 14,200", l: "L2 → L3" },
                { n: "Dilshan Jayawardena", c: "Suzuki Swift", inv: "INV-0138", amt: "LKR 21,750", l: "L4 → L5" },
              ].map((r, i) => (
                <li
                  key={r.inv}
                  className={cn("grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-3 py-2.5 text-[12px] sm:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_auto_auto]", i > 0 && "border-t border-line")}
                >
                  <span className="truncate font-medium">
                    {r.n} <span className="text-faint">· {r.c}</span>
                  </span>
                  <span className="hidden font-mono text-faint sm:block">{r.inv}</span>
                  <span className="hidden tabular-nums text-dim sm:block">{r.amt}</span>
                  <span className="dx-badge">{r.l}</span>
                </li>
              ))}
            </ul>

            {/* Toast */}
            <div className="pointer-events-none absolute bottom-4 right-4 sm:bottom-auto sm:right-5 sm:top-4">
              <AnimatePresence>
                {toast && (
                  <motion.div
                    key={toast.id}
                    initial={{ opacity: 0, y: -8, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.35, ease: EASE }}
                    className="flex items-center gap-2 rounded-full border border-line-hi bg-pop px-3 py-1.5 text-[12px] font-semibold shadow-xl"
                  >
                    <span className="grid h-4 w-4 place-items-center rounded-full bg-ok text-on-solid">
                      <Check className="h-2.5 w-2.5" aria-hidden />
                    </span>
                    {toast.text}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </WindowFrame>

      {/* Driver's phone, overlapping the window */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, ease: EASE, delay: 0.5 }}
        className="absolute -bottom-10 -right-2 hidden w-[200px] sm:block lg:-right-10"
      >
        <div className="rounded-[30px] border border-line-hi bg-[#0d0806] p-2 shadow-[0_30px_60px_-20px_rgba(0,0,0,0.9)]">
          <div className="rounded-[23px] border border-line bg-bg px-3.5 pb-4 pt-3">
            <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-fill-hi" />
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-semibold">Apex Auto Care</p>
              <Wifi className="h-3 w-3 rotate-90 text-brand-soft" aria-hidden />
            </div>
            <p className="mt-3 text-[10.5px] text-faint">Welcome back</p>
            <p className="text-[15px] font-semibold tracking-[-0.02em]">Nimali</p>
            <div className="mt-3 rounded-xl border border-line bg-tile p-2.5">
              <div className="flex items-baseline justify-between">
                <p className="text-[10px] text-faint">Level</p>
                <p className="text-[18px] font-semibold tabular-nums">
                  04<span className="text-[11px] text-faint">/05</span>
                </p>
              </div>
              <div className="mt-1.5">
                <Meter level={4} />
              </div>
              <p className="mt-2 text-[10px] leading-snug text-dim">One more visit to unlock 50% off.</p>
            </div>
            <div className="mt-3 rounded-full bg-solid py-2 text-center text-[11.5px] font-semibold text-on-solid">
              Check in · Honda Vezel
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
