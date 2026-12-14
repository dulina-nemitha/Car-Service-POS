"use client";

import { forwardRef, useId, type ButtonHTMLAttributes, type ReactNode } from "react";
import { motion } from "motion/react";
import { Loader2, type LucideIcon } from "lucide-react";
import { cn, initialsOf } from "@/lib/format";

export const EASE = [0.22, 1, 0.36, 1] as const;

/* ---------------------------------------------------------------- Buttons */

type ButtonVariant = "solid" | "brand" | "ghost" | "quiet" | "danger";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: "sm" | "md";
  icon?: LucideIcon;
  loading?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = "quiet", size = "md", icon: Icon, loading, className, children, disabled, type = "button", ...rest },
  ref
) {
  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled || loading}
      className={cn("dx-btn", `is-${variant}`, size === "sm" && "is-sm", className)}
      {...rest}
    >
      {loading ? <Loader2 className="dx-spin" aria-hidden /> : Icon ? <Icon aria-hidden /> : null}
      {children}
    </button>
  );
});

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
  icon: LucideIcon;
  spinning?: boolean;
}

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
  { label, icon: Icon, spinning, className, type = "button", ...rest },
  ref
) {
  return (
    <button ref={ref} type={type} aria-label={label} title={label} className={cn("dx-ib", className)} {...rest}>
      <Icon className={spinning ? "dx-spin" : undefined} aria-hidden />
    </button>
  );
});

/* ---------------------------------------------------------------- Layout */

export function PageHeader({
  title,
  subtitle,
  actions,
}: {
  title: string;
  subtitle?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4 px-1">
      <div className="min-w-0">
        <h1 className="text-[30px] font-bold leading-[1.08] tracking-[-0.035em] sm:text-[34px]">{title}</h1>
        {subtitle ? <p className="mt-2 max-w-[60ch] text-[15px] leading-relaxed text-dim">{subtitle}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </div>
  );
}

export function Section({
  label,
  aside,
  children,
  className,
}: {
  label?: ReactNode;
  aside?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("mt-8", className)}>
      {label ? (
        <div className="dx-label">
          <span className="flex items-center gap-2">{label}</span>
          {aside}
        </div>
      ) : null}
      {children}
    </section>
  );
}

export function Tile({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("dx-tile", className)}>{children}</div>;
}

export function RowText({ title, sub }: { title: ReactNode; sub?: ReactNode }) {
  return (
    <span className="dx-row-text">
      <b>{title}</b>
      {sub ? <span>{sub}</span> : null}
    </span>
  );
}

