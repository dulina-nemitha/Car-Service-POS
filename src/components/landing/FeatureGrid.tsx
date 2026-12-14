"use client";

import { useState } from "react";
import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import {
  ArrowUpRight,
  BellRing,
  BookOpen,
  Building2,
  CalendarClock,
  Inbox,
  Nfc,
  ShieldCheck,
  Star,
  TrendingUp,
  UserPlus,
  Users,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/format";
import { EASE } from "./kit";

type Who = "cashier" | "owner" | "driver";

const FEATURES: { icon: LucideIcon; name: string; body: string; who: Who[]; href?: string }[] = [
  { icon: Nfc, name: "NFC & QR counter board", body: "A printable standee with your tap link. Drivers tap or scan; no app to install.", who: ["driver", "owner"], href: "/tap/apex-auto" },
  { icon: Inbox, name: "Live counter queue", body: "Check-ins appear on the cashier screen as they happen. Approve or reject in one click.", who: ["cashier"] },
  { icon: Zap, name: "One-sheet approvals", body: "Invoice, amount, mileage and next service in a single sheet, with the reward discount worked out for you.", who: ["cashier"] },
  { icon: BookOpen, name: "Digital service book", body: "Every visit, mileage reading and oil change saved against the car, across all the driver's vehicles.", who: ["driver", "owner"] },
  { icon: Users, name: "Customer directory", body: "Search drivers, see their level, cars and last visit. Filter by reward-ready, VIP, new or lapsed.", who: ["owner", "cashier"] },
  { icon: BellRing, name: "Service-due reminders", body: "See who is due this week and send a WhatsApp reminder with the message already written.", who: ["owner"] },
  { icon: CalendarClock, name: "Lost-customer alerts", body: "Drivers who haven't been back in 180 days (or your own number) are flagged for a win-back message.", who: ["owner"] },
  { icon: TrendingUp, name: "Slow-day 2× boost", body: "Turn on double progress for quiet mornings and invite your regulars in one go.", who: ["owner", "driver"] },
  { icon: UserPlus, name: "Referral skips", body: "Drivers share a link. They skip a level once their friend completes a paid visit, capped per cycle.", who: ["driver"] },
  { icon: Star, name: "Review routing", body: "Happy drivers go to your Google page. Unhappy ones reach a private inbox first.", who: ["owner", "driver"] },
  { icon: ShieldCheck, name: "Abuse protection", body: "No duplicate check-ins, cashier-verified visits, and a currency cap on the Level 05 discount.", who: ["owner"] },
  { icon: Building2, name: "Multi-shop console", body: "Run many garages from one platform console: onboard, pause and open any shop.", who: ["owner"] },
];

const FILTERS: { id: "all" | Who; label: string }[] = [
  { id: "all", label: "Everything" },
  { id: "cashier", label: "For cashiers" },
  { id: "owner", label: "For owners" },
  { id: "driver", label: "For drivers" },
];

export default function FeatureGrid() {
  const [filter, setFilter] = useState<"all" | Who>("all");
  const shown = FEATURES.filter((f) => filter === "all" || f.who.includes(filter));

  return (
    <div>
      <LayoutGroup>
        <div role="tablist" aria-label="Filter features" className="mx-auto flex w-fit flex-wrap justify-center gap-1 rounded-full border border-line bg-tile p-1">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              role="tab"
              type="button"
              aria-selected={filter === f.id}
              onClick={() => setFilter(f.id)}
              className={cn(
                "relative rounded-full px-4 py-1.5 text-[13.5px] font-medium transition-colors",
                filter === f.id ? "text-on-solid" : "text-dim hover:text-ink"
              )}
            >
              {filter === f.id && (
                <motion.span
                  layoutId="lx-filter"
                  className="absolute inset-0 rounded-full bg-solid"
                  transition={{ type: "spring", bounce: 0.18, duration: 0.45 }}
                />
              )}
              <span className="relative">{f.label}</span>
            </button>
          ))}
        </div>

        <motion.ul layout className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout" initial={false}>
            {shown.map((f) => {
              const Icon = f.icon;
              return (
                <motion.li
                  layout
                  key={f.name}
                  initial={{ opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.97 }}
                  transition={{ duration: 0.35, ease: EASE }}
                  className="group dx-tile flex flex-col p-5 transition-colors hover:border-line-hi"
                >
                  <div className="flex items-center justify-between">
                    <span className="grid h-10 w-10 place-items-center rounded-xl border border-line bg-fill text-brand-soft">
                      <Icon className="h-[18px] w-[18px]" aria-hidden />
                    </span>
                    <span className="flex gap-1">
                      {f.who.map((w) => (
                        <span key={w} className="dx-badge capitalize">{w}</span>
                      ))}
                    </span>
                  </div>
                  <h3 className="lx-h3 mt-5">{f.name}</h3>
                  <p className="mt-1.5 text-[14px] leading-[1.55] text-dim">{f.body}</p>
                </motion.li>
              );
            })}
            <motion.li
              layout
              key="more"
              className="dx-tile flex flex-col justify-between border-dashed bg-transparent p-5"
            >
              <p className="text-[14px] leading-[1.55] text-dim">
                All of it is running in the demo, with seeded drivers and visits.
              </p>
              <a href="#demo" className="mt-6 inline-flex items-center gap-1.5 text-[14px] font-semibold text-ink hover:text-brand-soft">
                Open the demo <ArrowUpRight className="h-4 w-4" aria-hidden />
              </a>
            </motion.li>
          </AnimatePresence>
        </motion.ul>
      </LayoutGroup>
    </div>
  );
}
