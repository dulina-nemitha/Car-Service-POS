"use client";

import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";
import { cn } from "@/lib/format";
import { EASE } from "./ui";

type Tone = "ok" | "bad" | "info";

interface ToastItem {
  id: number;
  message: string;
  tone: Tone;
  action?: { label: string; href: string };
}

type ToastFn = (message: string, opts?: { tone?: Tone; action?: { label: string; href: string } }) => void;

const ToastCtx = createContext<ToastFn>(() => {});

export function useToast() {
  return useContext(ToastCtx);
}

const ICON = { ok: CheckCircle2, bad: AlertCircle, info: Info };

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const next = useRef(1);

  const dismiss = useCallback((id: number) => setItems((all) => all.filter((t) => t.id !== id)), []);

  const toast = useCallback<ToastFn>(
    (message, opts = {}) => {
      const id = next.current++;
      setItems((all) => [...all.slice(-2), { id, message, tone: opts.tone ?? "ok", action: opts.action }]);
      window.setTimeout(() => dismiss(id), opts.action ? 7000 : 4200);
    },
    [dismiss]
  );

  return (
    <ToastCtx.Provider value={toast}>
      {children}
      <div
        aria-live="polite"
        className="no-print pointer-events-none fixed inset-x-0 top-3 z-[90] flex flex-col items-center gap-2 px-4 sm:inset-x-auto sm:right-5 sm:top-5 sm:items-end"
      >
        <AnimatePresence initial={false}>
          {items.map((t) => {
            const Icon = ICON[t.tone];
            return (
              <motion.div
                key={t.id}
                layout
                initial={{ opacity: 0, y: -12, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.97, transition: { duration: 0.15 } }}
                transition={{ duration: 0.26, ease: EASE }}
                role="status"
                className="dx pointer-events-auto flex w-full max-w-[400px] items-center gap-3 rounded-2xl border border-line-hi bg-pop py-3 pl-4 pr-2 shadow-[0_18px_40px_-14px_rgb(0_0_0/0.7)]"
              >
                <Icon
                  aria-hidden
                  className={cn(
                    "h-[18px] w-[18px] flex-none",
                    t.tone === "ok" && "text-ok",
                    t.tone === "bad" && "text-bad",
                    t.tone === "info" && "text-brand-soft"
                  )}
                />
                <p className="flex-1 text-[14px] leading-snug">{t.message}</p>
                {t.action ? (
                  <a
                    href={t.action.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-none rounded-full px-2.5 py-1 text-[13px] font-semibold text-brand-soft hover:bg-fill"
                  >
                    {t.action.label}
                  </a>
                ) : null}
                <button
                  type="button"
                  aria-label="Dismiss"
                  onClick={() => dismiss(t.id)}
                  className="dx-ib h-8 w-8 flex-none"
                >
                  <X aria-hidden />
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </ToastCtx.Provider>
  );
}
