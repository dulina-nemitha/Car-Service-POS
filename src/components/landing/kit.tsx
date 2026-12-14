"use client";

import type { ReactNode } from "react";
import { motion, MotionConfig } from "motion/react";
import { cn } from "@/lib/format";

export const EASE = [0.22, 1, 0.36, 1] as const;

/** Respect the OS reduced-motion setting for everything on the landing page. */
export function MotionRoot({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}

/** Fade-and-rise once when the block scrolls into view. */
export function Reveal({
  children,
  delay = 0,
  y = 18,
  className,
  as = "div",
}: {
  children: ReactNode;
  delay?: number;
  y?: number;
  className?: string;
  as?: "div" | "li";
}) {
  const C = as === "li" ? motion.li : motion.div;
  return (
    <C
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -12% 0px" }}
      transition={{ duration: 0.7, ease: EASE, delay }}
    >
      {children}
    </C>
  );
}

/** Raycast-style heading: a short statement, then a dimmer second line. */
export function SectionHead({
  eyebrow,
  title,
  sub,
  align = "center",
  className,
}: {
  eyebrow?: string;
  title: ReactNode;
  sub?: ReactNode;
  align?: "center" | "left";
  className?: string;
}) {
  return (
    <Reveal className={cn(align === "center" ? "mx-auto max-w-[1000px] text-center" : "max-w-[560px]", className)}>
      {eyebrow && <p className="lx-eyebrow">{eyebrow}</p>}
      <h2 className="lx-h2 mt-4">
        {title}
        {sub && (
          <>
            <br />
            <span className="text-faint">{sub}</span>
          </>
        )}
      </h2>
    </Reveal>
  );
}

/** Minimal macOS-ish window frame used around product mocks. */
export function WindowFrame({
  title,
  children,
  className,
}: {
  title?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("lx-window", className)}>
      <div className="flex h-10 items-center gap-2 border-b border-line px-4">
        <span className="h-2.5 w-2.5 rounded-full bg-fill-hi" />
        <span className="h-2.5 w-2.5 rounded-full bg-fill-hi" />
        <span className="h-2.5 w-2.5 rounded-full bg-fill-hi" />
        {title && (
          <span className="mx-auto -translate-x-6 truncate rounded-md bg-fill px-3 py-0.5 text-[11.5px] font-medium text-faint">
            {title}
          </span>
        )}
      </div>
      {children}
    </div>
  );
}
