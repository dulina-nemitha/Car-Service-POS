"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, Check } from "lucide-react";

const PROMPT_TEXT = "Enter Your Email Here For Early Access";
const SUBMITTED_TEXT = "You Will Receive Notifications By Email";

export default function Hero() {
  const [mode, setMode] = useState<"button" | "form">("button");
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [placeholder, setPlaceholder] = useState("");

  useEffect(() => {
    if (mode !== "form") {
      setPlaceholder("");
      return;
    }

    const target = submitted ? SUBMITTED_TEXT : PROMPT_TEXT;
    let index = 0;
    setPlaceholder("");

    const interval = setInterval(() => {
      index += 1;
      setPlaceholder(target.slice(0, index));
      if (index >= target.length) {
        clearInterval(interval);
      }
    }, 60);

    return () => clearInterval(interval);
  }, [mode, submitted]);

  useEffect(() => {
    if (!submitted) return;
    const timer = setTimeout(() => {
      setSubmitted(false);
      setEmail("");
      setMode("button");
    }, 4000);
    return () => clearTimeout(timer);
  }, [submitted]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim() || submitted) return;
    setEmail("");
    setSubmitted(true);
  }

  return (
    <section className="relative flex-1 flex flex-col items-center justify-center px-6">
      <div className="relative z-10 text-center max-w-5xl mx-auto flex flex-col items-center justify-center w-full gap-12">
        <div className="flex flex-col items-center">
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-white/80 text-[10px] md:text-[11px] font-medium tracking-[0.2em] uppercase mb-4"
          >
            NFC LOYALTY &amp; DIGITAL SERVICE BOOK FOR CAR GARAGES
          </motion.p>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
            style={{ fontFamily: "'Instrument Serif', serif" }}
            className="text-4xl md:text-[64px] font-medium tracking-[-0.01em] leading-[1.1] mb-6 bg-gradient-to-b from-white via-white/95 to-white/70 bg-clip-text text-transparent max-w-4xl"
          >
            A new way to turn every service
            <br className="hidden md:block" /> into five-visit loyalty
          </motion.h1>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="min-h-[50px] mt-2 flex items-center justify-center w-full"
          >
            <AnimatePresence mode="wait">
              {mode === "button" ? (
                <motion.button
                  key="cta-button"
                  type="button"
                  initial={{ scale: 0.95, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.95, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  onClick={() => setMode("form")}
                  className="px-10 py-3 text-[14px] font-medium border border-white/10 rounded-full hover:border-white/30 hover:bg-white/[0.02] transition-all duration-300 text-white/90 backdrop-blur-sm cursor-pointer"
                >
                  Get early access
                </motion.button>
              ) : (
                <motion.form
                  key="cta-form"
                  initial={{ scale: 0.95, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.95, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  onSubmit={handleSubmit}
                  className="flex items-center gap-2 pl-5 pr-1.5 py-1.5 text-[14px] font-medium border border-white/20 rounded-full bg-white/[0.02] backdrop-blur-sm w-full max-w-[320px] focus-within:border-white/40 transition-colors duration-300"
                >
                  <input
                    type="email"
                    required
                    autoFocus
                    disabled={submitted}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={placeholder}
                    className="flex-1 min-w-0 bg-transparent text-white placeholder-white/45 text-[13px] focus:outline-none"
                  />
                  <button
                    type="submit"
                    aria-label={submitted ? "Submitted" : "Submit email"}
                    className="glass-pill flex h-8 w-8 shrink-0 items-center justify-center text-white hover:bg-white/10 transition-colors cursor-pointer"
                  >
                    {submitted ? (
                      <Check className="h-4 w-4 text-white" />
                    ) : (
                      <ArrowRight className="h-4 w-4 text-white" />
                    )}
                  </button>
                </motion.form>
              )}
            </AnimatePresence>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
        >
          <Link
            href="/tap/apex-auto"
            className="text-white/80 hover:text-white/40 transition-colors duration-300 text-[13px] font-medium tracking-wide"
          >
            Launch Live NFC Demo
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
