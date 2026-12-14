"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useIsPresent } from "motion/react";
import { X } from "lucide-react";
import { cn } from "@/lib/format";
import { Button, EASE, IconButton } from "./ui";

/** The outer layer of a popup; stops catching clicks the moment it starts closing. */
function Layer({ className, children }: { className: string; children: ReactNode }) {
  const present = useIsPresent();
  return <div className={cn(className, !present && "pointer-events-none")}>{children}</div>;
}

function useMounted() {
  const [m, setM] = useState(false);
  useEffect(() => setM(true), []);
  return m;
}

function useIsWide(query = "(min-width: 768px)") {
  const [wide, setWide] = useState(true);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const update = () => setWide(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, [query]);
  return wide;
}

/** Escape to close, Tab stays inside, body stops scrolling, focus goes back where it came from. */
function useModal(open: boolean, onCloseProp: () => void, panel: React.RefObject<HTMLElement | null>) {
  // Parents pass inline callbacks; keep the latest one without re-running the effect on every render.
  const closeRef = useRef(onCloseProp);
  closeRef.current = onCloseProp;

  useEffect(() => {
    const onClose = () => closeRef.current();
    if (!open) return;
    const before = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const raf = requestAnimationFrame(() => {
      const el = panel.current;
      const first = el?.querySelector<HTMLElement>("[data-autofocus]") ?? el;
      first?.focus({ preventScroll: true });
    });

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        // Let an open dropdown close first.
        if (document.querySelector(".dx-pop")) return;
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key !== "Tab" || !panel.current) return;
      const nodes = Array.from(
        panel.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      ).filter((n) => n.offsetParent !== null);
      if (!nodes.length) return;
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);

    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
      before?.focus?.({ preventScroll: true });
    };
  }, [open, panel]);
}

/* ---------------------------------------------------------------- Sheet */

interface SheetProps {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  subtitle?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  width?: number;
  /** Wrap the body and footer in a form. */
  onSubmit?: (e: React.FormEvent) => void;
}

/** Slides in from the right on wide screens and up from the bottom on phones. */
export function Sheet({ open, onClose, title, subtitle, children, footer, width = 480, onSubmit }: SheetProps) {
  const mounted = useMounted();
  const wide = useIsWide();
  const panel = useRef<HTMLDivElement>(null);
  const titleId = useId();
  useModal(open, onClose, panel);

  if (!mounted) return null;

  const Body = onSubmit ? "form" : "div";

  return createPortal(
    <AnimatePresence>
      {open ? (
        <Layer className="dx fixed inset-0 z-[70] bg-transparent">
          <motion.div
            aria-hidden
            className="absolute inset-0 bg-black/60"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={onClose}
          />
          <motion.div
            ref={panel}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            tabIndex={-1}
            initial={wide ? { x: "100%" } : { y: "100%" }}
            animate={wide ? { x: 0 } : { y: 0 }}
            exit={wide ? { x: "100%" } : { y: "100%" }}
            transition={{ duration: 0.36, ease: EASE }}
            style={wide ? { width } : undefined}
            className={cn(
              "absolute flex flex-col border-line-hi bg-bg outline-none",
              wide
                ? "inset-y-0 right-0 max-w-[100vw] border-l"
                : "inset-x-0 bottom-0 max-h-[92dvh] rounded-t-[24px] border-t"
            )}
          >
            {!wide ? <span aria-hidden className="mx-auto mt-2.5 h-1 w-10 flex-none rounded-full bg-fill-hi" /> : null}
            <div className="flex flex-none items-start gap-3 px-6 pb-4 pt-5">
              <div className="min-w-0 flex-1">
                <h2 id={titleId} className="text-[20px] font-bold leading-tight tracking-[-0.025em]">
                  {title}
                </h2>
                {subtitle ? <div className="mt-1 text-[13.5px] text-dim">{subtitle}</div> : null}
              </div>
              <IconButton label="Close" icon={X} onClick={onClose} className="-mr-2 -mt-1" />
            </div>
            <Body
              className="flex min-h-0 flex-1 flex-col"
              {...(onSubmit ? { onSubmit, noValidate: false } : {})}
            >
              <div className="dx-scroll min-h-0 flex-1 overflow-y-auto px-6 pb-6">{children}</div>
              {footer ? (
                <div className="flex flex-none items-center justify-end gap-2 border-t border-line px-6 py-4">
                  {footer}
                </div>
              ) : null}
            </Body>
          </motion.div>
        </Layer>
      ) : null}
    </AnimatePresence>,
    document.body
  );
}

/* ---------------------------------------------------------------- Dialog */

interface DialogProps {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  children?: ReactNode;
  footer?: ReactNode;
}

export function Dialog({ open, onClose, title, children, footer }: DialogProps) {
  const mounted = useMounted();
  const panel = useRef<HTMLDivElement>(null);
  const titleId = useId();
  useModal(open, onClose, panel);

  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      {open ? (
        <Layer className="dx fixed inset-0 z-[75] flex items-end justify-center bg-transparent p-4 sm:items-center">
          <motion.div
            aria-hidden
            className="absolute inset-0 bg-black/60"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
          />
          <motion.div
            ref={panel}
            role="alertdialog"
            aria-modal="true"
            aria-labelledby={titleId}
            tabIndex={-1}
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 4, transition: { duration: 0.14 } }}
            transition={{ duration: 0.24, ease: EASE }}
            className="relative w-full max-w-[420px] rounded-[22px] border border-line-hi bg-pop p-6 outline-none"
          >
            <h2 id={titleId} className="text-[18px] font-bold tracking-[-0.02em]">
              {title}
            </h2>
            {children ? <div className="mt-2 text-[14px] leading-relaxed text-dim">{children}</div> : null}
            {footer ? <div className="mt-6 flex justify-end gap-2">{footer}</div> : null}
          </motion.div>
        </Layer>
      ) : null}
    </AnimatePresence>,
    document.body
  );
}

export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  body,
  confirmLabel,
  tone = "solid",
  busy,
}: {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  body?: ReactNode;
  confirmLabel: string;
  tone?: "solid" | "danger";
  busy?: boolean;
}) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={title}
      footer={
        <>
          <Button variant="ghost" onClick={onClose} data-autofocus={tone === "danger" ? true : undefined}>
            Cancel
          </Button>
          <Button variant={tone} onClick={onConfirm} loading={busy} data-autofocus={tone === "danger" ? undefined : true}>
            {confirmLabel}
          </Button>
        </>
      }
    >
      {body}
    </Dialog>
  );
}
