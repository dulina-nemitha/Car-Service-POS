"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView } from "motion/react";
import { cn } from "@/lib/format";
import { EASE } from "./kit";

const LEVELS = [
  { n: 1, title: "First visit", perk: "Washer-fluid top-up and an air freshener.", note: "Every approved service moves the driver up one level." },
  { n: 2, title: "Second visit", perk: "Tyre pressure and battery health check.", note: "Small perks cost you little and give drivers a reason to stay." },
  { n: 3, title: "Third visit", perk: "Interior vacuum and exterior foam wash.", note: "Referrals can skip a level, but only after the friend's first paid visit." },
  { n: 4, title: "Fourth visit", perk: "Priority bay booking and a skip-the-queue lane.", note: "The driver's phone shows exactly how close they are." },
  { n: 5, title: "Fifth visit", perk: "50% off the service, up to the cap you set.", note: "After redeeming, the driver starts again as VIP." },
];

/** Five physical keycaps; pressing one reveals that level. Auto-plays until touched. */
export default function LadderKeys() {
  const [active, setActive] = useState(1);
  const [touched, setTouched] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: "-20% 0px" });

  useEffect(() => {
    if (touched || !inView) return;
    const t = setInterval(() => setActive((a) => (a % 5) + 1), 2200);
    return () => clearInterval(t);
  }, [touched, inView]);

  const level = LEVELS[active - 1];

  return (
    <div ref={ref}>
      <div
        role="group"
        aria-label="Reward levels"
        className="mx-auto grid max-w-[880px] grid-cols-5 gap-2.5 sm:gap-4"
        onKeyDown={(e) => {
          if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
          e.preventDefault();
          setTouched(true);
          const to = e.key === "ArrowRight" ? (active % 5) + 1 : ((active + 3) % 5) + 1;
          setActive(to);
          (e.currentTarget.querySelectorAll("button")[to - 1] as HTMLButtonElement)?.focus();
        }}
      >
        {LEVELS.map((l) => (
          <button
            key={l.n}
            type="button"
            aria-pressed={active === l.n}
            aria-label={`Level ${l.n}: ${l.perk}`}
            tabIndex={active === l.n ? 0 : -1}
            onClick={() => {
              setTouched(true);
              setActive(l.n);
            }}
            onMouseEnter={() => {
              setTouched(true);
              setActive(l.n);
            }}
            className={cn("lx-key aspect-square p-2.5 sm:p-4", l.n === 5 && "is-reward")}
          >
            <span className={cn("text-[10px] font-semibold uppercase tracking-[0.12em] sm:text-[11px]", l.n === 5 ? "text-[#1a0d05]/70" : "text-faint")}>
              {l.n === 5 ? "Reward" : "Level"}
            </span>
            <span className="text-[28px] font-semibold leading-none tracking-[-0.04em] tabular-nums sm:text-[52px]">
              0{l.n}
            </span>
          </button>
        ))}
      </div>

      <div className="mx-auto mt-10 max-w-[620px] text-center" aria-live="polite">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={active}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.3, ease: EASE }}
          >
            <p className="text-[13px] font-semibold text-brand-soft">{level.title}</p>
            <p className="mt-1.5 text-[22px] font-semibold tracking-[-0.025em] sm:text-[26px]">{level.perk}</p>
            <p className="mt-2 text-[15px] text-dim">{level.note}</p>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
