"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, Menu, X } from "lucide-react";
import LunexLogo from "@/components/LunexLogo";
import { cn } from "@/lib/format";
import { EASE } from "./kit";

const LINKS = [
  { href: "#ladder", label: "Rewards" },
  { href: "#how", label: "How it works" },
  { href: "#features", label: "Features" },
  { href: "#retention", label: "Retention" },
  { href: "#demo", label: "Demo" },
  { href: "#faq", label: "FAQ" },
];

export default function LandingNav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 12);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header
      className={cn(
        "sticky top-0 z-50 border-b transition-[background,border-color,backdrop-filter] duration-300",
        scrolled || open
          ? "border-line bg-bg/80 backdrop-blur-xl"
          : "border-transparent bg-transparent"
      )}
    >
      <div className="mx-auto flex h-16 max-w-[1200px] items-center gap-6 px-5 sm:px-8">
        <Link href="/" aria-label="Lunex Auto home" className="flex items-center text-ink">
          <LunexLogo height={26} />
        </Link>

        <nav aria-label="Sections" className="hidden items-center gap-1 lg:flex">
          {LINKS.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="rounded-full px-3 py-1.5 text-[13.5px] font-medium text-dim transition-colors hover:bg-fill hover:text-ink"
            >
              {l.label}
            </a>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <Link href="/login" className="hidden px-3 text-[13.5px] font-medium text-dim transition-colors hover:text-ink sm:block">
            Sign in
          </Link>
          <a href="#demo" className="dx-btn is-solid is-sm">
            Try the demo <ArrowRight aria-hidden />
          </a>
          <button
            type="button"
            className="dx-ib lg:hidden"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="lx-mobile-nav"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X aria-hidden /> : <Menu aria-hidden />}
          </button>
        </div>
      </div>

      <AnimatePresence initial={false}>
        {open && (
          <motion.nav
            id="lx-mobile-nav"
            aria-label="Sections"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: EASE }}
            className="overflow-hidden border-t border-line lg:hidden"
          >
            <ul className="mx-auto grid max-w-[1200px] gap-1 px-5 py-3 sm:px-8">
              {LINKS.map((l) => (
                <li key={l.href}>
                  <a
                    href={l.href}
                    onClick={() => setOpen(false)}
                    className="block rounded-xl px-3 py-2.5 text-[15px] font-medium text-dim hover:bg-fill hover:text-ink"
                  >
                    {l.label}
                  </a>
                </li>
              ))}
              <li>
                <Link href="/login" className="block rounded-xl px-3 py-2.5 text-[15px] font-medium text-dim hover:bg-fill hover:text-ink">
                  Staff sign in
                </Link>
              </li>
            </ul>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
