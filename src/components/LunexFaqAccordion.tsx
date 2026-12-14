"use client";

import { useState } from "react";

const FAQ_ITEMS = [
  {
    q: "How does the Lunex NFC & QR cashier board work?",
    a: "Place the Lunex standee at your cashier counter. Customers tap their phone or scan the QR code to sign in with their mobile number and 6-digit OTP, select their vehicle, and check in—no app download needed.",
  },
  {
    q: "How do customers reach Level 05 and unlock 50% OFF?",
    a: "Each cashier-approved service moves the customer up one level—unlocking small perks from Level 01 to 04 and unlocking 50% OFF (with your configurable cap and scope) at Level 05, before rolling into VIP Cycle #2.",
  },
  {
    q: "How does the friend referral skip-a-level rule prevent abuse?",
    a: "When a customer shares their referral link, they only skip one level after their referred friend completes their first cashier-approved paid service—and skips are capped per cycle so every reward stays profitable.",
  },
  {
    q: "What else is included for car service owners?",
    a: "Every shop gets a live Cashier Queue, Digital Vehicle Service Book, automated WhatsApp service reminders, 180-day Lost-Customer Alerts, Slow-Day 2× Promos, and smart review routing that sends 4–5★ to Google and 1–3★ privately to the manager.",
  },
];

export default function LunexFaqAccordion() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="lunex-glass w-full max-w-[700px] rounded-3xl px-6 py-2 sm:px-7">
      {FAQ_ITEMS.map((item, idx) => {
        const isOpen = openIndex === idx;
        return (
          <div
            key={item.q}
            className="border-b border-[rgba(255,214,170,0.18)] last:border-b-0"
          >
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() => setOpenIndex(isOpen ? null : idx)}
              className="flex w-full items-center justify-between gap-5 py-[18px] text-left text-[17px] font-semibold tracking-[-0.01em] text-[#fff7ee] focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-[#fff7ee]"
            >
              <span>{item.q}</span>
              <svg
                viewBox="0 0 14 14"
                className={`h-[14px] w-[14px] flex-none fill-none stroke-[#ffd6aa] stroke-[2] transition-transform duration-[350ms] ease-[cubic-bezier(.2,.8,.2,1)] ${
                  isOpen ? "rotate-180" : ""
                }`}
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M3 5l4 4 4-4" />
              </svg>
            </button>
            <div
              className={`grid transition-[grid-template-rows] duration-[400ms] ease-[cubic-bezier(.2,.8,.2,1)] ${
                isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
              }`}
            >
              <div className="overflow-hidden">
                <p className="pb-[20px] pr-[20px] text-[15px] leading-[1.6] text-[#f0d9c2]">
                  {item.a}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
