"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Globe, Lock, Star } from "lucide-react";
import { cn } from "@/lib/format";
import { EASE } from "./kit";

/** Pick a rating and watch where it is routed. */
export default function ReviewRouter() {
  const [stars, setStars] = useState(5);
  const [hover, setHover] = useState<number | null>(null);
  const shown = hover ?? stars;
  const isPublic = stars >= 4;

  return (
    <div className="dx-tile p-5 sm:p-6">
      <p className="text-[12px] font-medium text-faint">After the visit, the driver is asked</p>
      <p className="mt-1 text-[17px] font-semibold tracking-[-0.015em]">How was your service at Apex Auto?</p>

      <div role="radiogroup" aria-label="Rating" className="mt-4 flex gap-1.5" onMouseLeave={() => setHover(null)}>
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={stars === n}
            aria-label={`${n} star${n > 1 ? "s" : ""}`}
            onClick={() => setStars(n)}
            onMouseEnter={() => setHover(n)}
            className="grid h-11 w-11 place-items-center rounded-xl border border-line bg-fill transition-transform hover:scale-105 active:scale-95"
          >
            <Star
              className={cn("h-5 w-5 transition-colors", n <= shown ? "fill-brand text-brand" : "text-faint")}
              aria-hidden
            />
          </button>
        ))}
      </div>

      <div className="mt-5 grid grid-cols-2 gap-2.5">
        {[
          { on: isPublic, icon: Globe, t: "Google reviews", d: "4–5 stars go public" },
          { on: !isPublic, icon: Lock, t: "Private inbox", d: "1–3 stars reach you first" },
        ].map((r) => (
          <motion.div
            key={r.t}
            animate={{ opacity: r.on ? 1 : 0.4 }}
            className={cn(
              "rounded-xl border p-3.5 transition-colors",
              r.on ? "border-brand/50 bg-brand/10" : "border-line bg-transparent"
            )}
          >
            <r.icon className={cn("h-4 w-4", r.on ? "text-brand-soft" : "text-faint")} aria-hidden />
            <p className="mt-2 text-[13.5px] font-semibold">{r.t}</p>
            <p className="text-[12px] text-dim">{r.d}</p>
          </motion.div>
        ))}
      </div>

      <div className="mt-4 h-5 text-[12.5px] text-dim" aria-live="polite">
        <AnimatePresence mode="wait" initial={false}>
          <motion.p
            key={isPublic ? "pub" : "priv"}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.2, ease: EASE }}
          >
            {isPublic
              ? "The driver is sent to your Google review page."
              : "The driver writes privately. It lands in your Reviews inbox."}
          </motion.p>
        </AnimatePresence>
      </div>
    </div>
  );
}
