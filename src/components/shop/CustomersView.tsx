"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronRight, Crown, Gift, Users } from "lucide-react";
import { cn, timeAgo } from "@/lib/format";
import { Select } from "@/components/dash/menu";
import { Avatar, Badge, EASE, Empty, LevelMeter, PageHeader, SearchInput, Tile } from "@/components/dash/ui";
import type { DashboardData, ShopActions } from "./types";

type Filter = "all" | "reward" | "vip" | "lost" | "new";
type Sort = "recent" | "level" | "name";

export default function CustomersView({ data, actions }: { data: DashboardData; actions: ShopActions }) {
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [sort, setSort] = useState<Sort>("recent");
  const lostIds = useMemo(() => new Set(data.lostCustomers.map((c) => c.membershipId)), [data.lostCustomers]);

  const list = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const rows = data.memberships.filter((m) => {
      if (filter === "reward" && !m.rewardUnlocked) return false;
      if (filter === "vip" && !m.isVip) return false;
      if (filter === "lost" && !lostIds.has(m.id)) return false;
      if (filter === "new" && m.totalVisits > 0) return false;
      if (!needle) return true;
      return (
        m.customer.name.toLowerCase().includes(needle) ||
        m.customer.phone.replace(/\s/g, "").includes(needle.replace(/\s/g, "")) ||
        m.customer.vehicles.some((v) => v.plateNumber.toLowerCase().includes(needle))
      );
    });
    return [...rows].sort((a, b) => {
      if (sort === "name") return a.customer.name.localeCompare(b.customer.name);
      if (sort === "level") return b.currentLevel - a.currentLevel || b.totalVisits - a.totalVisits;
      return new Date(b.lastVisitAt ?? b.createdAt).getTime() - new Date(a.lastVisitAt ?? a.createdAt).getTime();
    });
  }, [data.memberships, q, filter, sort, lostIds]);

  return (
    <>
      <PageHeader title="Customers" subtitle="Everyone on your loyalty ladder, with their cars and where they are." />

      <div className="mt-7 flex flex-wrap items-center gap-2">
        <SearchInput value={q} onChange={setQ} placeholder="Search name, phone or plate" />
        <Select<Filter>
          size="sm"
          label="Show"
          value={filter}
          onChange={setFilter}
          options={[
            { value: "all", label: "Everyone" },
            { value: "reward", label: "Reward ready" },
            { value: "vip", label: "VIP" },
            { value: "lost", label: "Not seen lately", hint: `No visit in ${data.shop.lostCustomerDays}+ days` },
            { value: "new", label: "No visits yet" },
          ]}
        />
        <Select<Sort>
          size="sm"
          label="Sort"
          value={sort}
          onChange={setSort}
          options={[
            { value: "recent", label: "Recent first" },
            { value: "level", label: "Highest level" },
            { value: "name", label: "Name A–Z" },
          ]}
        />
      </div>

      <p className="dx-label mt-6">
        <span className="dx-num">
          {list.length} {list.length === 1 ? "customer" : "customers"}
        </span>
      </p>
      <Tile>
        {list.length === 0 ? (
          <Empty
            icon={Users}
            title={q || filter !== "all" ? "No matches" : "No customers yet"}
            body={
              q || filter !== "all"
                ? "Try another name, number or plate, or show everyone."
                : "Customers join the first time they tap your NFC board."
            }
          />
        ) : (
          <AnimatePresence initial={false}>
            {list.map((m, i) => (
              <motion.button
                key={m.id}
                layout="position"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2, ease: EASE }}
                type="button"
                onClick={() => actions.openCustomer(m.customerId)}
                className={cn("dx-row", i > 0 && "dx-rule")}
              >
                <Avatar name={m.customer.name} tone={m.rewardUnlocked ? "brand" : "neutral"} />
                <span className="dx-row-text">
                  <b className="flex items-center gap-2">
                    <span className="truncate">{m.customer.name}</span>
                    {m.isVip ? (
                      <Badge tone="brand" icon={Crown}>
                        VIP
                      </Badge>
                    ) : null}
                    {m.rewardUnlocked ? (
                      <Badge tone="ok" icon={Gift}>
                        Reward ready
                      </Badge>
                    ) : null}
                  </b>
                  <span className="dx-num truncate">
                    {m.customer.phone}
                    {m.customer.vehicles.length
                      ? ` · ${m.customer.vehicles.map((v) => v.plateNumber).join(", ")}`
                      : ""}
                  </span>
                </span>
                <span className="hidden w-[120px] md:block">
                  <LevelMeter level={m.currentLevel} unlocked={m.rewardUnlocked} compact />
                </span>
                <span
                  className={cn(
                    "hidden w-[110px] text-right text-[13px] sm:block",
                    lostIds.has(m.id) ? "text-warn" : "text-dim"
                  )}
                >
                  {m.lastVisitAt ? timeAgo(m.lastVisitAt) : "No visits"}
                </span>
                <ChevronRight className="h-[18px] w-[18px] flex-none text-faint" aria-hidden />
              </motion.button>
            ))}
          </AnimatePresence>
        )}
      </Tile>
    </>
  );
}