export function Empty({
  icon: Icon,
  title,
  body,
  action,
}: {
  icon: LucideIcon;
  title: string;
  body?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center px-6 py-12 text-center">
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-fill text-dim">
        <Icon className="h-5 w-5" aria-hidden />
      </span>
      <p className="mt-4 text-[15px] font-semibold">{title}</p>
      {body ? <p className="mt-1.5 max-w-[42ch] text-[13.5px] leading-relaxed text-dim">{body}</p> : null}
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}

/* ---------------------------------------------------------------- Bits */

export function Badge({
  tone = "neutral",
  icon: Icon,
  children,
  className,
}: {
  tone?: "neutral" | "brand" | "ok" | "warn" | "bad";
  icon?: LucideIcon;
  children: ReactNode;
  className?: string;
}) {
  return (
    <span className={cn("dx-badge", tone !== "neutral" && `is-${tone}`, className)}>
      {Icon ? <Icon aria-hidden /> : null}
      {children}
    </span>
  );
}

export function Avatar({ name, tone = "neutral", size = 38 }: { name: string; tone?: "neutral" | "brand"; size?: number }) {
  return (
    <span
      aria-hidden
      style={{ width: size, height: size, fontSize: size * 0.36 }}
      className={cn(
        "flex flex-none items-center justify-center rounded-full font-semibold tracking-[-0.01em]",
        tone === "brand" ? "bg-brand/15 text-brand-soft" : "bg-fill-hi text-ink"
      )}
    >
      {initialsOf(name)}
    </span>
  );
}

/** Five segments that fill up to the customer's level; the fifth turns orange when the reward is ready. */
export function LevelMeter({ level, unlocked, compact }: { level: number; unlocked?: boolean; compact?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2" title={`Level ${level} of 5`}>
      <span className="flex gap-[3px]" aria-hidden>
        {[1, 2, 3, 4, 5].map((n) => (
          <span
            key={n}
            className={cn(
              "h-[6px] rounded-full transition-colors duration-300",
              compact ? "w-[10px]" : "w-[14px]",
              n <= level ? (n === 5 || unlocked ? "bg-brand" : "bg-brand-soft") : "bg-fill-hi"
            )}
          />
        ))}
      </span>
      <span className="dx-num text-[12.5px] font-semibold text-dim">
        <span className="sr-only">Level </span>
        {level}/5
      </span>
    </span>
  );
}

export function StatStrip({
  items,
}: {
  items: Array<{ label: string; value: ReactNode; hint?: string; tone?: "brand" | "ok" | "warn" }>;
}) {
  return (
    <div
      className={cn(
        "dx-tile grid gap-px bg-line",
        items.length % 3 === 0 ? "grid-cols-2 sm:grid-cols-3" : "grid-cols-2",
        items.length === 6 && "xl:grid-cols-6",
        items.length === 4 && "lg:grid-cols-4"
      )}
    >
      {items.map((s) => (
        <div key={s.label} className="bg-tile px-5 py-4">
          <p className="text-[12.5px] font-medium text-dim">{s.label}</p>
          <p
            className={cn(
              "dx-num mt-1.5 text-[22px] font-semibold tracking-[-0.02em]",
              s.tone === "brand" && "text-brand-soft",
              s.tone === "ok" && "text-ok",
              s.tone === "warn" && "text-warn"
            )}
          >
            {s.value}
          </p>
          {s.hint ? <p className="mt-0.5 text-[12px] text-faint">{s.hint}</p> : null}
        </div>
      ))}
    </div>
  );
}

/* ---------------------------------------------------------------- Form bits */

export function Field({
  label,
  hint,
  children,
  className,
}: {
  label: string;
  hint?: ReactNode;
  children: (id: string) => ReactNode;
  className?: string;
}) {
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className="dx-field-label">
        {label}
      </label>
      {children(id)}
      {hint ? <p className="dx-hint">{hint}</p> : null}
    </div>
  );
}

export function Switch({
  checked,
  onChange,
  label,
  disabled,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={cn(
        "relative inline-flex h-[28px] w-[46px] flex-none items-center rounded-full p-[3px] transition-colors duration-200",
        checked ? "bg-brand" : "bg-fill-hi",
        disabled && "opacity-50"
      )}
    >
      <motion.span
        layout
        transition={{ type: "spring", stiffness: 600, damping: 36 }}
        className={cn("h-[22px] w-[22px] rounded-full bg-white", checked ? "ml-auto" : "ml-0")}
      />
    </button>
  );
}

/** Pill tabs with a highlight that slides to the chosen option. */
export function Segmented<T extends string>({
  options,
  value,
  onChange,
  id,
}: {
  options: Array<{ value: T; label: ReactNode }>;
  value: T;
  onChange: (v: T) => void;
  id: string;
}) {
  return (
    <div role="tablist" className="inline-flex rounded-full bg-fill p-1">
      {options.map((o) => {
        const on = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            role="tab"
            aria-selected={on}
            onClick={() => onChange(o.value)}
            className={cn(
              "relative h-8 rounded-full px-3.5 text-[13.5px] font-semibold transition-colors duration-200",
              on ? "text-on-solid" : "text-dim hover:text-ink"
            )}
          >
            {on ? (
              <motion.span
                layoutId={`seg-${id}`}
                transition={{ duration: 0.28, ease: EASE }}
                className="absolute inset-0 rounded-full bg-solid"
              />
            ) : null}
            <span className="relative">{o.label}</span>
          </button>
        );
      })}
    </div>
  );
}

export function SearchInput({
  value,
  onChange,
  placeholder,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
}) {
  return (
    <div className="relative min-w-[240px] flex-1">
      <svg
        aria-hidden
        viewBox="0 0 24 24"
        className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-faint"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      >
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-3.5-3.5" />
      </svg>
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        className="dx-input pl-10"
      />
    </div>
  );
}
