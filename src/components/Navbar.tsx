"use client";

import Link from "next/link";
import { motion } from "motion/react";
import LunexLogo from "@/components/LunexLogo";

export default function Navbar() {
  return (
    <motion.nav
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="relative z-20 px-6 py-6 w-full"
    >
      <div className="liquid-glass rounded-full px-6 py-3 flex items-center justify-between max-w-5xl mx-auto">
        <div className="flex items-center gap-8">
          <Link href="/" aria-label="Lunex" className="flex items-center gap-2 text-white">
            <LunexLogo height={24} className="text-white" />
          </Link>

          <div className="hidden md:flex items-center gap-8 text-white/80 text-sm font-medium">
            <Link
              href="/tap/apex-auto"
              className="hover:text-white transition-colors duration-300"
            >
              NFC Tap Demo
            </Link>
            <Link
              href="/shop/apex-auto"
              className="hover:text-white transition-colors duration-300"
            >
              Cashier Portal
            </Link>
            <Link
              href="/admin"
              className="hover:text-white transition-colors duration-300"
            >
              Super-Admin
            </Link>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <Link
            href="/tap/apex-auto"
            className="text-white hover:text-white/80 transition-colors text-sm font-medium cursor-pointer"
          >
            Customer Tap
          </Link>
          <Link
            href="/login"
            className="liquid-glass rounded-full px-6 py-2 text-sm font-medium text-white hover:opacity-90 transition-opacity cursor-pointer"
          >
            Login
          </Link>
        </div>
      </div>
    </motion.nav>
  );
}
