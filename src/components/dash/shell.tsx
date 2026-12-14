"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { ChevronsUpDown, LogOut, type LucideIcon } from "lucide-react";
import LunexLogo from "@/components/LunexLogo";
import { cn } from "@/lib/format";
import { Menu, type MenuItem } from "./menu";
import { Avatar, EASE, IconButton } from "./ui";

export interface NavItem {
  id: string;
  label: string;
  icon: LucideIcon;
  count?: number;
  /** Show the count as an orange badge (something needs attention). */
  alert?: boolean;
}

interface ShellProps {
  nav: NavItem[];
  active: string;
  onNavigate: (id: string) => void;
  account: { name: string; sub: string; menu: MenuItem[] };
  user: { name: string; sub: string; onSignOut: () => void };
  sideCard?: ReactNode;
  topStatus?: ReactNode;
  topActions?: ReactNode;
  children: ReactNode;
}

function Count({ item, active }: { item: NavItem; active: boolean }) {
  if (item.count === undefined) return null;
  if (item.alert && item.count > 0) {
    return (
      <span className="dx-num flex h-[22px] min-w-[22px] items-center justify-center rounded-full bg-brand px-1.5 text-[12px] font-semibold text-white">
        {item.count}
      </span>
    );
  }
  return <span className={cn("dx-num text-[13px]", active ? "text-dim" : "text-faint")}>{item.count}</span>;
}

export default function Shell({
  nav,
  active,
  onNavigate,
  account,
  user,
  sideCard,
  topStatus,
  topActions,
  children,
}: ShellProps) {
  const accountTrigger = (compact: boolean) => (
    <Menu
      label="Account"
      align={compact ? "end" : "start"}
      items={account.menu}
      trigger={(p) =>
        compact ? (
          <button
            {...p}
            type="button"
            className="flex items-center gap-2 rounded-full py-1 pl-1 pr-2.5 hover:bg-fill aria-expanded:bg-fill"
          >
            <Avatar name={account.name} tone="brand" size={30} />
            <ChevronsUpDown aria-hidden className="h-4 w-4 text-faint" />
            <span className="sr-only">{account.name} menu</span>
          </button>
        ) : (
          <button
            {...p}
            type="button"
            className="dx-tile flex w-full items-center gap-3 p-3 text-left transition-colors hover:bg-tile-hi aria-expanded:bg-tile-hi"
          >
            <Avatar name={account.name} tone="brand" size={40} />
            <span className="dx-row-text">
              <b className="truncate">{account.name}</b>
              <span className="truncate">{account.sub}</span>
            </span>
            <ChevronsUpDown aria-hidden className="h-4 w-4 flex-none text-faint" />
          </button>
        )
      }
    />
  );

  return (
    <MotionConfig reducedMotion="user">
      <div className="dx min-h-dvh lg:grid lg:grid-cols-[272px_minmax(0,1fr)]">
        {/* ------------------------------------------------ Sidebar */}
        <aside className="no-print dx-noscroll sticky top-0 hidden h-dvh flex-col gap-3 overflow-y-auto border-r border-line px-4 pb-4 pt-6 lg:flex">
          <Link href="/" aria-label="Lunex home" className="mb-2 flex w-fit items-center px-2 text-ink">
            <LunexLogo height={20} />
          </Link>

          {accountTrigger(false)}

          <nav aria-label="Sections" className="dx-tile p-1.5">
            {nav.map((item) => {
              const on = item.id === active;
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  aria-current={on ? "page" : undefined}
                  className={cn(
                    "relative flex h-11 w-full items-center gap-3 rounded-[13px] px-3 text-left text-[14.5px] font-medium transition-colors",
                    on ? "text-ink" : "text-dim hover:bg-fill hover:text-ink"
                  )}
                >
                  {on ? (
                    <motion.span
                      layoutId="nav-on"
                      transition={{ duration: 0.3, ease: EASE }}
                      className="absolute inset-0 rounded-[13px] bg-fill-hi"
                    />
                  ) : null}
                  <Icon aria-hidden className="relative h-[18px] w-[18px] flex-none" strokeWidth={1.9} />
                  <span className="relative flex-1 truncate">{item.label}</span>
                  <span className="relative">
                    <Count item={item} active={on} />
                  </span>
                </button>
              );
            })}
          </nav>

          {sideCard}

          <div className="flex-1" />

          <div className="flex items-center gap-3 rounded-2xl px-2 py-2">
            <Avatar name={user.name} size={34} />
            <span className="dx-row-text">
              <b className="truncate !text-[14px]">{user.name}</b>
              <span className="truncate !text-[12.5px]">{user.sub}</span>
            </span>
            <IconButton label="Sign out" icon={LogOut} onClick={user.onSignOut} />
          </div>
        </aside>

        {/* ------------------------------------------------ Main */}
        <div className="min-w-0">
          <header className="no-print sticky top-0 z-30 bg-gradient-to-b from-bg from-70% to-transparent">
            <div className="mx-auto flex h-16 max-w-[1120px] items-center gap-3 px-4 sm:px-8">
              <Link href="/" aria-label="Lunex home" className="text-ink lg:hidden">
                <LunexLogo height={18} />
              </Link>
              <div className="flex min-w-0 flex-1 items-center justify-end gap-2 lg:justify-start">{topStatus}</div>
              <div className="flex items-center gap-1.5">{topActions}</div>
              <div className="lg:hidden">{accountTrigger(true)}</div>
            </div>
            {/* Phone and tablet: the sections become a row of chips */}
            <nav aria-label="Sections" className="dx-noscroll flex gap-1.5 overflow-x-auto px-4 pb-3 sm:px-8 lg:hidden">
              {nav.map((item) => {
                const on = item.id === active;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onNavigate(item.id)}
                    aria-current={on ? "page" : undefined}
                    className={cn(
                      "relative flex h-9 flex-none items-center gap-2 rounded-full border px-3.5 text-[13.5px] font-semibold transition-colors",
                      on ? "border-transparent text-on-solid" : "border-line bg-tile text-dim"
                    )}
                  >
                    {on ? (
                      <motion.span
                        layoutId="chip-on"
                        transition={{ duration: 0.3, ease: EASE }}
                        className="absolute inset-0 rounded-full bg-solid"
                      />
                    ) : null}
                    <span className="relative">{item.label}</span>
                    {item.count !== undefined && item.count > 0 ? (
                      <span className={cn("dx-num relative text-[12px]", on ? "text-on-solid/70" : "text-faint")}>
                        {item.count}
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </nav>
          </header>

          <main className="mx-auto max-w-[1120px] px-4 pb-28 pt-2 sm:px-8 lg:pt-4">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={active}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4, transition: { duration: 0.12 } }}
                transition={{ duration: 0.3, ease: EASE }}
              >
                {children}
              </motion.div>
            </AnimatePresence>
          </main>
        </div>
      </div>
    </MotionConfig>
  );
}

/** Small status line for the top bar, e.g. a live dot and "Updated just now". */
export function LiveStatus({ label, live = true }: { label: string; live?: boolean }) {
  return (
    <span className="hidden items-center gap-2 text-[13px] text-dim sm:inline-flex">
      <span className={cn("h-2 w-2 rounded-full", live ? "bg-ok" : "bg-faint")} aria-hidden />
      {label}
    </span>
  );
}
