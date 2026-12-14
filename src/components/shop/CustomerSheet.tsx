"use client";

import { useEffect, useState } from "react";
import { Bell, Car, Check, Copy, MessageCircle, Phone } from "lucide-react";
import { cn, dueLabel, levelLabel, shortDate, timeAgo } from "@/lib/format";
import { Sheet } from "@/components/dash/overlay";
import { Avatar, Badge, Button, IconButton } from "@/components/dash/ui";
import type { Membership, ShopActions, ShopInfo } from "./types";

export default function CustomerSheet({
  membership: openMembership,
  shop,
  actions,
  onClose,
}: {
  membership: Membership | null;
  shop: ShopInfo;
  actions: ShopActions;
  onClose: () => void;
}) {
  // Keep the content while the sheet slides away.
  const [m, setM] = useState<Membership | null>(openMembership);
  const [sending, setSending] = useState(false);
  useEffect(() => {
    if (openMembership) setM(openMembership);
  }, [openMembership]);

  if (!m) return null;

  const digits = m.customer.phone.replace(/[^\d]/g, "");
  const last = m.customer.checkIns[0];
  const due = last?.nextServiceDueAt ? dueLabel(last.nextServiceDueAt) : null;
  const rewarded = m.referralsSent.filter((r) => r.status === "REWARDED").length;

  return (
    <Sheet
      open={Boolean(openMembership)}
      onClose={onClose}
      width={460}
      title={
        <span className="flex items-center gap-3">
          <Avatar name={m.customer.name} tone="brand" size={44} />
          <span className="min-w-0">
            <span className="block truncate">{m.customer.name}</span>
            <span className="dx-num block text-[13.5px] font-normal tracking-normal text-dim">{m.customer.phone}</span>
          </span>
        </span>
      }
      footer={
        <>
          <a href={`tel:${m.customer.phone}`} className="dx-btn is-ghost">
            <Phone aria-hidden />
            Call
          </a>
          <a href={`https://wa.me/${digits}`} target="_blank" rel="noopener noreferrer" className="dx-btn is-ghost">
            <MessageCircle aria-hidden />
            WhatsApp
          </a>
          <Button
            variant="solid"
            icon={Bell}
            loading={sending}
            onClick={async () => {
              setSending(true);
              await actions.sendCampaign("SERVICE_REMINDER", [m.customerId]);
              setSending(false);
            }}
          >
            Remind
          </Button>
        </>
      }
    >
      <div className="dx-tile grid grid-cols-3 gap-px bg-line">
        {[
          { label: "Level", value: `${m.currentLevel}/5` },
          { label: "Visits", value: m.totalVisits },
          { label: m.isVip ? "VIP cycle" : "Cycle", value: m.cycleCount },
        ].map((s) => (
          <div key={s.label} className="bg-tile px-4 py-3.5">
            <p className="text-[12.5px] text-dim">{s.label}</p>
            <p className="dx-num mt-1 text-[20px] font-semibold">{s.value}</p>
          </div>
        ))}
      </div>

      <p className="dx-label mt-7">Ladder</p>
      <div className="dx-tile">
        {shop.levels.map((l) => {
          const reached = m.currentLevel >= l.level;
          const isNext = m.currentLevel + 1 === l.level;
          return (
            <div key={l.level} className={cn("dx-row min-h-[54px]", l.level > 1 && "dx-rule")}>
              <span
                className={cn(
                  "dx-num flex h-8 w-8 flex-none items-center justify-center rounded-full text-[12.5px] font-semibold",
                  reached ? (l.isFinal ? "bg-brand text-white" : "bg-brand-soft/20 text-brand-soft") : "bg-fill text-faint"
                )}
              >
                {reached ? <Check className="h-4 w-4" aria-hidden /> : String(l.level).padStart(2, "0")}
              </span>
              <span className="dx-row-text">
                <b className={cn("!text-[14px]", !reached && !isNext && "text-dim")}>{levelLabel(l.level)}</b>
                <span>{l.perk}</span>
              </span>
              {isNext ? <Badge tone="brand">Next</Badge> : null}
            </div>
          );
        })}
      </div>

      <p className="dx-label mt-7">Cars</p>
      <div className="dx-tile">
        {m.customer.vehicles.length === 0 ? (
          <p className="px-4 py-4 text-[13.5px] text-dim">No cars added yet.</p>
        ) : (
          m.customer.vehicles.map((v, i) => (
            <div key={v.id} className={cn("dx-row", i > 0 && "dx-rule")}>
              <span className="flex h-[38px] w-[38px] flex-none items-center justify-center rounded-full bg-fill text-dim">
                <Car className="h-[18px] w-[18px]" aria-hidden />
              </span>
              <span className="dx-row-text">
                <b>
                  {v.make} {v.model}
                  {v.year ? <span className="font-normal text-dim"> · {v.year}</span> : null}
                </b>
                <span className="dx-num">
                  {v.currentMileage.toLocaleString()} km{v.oilType ? ` · ${v.oilType}` : ""}
                </span>
              </span>
              <span className="dx-plate">{v.plateNumber}</span>
            </div>
          ))
        )}
      </div>

      {last ? (
        <>
          <p className="dx-label mt-7">Last service</p>
          <div className="dx-tile">
            <div className="dx-row items-start">
              <span className="dx-row-text">
                <b className="!text-[14.5px] !font-medium">{last.serviceSummary}</b>
                <span>
                  {last.approvedAt ? `${shortDate(last.approvedAt)} · ${timeAgo(last.approvedAt)}` : ""} ·{" "}
                  {last.vehicle.plateNumber}
                </span>
              </span>
            </div>
            {due ? (
              <div className="dx-row dx-rule min-h-0 py-3">
                <span className="flex-1 text-[13.5px] text-dim">Next service</span>
                <Badge tone={due.overdue ? "bad" : due.soon ? "warn" : "neutral"}>{due.text}</Badge>
              </div>
            ) : null}
          </div>
        </>
      ) : null}

      <p className="dx-label mt-7">Referrals</p>
      <div className="dx-tile">
        <div className="dx-row">
          <span className="dx-row-text">
            <b className="dx-num tracking-[0.02em]">{m.referralCode}</b>
            <span>
              {rewarded} friend{rewarded === 1 ? "" : "s"} joined · {m.referralSkipsUsed} of {shop.maxReferralSkips} skips
              used this cycle
            </span>
          </span>
          <IconButton label="Copy referral code" icon={Copy} onClick={() => actions.copy(m.referralCode, "Referral code")} />
        </div>
      </div>
    </Sheet>
  );
}
