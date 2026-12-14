"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Plus } from "lucide-react";
import { EASE } from "./kit";

const ITEMS = [
  {
    q: "Do drivers need to download an app?",
    a: "No. The counter board opens a web page. Drivers sign in with their phone number and a one-time code, add their car, and check in. It works with NFC tap or the QR code.",
  },
  {
    q: "How do drivers reach Level 05?",
    a: "Each visit the cashier approves moves the driver up one level. Levels 01 to 04 come with small perks you choose; Level 05 unlocks the big discount, capped at an amount you set. After redeeming, the driver starts a new cycle as VIP.",
  },
  {
    q: "How do you stop people gaming the rewards?",
    a: "Nothing counts until a cashier approves it with an invoice number. A driver can't check in twice while a visit is waiting. Referral skips only unlock after the friend's first paid visit and are capped per cycle.",
  },
  {
    q: "How are WhatsApp reminders sent?",
    a: "The Reminders screen lists who is due, who has lapsed, and who to invite on slow days, with the message already written. Each one opens in WhatsApp for you to send. Automatic sending needs a WhatsApp Business API key.",
  },
  {
    q: "Can I run more than one garage?",
    a: "Yes. Each shop gets its own tap link, board, staff logins and reward ladder. The platform console lets you onboard new shops and pause or reopen them.",
  },
  {
    q: "What hardware do I need?",
    a: "Just the counter board: any NFC sticker or card written with your tap link, plus the printed QR code. The Board screen in the dashboard prints it and walks you through writing the NFC tag.",
  },
];

export default function Faq() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <div className="dx-tile">
      {ITEMS.map((item, i) => {
        const isOpen = open === i;
        return (
          <div key={item.q} className={i ? "border-t border-line" : undefined}>
            <h3>
              <button
                type="button"
                id={`faq-q-${i}`}
                aria-expanded={isOpen}
                aria-controls={`faq-a-${i}`}
                onClick={() => setOpen(isOpen ? null : i)}
                className="flex w-full items-center justify-between gap-6 px-5 py-5 text-left text-[16px] font-semibold tracking-[-0.015em] transition-colors hover:bg-fill sm:px-6"
              >
                {item.q}
                <motion.span
                  animate={{ rotate: isOpen ? 45 : 0 }}
                  transition={{ duration: 0.3, ease: EASE }}
                  className="grid h-7 w-7 shrink-0 place-items-center rounded-full border border-line text-dim"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden />
                </motion.span>
              </button>
            </h3>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  id={`faq-a-${i}`}
                  role="region"
                  aria-labelledby={`faq-q-${i}`}
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.35, ease: EASE }}
                  className="overflow-hidden"
                >
                  <p className="max-w-[640px] px-5 pb-5 text-[15px] leading-[1.65] text-dim sm:px-6">{item.a}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
