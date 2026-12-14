"use client";

import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
  type RefObject,
} from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import { Check, ChevronDown, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/format";
import { EASE } from "./ui";

/* ---------------------------------------------------------------- Popover */

interface PopoverProps {
  anchor: RefObject<HTMLElement | null>;
  open: boolean;
  onClose: () => void;
  align?: "start" | "end";
  matchWidth?: boolean;
  children: ReactNode;
  id?: string;
  role?: string;
  label?: string;
}

/** Floats next to its anchor in a portal, so tiles with overflow:hidden never clip it. */
export function Popover({ anchor, open, onClose, align = "start", matchWidth, children, id, role, label }: PopoverProps) {
  const panel = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);
  const [pos, setPos] = useState<{ top: number; left: number; width?: number; up: boolean } | null>(null);

  useEffect(() => setMounted(true), []);

  const place = useCallback(() => {
    const a = anchor.current;
    if (!a) return;
    const r = a.getBoundingClientRect();
    const w = panel.current?.offsetWidth ?? 220;
    const h = panel.current?.offsetHeight ?? 200;
    const up = r.bottom + 8 + h > window.innerHeight && r.top - 8 - h > 0;
    let left = align === "end" ? r.right - (matchWidth ? r.width : w) : r.left;
    left = Math.max(8, Math.min(left, window.innerWidth - (matchWidth ? r.width : w) - 8));
    setPos({ top: up ? r.top - 6 - h : r.bottom + 6, left, width: matchWidth ? r.width : undefined, up });
  }, [anchor, align, matchWidth]);

  useLayoutEffect(() => {
    if (!open) return;
    place();
    // A second pass once the panel has its real size.
    const raf = requestAnimationFrame(place);
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
    };
  }, [open, place]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node;
      if (panel.current?.contains(t) || anchor.current?.contains(t)) return;
      onClose();
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open, onClose, anchor]);

  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      {open ? (
        <motion.div
          ref={panel}
          id={id}
          role={role}
          aria-label={label}
          initial={{ opacity: 0, scale: 0.96, y: pos?.up ? 4 : -4 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.97, transition: { duration: 0.12 } }}
          transition={{ duration: 0.18, ease: EASE }}
          style={{
            position: "fixed",
            top: pos?.top ?? -9999,
            left: pos?.left ?? -9999,
            width: pos?.width,
            transformOrigin: `${align === "end" ? "right" : "left"} ${pos?.up ? "bottom" : "top"}`,
            zIndex: 80,
          }}
          className="dx dx-pop dx-scroll max-h-[min(360px,70vh)] overflow-y-auto"
        >
          {children}
        </motion.div>
      ) : null}
    </AnimatePresence>,
    document.body
  );
}

/** Arrow keys, Home/End move focus between items; Escape and Tab close. */
function useListKeys(container: () => HTMLElement | null, onClose: () => void, selector: string) {
  return (e: ReactKeyboardEvent) => {
    const items = Array.from(container()?.querySelectorAll<HTMLElement>(selector) ?? []);
    if (!items.length) return;
    const i = items.indexOf(document.activeElement as HTMLElement);
    if (e.key === "ArrowDown") {
      e.preventDefault();
      items[(i + 1) % items.length].focus();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      items[(i - 1 + items.length) % items.length].focus();
    } else if (e.key === "Home") {
      e.preventDefault();
      items[0].focus();
    } else if (e.key === "End") {
      e.preventDefault();
      items[items.length - 1].focus();
    } else if (e.key === "Escape" || e.key === "Tab") {
      if (e.key === "Escape") e.preventDefault();
      onClose();
    }
  };
}

/* ---------------------------------------------------------------- Menu */

export type MenuItem =
  | {
      label: string;
      icon?: LucideIcon;
      onSelect?: () => void;
      href?: string;
      external?: boolean;
      danger?: boolean;
      hint?: string;
    }
  | "separator";

interface MenuProps {
  items: MenuItem[];
  align?: "start" | "end";
  label: string;
  trigger: (props: {
    ref: RefObject<HTMLButtonElement | null>;
    onClick: () => void;
    "aria-haspopup": "menu";
    "aria-expanded": boolean;
    "aria-controls": string;
    onKeyDown: (e: ReactKeyboardEvent) => void;
  }) => ReactNode;
}

