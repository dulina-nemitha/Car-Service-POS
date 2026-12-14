"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  Award,
  Car,
  Check,
  Crown,
  MessageCircle,
  MoreHorizontal,
  Phone,
  Receipt,
  UserRound,
  XCircle,
  Zap,
} from "lucide-react";
import { cn, levelLabel, money, timeAgo } from "@/lib/format";
import { Menu, Select } from "@/components/dash/menu";
import {
  Avatar,
  Badge,
  Button,
  EASE,
  Empty,
  IconButton,
  LevelMeter,
  PageHeader,
  RowText,
  Section,
  StatStrip,
  Tile,
} from "@/components/dash/ui";
import type { DashboardData, PendingCheckIn, ShopActions } from "./types";

type Filter = "all" | "reward" | "boost";

export default function CounterView({ data, actions }: { data: DashboardData; actions: ShopActions }) {
  const { shop, stats } = data;
  const [filter, setFilter] = useState<Filter>("all");

  const services = useMemo(() => {
    if (filter === "reward") return data.recentApproved.filter((s) => s.redeemedLevel5Reward);
    if (filter === "boost") return data.recentApproved.filter((s) => s.levelsAwarded > 1);
    return data.recentApproved;
  }, [data.recentApproved, filter]);

  return (
    <>
      <PageHeader
        title="Counter"
        subtitle="Customers who tapped your NFC board and are waiting for you to confirm their visit."
      />

      <div className="mt-7">
        <StatStrip
          items={[
            { label: "Waiting now", value: stats.pendingCount, tone: stats.pendingCount ? "brand" : undefined },
            { label: "Members", value: stats.totalMembers.toLocaleString() },
            { label: "Reward ready", value: stats.rewardReadyCount },
            { label: "VIP members", value: stats.vipCount },
            { label: "Average rating", value: stats.avgRating ? `${stats.avgRating} ★` : "—" },
            { label: "Revenue", value: money(stats.totalRevenue, shop.currency), hint: "Last 30 visits" },
          ]}
        />
      </div>

      <Section
        label={<>Waiting at the counter</>}
        aside={
          stats.pendingCount ? (
            <span className="dx-num text-[12.5px] font-medium">{stats.pendingCount} waiting</span>
          ) : null
        }
      >
        {data.pendingCheckIns.length === 0 ? (
          <Tile>
            <Empty
              icon={Car}
              title="No one is waiting"
              body="When a customer taps your NFC board or scans the QR code, their car shows up here right away."
            />
          </Tile>
        ) : (
          <div className="grid gap-3 xl:grid-cols-2">
            <AnimatePresence initial={false} mode="popLayout">
              {data.pendingCheckIns.map((item) => (
                <motion.div
                  key={item.id}
                  layout
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.97, transition: { duration: 0.2 } }}
                  transition={{ duration: 0.32, ease: EASE }}
                >
                  <PendingCard item={item} data={data} actions={actions} />
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </Section>

      <Section
        label="Recent services"
        aside={
          <Select<Filter>
            size="sm"
            label="Filter services"
            value={filter}
            onChange={setFilter}
            options={[
              { value: "all", label: "All services" },
              { value: "reward", label: "Reward used" },
              { value: "boost", label: "Slow-day boost" },
            ]}
          />
        }
      >
        <Tile>
          {services.length === 0 ? (
            <Empty icon={Receipt} title="Nothing here yet" body="Approved visits will be listed here." />
          ) : (
            <>
              {/* Wide screens: a table */}
              <table className="hidden w-full text-left md:table">
                <thead>
                  <tr className="text-[12.5px] text-faint">
                    <th className="px-5 py-3 font-medium">Invoice</th>
                    <th className="px-3 py-3 font-medium">Customer</th>
                    <th className="px-3 py-3 font-medium">Service</th>
                    <th className="px-3 py-3 text-right font-medium">Paid</th>
                    <th className="px-5 py-3 text-right font-medium">Result</th>
                  </tr>
                </thead>
                <tbody>
                  {services.map((s) => (
                    <tr key={s.id} className="border-t border-line text-[14px] transition-colors hover:bg-fill">
                      <td className="px-5 py-3.5 align-top">
                        <span className="dx-num font-semibold text-brand-soft">{s.invoiceNumber}</span>
                        <span className="mt-0.5 block text-[12.5px] text-faint">{timeAgo(s.approvedAt)}</span>
                      </td>
                      <td className="px-3 py-3.5 align-top">
                        <span className="block font-medium">{s.customer.name}</span>
                        <span className="dx-num mt-0.5 block text-[12.5px] text-dim">
                          {s.vehicle.plateNumber}
                          {s.mileage ? ` · ${s.mileage.toLocaleString()} km` : ""}
                        </span>
                      </td>
                      <td className="max-w-[280px] px-3 py-3.5 align-top">
                        <span className="line-clamp-2 text-dim">{s.serviceSummary}</span>
                        {s.approvedBy ? (
                          <span className="mt-0.5 block text-[12.5px] text-faint">by {s.approvedBy.name}</span>
                        ) : null}
                      </td>
                      <td className="px-3 py-3.5 text-right align-top">
                        <span className="dx-num block font-medium">{money(s.amountPaid, shop.currency)}</span>
                        {s.discountApplied > 0 ? (
                          <span className="dx-num mt-0.5 block text-[12.5px] text-ok">
                            −{money(s.discountApplied, shop.currency)}
                          </span>
                        ) : null}
                      </td>
                      <td className="px-5 py-3.5 text-right align-top">
                        <ServiceResult redeemed={s.redeemedLevel5Reward} levels={s.levelsAwarded} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {/* Phones: rows */}
              <div className="md:hidden">
                {services.map((s, i) => (
                  <div key={s.id} className={cn("dx-row items-start", i > 0 && "dx-rule")}>
                    <RowText
                      title={s.customer.name}
                      sub={
                        <>
                          <span className="dx-num">{s.invoiceNumber}</span> · {s.vehicle.plateNumber} ·{" "}
                          {timeAgo(s.approvedAt)}
                        </>
                      }
                    />
                    <span className="flex flex-col items-end gap-1.5">
                      <span className="dx-num text-[14px] font-medium">{money(s.amountPaid, shop.currency)}</span>
                      <ServiceResult redeemed={s.redeemedLevel5Reward} levels={s.levelsAwarded} />
                    </span>
                  </div>
                ))}
              </div>
            </>
          )}
        </Tile>
      </Section>
    </>
  );
}

function ServiceResult({ redeemed, levels }: { redeemed: boolean; levels: number }) {
  if (redeemed) return <Badge tone="brand" icon={Crown}>Reward used</Badge>;
  return (
    <Badge tone="ok" icon={levels > 1 ? Zap : undefined}>
      +{levels} level{levels > 1 ? "s" : ""}
    </Badge>
  );
}

function PendingCard({
  item,
  data,
  actions,
}: {
  item: PendingCheckIn;
  data: DashboardData;
  actions: ShopActions;
}) {
  const { shop } = data;
  const m = item.membership;
  const digits = item.customer.phone.replace(/[^\d]/g, "");

  return (
    <Tile className={cn("flex h-full flex-col", m.rewardUnlocked && "border-brand/40")}>
      <div className="dx-row">
        <Avatar name={item.customer.name} tone={m.rewardUnlocked ? "brand" : "neutral"} />
        <RowText
          title={
            <span className="flex items-center gap-2">
              <span className="truncate">{item.customer.name}</span>
              {m.isVip ? (
                <Badge tone="brand" icon={Crown}>
                  VIP
                </Badge>
              ) : null}
            </span>
          }
          sub={`Checked in ${timeAgo(item.createdAt)} · ${m.totalVisits} visit${m.totalVisits === 1 ? "" : "s"}`}
        />
        <span className="hidden sm:block">
          <LevelMeter level={m.currentLevel} unlocked={m.rewardUnlocked} />
        </span>
        <Menu
          label={`Actions for ${item.customer.name}`}
          items={[
            { label: "View customer", icon: UserRound, onSelect: () => actions.openCustomer(item.customer.id) },
            { label: "Call", icon: Phone, href: `tel:${item.customer.phone}`, hint: item.customer.phone },
            { label: "WhatsApp", icon: MessageCircle, href: `https://wa.me/${digits}`, external: true },
            "separator",
            { label: "Reject check-in", icon: XCircle, danger: true, onSelect: () => actions.reject(item) },
          ]}
          trigger={(p) => (
            <IconButton {...p} label="More actions" icon={MoreHorizontal} className="-mr-2" />
          )}
        />
      </div>

      <div className="dx-row dx-rule items-start">
        <span className="mt-0.5 flex h-[38px] w-[38px] flex-none items-center justify-center rounded-full bg-fill text-dim">
          <Car className="h-[18px] w-[18px]" aria-hidden />
        </span>
        <span className="dx-row-text">
          <b className="flex flex-wrap items-center gap-2">
            <span className="dx-plate">{item.vehicle.plateNumber}</span>
            <span>
              {item.vehicle.make} {item.vehicle.model}
            </span>
          </b>
          <span className="dx-num">Last reading {item.vehicle.currentMileage.toLocaleString()} km</span>
          {item.requestedNote ? <span className="mt-1 text-ink/85">“{item.requestedNote}”</span> : null}
        </span>
      </div>

      {m.rewardUnlocked ? (
        <div className="dx-row dx-rule min-h-0 bg-brand/10 py-3 text-[13.5px] font-medium text-brand-soft">
          <Award className="h-[18px] w-[18px] flex-none" aria-hidden />
          <span>
            Reward ready: {shop.level5DiscountPct}% off
            {shop.level5MaxDiscount ? `, up to ${money(shop.level5MaxDiscount, shop.currency)}` : ""}
          </span>
        </div>
      ) : null}

      <div className="dx-row dx-rule mt-auto min-h-0 justify-between py-3">
        <span className="text-[13px] text-dim sm:hidden">{levelLabel(m.currentLevel)}</span>
        <span className="hidden text-[13px] text-dim sm:inline">
          {m.rewardUnlocked
            ? "Can redeem on this visit"
            : `${5 - m.currentLevel} visit${5 - m.currentLevel === 1 ? "" : "s"} to reward`}
        </span>
        <span className="flex gap-2">
          <Button size="sm" variant="ghost" onClick={() => actions.reject(item)}>
            Reject
          </Button>
          <Button size="sm" variant="solid" icon={Check} onClick={() => actions.approve(item)}>
            Approve visit
          </Button>
        </span>
      </div>
    </Tile>
  );
}