export function Menu({ items, align = "end", label, trigger }: MenuProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLButtonElement>(null);
  const id = useId();

  const close = useCallback((refocus = true) => {
    setOpen(false);
    if (refocus) ref.current?.focus();
  }, []);

  useEffect(() => {
    if (!open) return;
    const raf = requestAnimationFrame(() => {
      document.getElementById(id)?.querySelector<HTMLElement>("[role=menuitem]")?.focus();
    });
    return () => cancelAnimationFrame(raf);
  }, [open, id]);

  const onKeyDown = useListKeys(() => document.getElementById(id), () => close(), "[role=menuitem]");

  return (
    <>
      {trigger({
        ref,
        onClick: () => setOpen((o) => !o),
        "aria-haspopup": "menu",
        "aria-expanded": open,
        "aria-controls": id,
        onKeyDown: (e) => {
          if (e.key === "ArrowDown" && !open) {
            e.preventDefault();
            setOpen(true);
          }
        },
      })}
      <Popover anchor={ref} open={open} onClose={() => close(false)} align={align} id={id} role="menu" label={label}>
        <div onKeyDown={onKeyDown}>
          {items.map((item, i) => {
            if (item === "separator") return <div key={`sep-${i}`} className="dx-pop-sep" role="separator" />;
            const Icon = item.icon;
            const body = (
              <>
                {Icon ? <Icon aria-hidden /> : null}
                <span className="flex-1">{item.label}</span>
                {item.hint ? <span className="text-[12px] text-faint">{item.hint}</span> : null}
              </>
            );
            const cls = cn("dx-pop-item", item.danger && "is-danger");
            if (item.href) {
              return (
                <a
                  key={item.label}
                  role="menuitem"
                  tabIndex={-1}
                  href={item.href}
                  target={item.external ? "_blank" : undefined}
                  rel={item.external ? "noopener noreferrer" : undefined}
                  className={cls}
                  onClick={() => close(false)}
                >
                  {body}
                </a>
              );
            }
            return (
              <button
                key={item.label}
                type="button"
                role="menuitem"
                tabIndex={-1}
                className={cls}
                onClick={() => {
                  close();
                  item.onSelect?.();
                }}
              >
                {body}
              </button>
            );
          })}
        </div>
      </Popover>
    </>
  );
}

/* ---------------------------------------------------------------- Select */

export interface SelectOption<T extends string> {
  value: T;
  label: string;
  hint?: string;
}

interface SelectProps<T extends string> {
  value: T;
  options: Array<SelectOption<T>>;
  onChange: (v: T) => void;
  label: string;
  id?: string;
  className?: string;
  size?: "sm" | "md";
}

/** A listbox dropdown that looks like the other inputs. */
export function Select<T extends string>({ value, options, onChange, label, id, className, size = "md" }: SelectProps<T>) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLButtonElement>(null);
  const listId = useId();
  const current = options.find((o) => o.value === value);

  const close = useCallback((refocus = true) => {
    setOpen(false);
    if (refocus) ref.current?.focus();
  }, []);

  useEffect(() => {
    if (!open) return;
    const raf = requestAnimationFrame(() => {
      const list = document.getElementById(listId);
      (list?.querySelector<HTMLElement>("[aria-selected=true]") ?? list?.querySelector<HTMLElement>("[role=option]"))?.focus();
    });
    return () => cancelAnimationFrame(raf);
  }, [open, listId]);

  const onKeyDown = useListKeys(() => document.getElementById(listId), () => close(), "[role=option]");

  return (
    <>
      <button
        ref={ref}
        id={id}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-label={id ? undefined : label}
        onClick={() => setOpen((o) => !o)}
        onKeyDown={(e) => {
          if ((e.key === "ArrowDown" || e.key === "ArrowUp") && !open) {
            e.preventDefault();
            setOpen(true);
          }
        }}
        className={cn(
          "dx-input flex items-center justify-between gap-2 text-left",
          size === "sm" && "h-9 w-auto rounded-full pl-3.5 pr-3 text-[13.5px] font-medium",
          className
        )}
      >
        <span className="truncate">{current?.label ?? "Choose"}</span>
        <ChevronDown
          aria-hidden
          className={cn("h-4 w-4 flex-none text-faint transition-transform duration-200", open && "rotate-180")}
        />
      </button>
      <Popover
        anchor={ref}
        open={open}
        onClose={() => close(false)}
        matchWidth={size === "md"}
        id={listId}
        role="listbox"
        label={label}
      >
        <div onKeyDown={onKeyDown}>
          {options.map((o) => {
            const on = o.value === value;
            return (
              <button
                key={o.value}
                type="button"
                role="option"
                aria-selected={on}
                tabIndex={-1}
                className="dx-pop-item"
                onClick={() => {
                  onChange(o.value);
                  close();
                }}
              >
                <span className="flex min-w-0 flex-1 flex-col py-1.5">
                  <span className="truncate">{o.label}</span>
                  {o.hint ? <span className="text-[12px] font-normal text-faint">{o.hint}</span> : null}
                </span>
                <Check aria-hidden className={cn("!text-brand-soft", on ? "opacity-100" : "opacity-0")} />
              </button>
            );
          })}
        </div>
      </Popover>
    </>
  );
}
