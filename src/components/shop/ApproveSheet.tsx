"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowRight, Check, Crown, Zap } from "lucide-react";
import { levelLabel, money } from "@/lib/format";
import { Select } from "@/components/dash/menu";
import { Sheet } from "@/components/dash/overlay";
import { Avatar, Button, Field, LevelMeter, Switch } from "@/components/dash/ui";
import type { PendingCheckIn, ShopInfo } from "./types";

export interface ApprovePayload {
  invoiceNumber: string;
  mileage: number;
  serviceSummary: string;
  oilUsed: string;
  partsReplaced: string;
  amountPaid: number;
  discountApplied: number;
  redeemLevel5: boolean;
  applySlowDayDouble: boolean;
  nextServiceMonths: number;
}

type Months = "3" | "4" | "6" | "12";

export default function ApproveSheet({
  item: openItem,
  shop,
  onClose,
  onSubmit,
}: {
  item: PendingCheckIn | null;
  shop: ShopInfo;
  onClose: () => void;
  onSubmit: (payload: ApprovePayload) => Promise<boolean>;
}) {
  const [invoice, setInvoice] = useState("");
  const [mileage, setMileage] = useState("");
  const [summary, setSummary] = useState("");
  const [oil, setOil] = useState("");
  const [parts, setParts] = useState("");
  const [amount, setAmount] = useState("");
  const [discount, setDiscount] = useState("");
  const [discountTouched, setDiscountTouched] = useState(false);
  const [redeem, setRedeem] = useState(false);
  const [boost, setBoost] = useState(false);
  const [months, setMonths] = useState<Months>("4");
  const [busy, setBusy] = useState(false);
  // Keep the last check-in on screen while the sheet slides away.
  const [item, setItem] = useState<PendingCheckIn | null>(openItem);

  // Fresh form for each check-in.
  useEffect(() => {
    if (!openItem) return;
    const item = openItem;
    setItem(item);
    setInvoice("");
    setMileage(item.vehicle.currentMileage ? String(item.vehicle.currentMileage) : "");
    setSummary(item.requestedNote && item.requestedNote !== "Standard service check-in" ? item.requestedNote : "");
    setOil(item.vehicle.oilType || "");
    setParts("");
    setAmount("");
    setDiscount("");
    setDiscountTouched(false);
    setRedeem(item.membership.rewardUnlocked);
    setBoost(shop.slowDayActive && shop.slowDayDoubleProgress);
    setMonths("4");
  }, [openItem, shop.slowDayActive, shop.slowDayDoubleProgress]);

  const rewardDiscount = useMemo(() => {
    const amt = Number(amount) || 0;
    const raw = (amt * shop.level5DiscountPct) / 100;
    return Math.round(shop.level5MaxDiscount ? Math.min(raw, shop.level5MaxDiscount) : raw);
  }, [amount, shop.level5DiscountPct, shop.level5MaxDiscount]);

  // The discount follows the amount until the cashier types their own.
  const discountValue = discountTouched ? discount : redeem ? String(rewardDiscount || "") : "";

  if (!item) return null;

  const m = item.membership;
  const canBoost = shop.slowDayActive && shop.slowDayDoubleProgress && !redeem;
  const gained = redeem ? 0 : canBoost && boost ? 2 : 1;
  const nextLevel = redeem ? 0 : Math.min(5, m.currentLevel + gained);
  const firstName = item.customer.name.split(" ")[0];
  const mileageNum = Number(mileage);
  const mileageLow = mileage !== "" && mileageNum < item.vehicle.currentMileage;

  const outcome = redeem
    ? `Reward used. ${firstName} starts VIP cycle ${m.cycleCount + 1} from Level 00.`
    : nextLevel >= 5
      ? `${firstName} reaches Level 05 and unlocks ${shop.level5DiscountPct}% off for the next visit.`
      : `${firstName} moves to ${levelLabel(nextLevel)}. ${5 - nextLevel} more visit${5 - nextLevel === 1 ? "" : "s"} to the reward.`;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!item) return;
    setBusy(true);
    const ok = await onSubmit({
      invoiceNumber: invoice.trim(),
      mileage: mileageNum || item.vehicle.currentMileage,
      serviceSummary: summary.trim(),
      oilUsed: oil.trim(),
      partsReplaced: parts.trim(),
      amountPaid: Number(amount) || 0,
      discountApplied: Number(discountValue) || 0,
      redeemLevel5: redeem,
      applySlowDayDouble: canBoost && boost,
      nextServiceMonths: Number(months),
    });
    setBusy(false);
    if (ok) onClose();
  }

  return (
    <Sheet
      open={Boolean(openItem)}
      onClose={onClose}
      onSubmit={submit}
      width={500}
      title="Approve visit"
      subtitle="Log the service in the customer's service book and move them up the ladder."
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="solid" icon={Check} loading={busy}>
            Approve visit
          </Button>
        </>
      }
    >
      {/* Who and what happens */}
      <div className="dx-tile">
        <div className="dx-row">
          <Avatar name={item.customer.name} tone="brand" />
          <span className="dx-row-text">
            <b>{item.customer.name}</b>
            <span>
              <span className="dx-num">{item.vehicle.plateNumber}</span> · {item.vehicle.make} {item.vehicle.model}
            </span>
          </span>
        </div>
        <div className="dx-row dx-rule min-h-0 flex-col items-start gap-3 py-4">
          <div className="flex w-full items-center gap-3 text-[13.5px] font-semibold">
            <span className="text-dim">{levelLabel(m.currentLevel)}</span>
            <ArrowRight className="h-4 w-4 text-faint" aria-hidden />
            <span className={redeem || nextLevel >= 5 ? "text-brand-soft" : ""}>
              {redeem ? `VIP cycle ${m.cycleCount + 1}` : levelLabel(nextLevel)}
            </span>
            <span className="ml-auto">
              <LevelMeter level={nextLevel} unlocked={nextLevel >= 5} />
            </span>
          </div>
          <p className="text-[13.5px] leading-snug text-dim">{outcome}</p>
        </div>
      </div>

      <p className="dx-label mt-7">Visit</p>
      <div className="grid grid-cols-2 gap-4">
        <Field label="Invoice number">
          {(id) => (
            <input
              id={id}
              data-autofocus
              required
              value={invoice}
              onChange={(e) => setInvoice(e.target.value)}
              placeholder="INV-0142"
              autoComplete="off"
              className="dx-input dx-num"
            />
          )}
        </Field>
        <Field
          label="Mileage (km)"
          hint={
            mileageLow ? (
              <span className="text-warn">Lower than the last reading</span>
            ) : (
              `Last ${item.vehicle.currentMileage.toLocaleString()} km`
            )
          }
        >
          {(id) => (
            <input
              id={id}
              type="number"
              inputMode="numeric"
              min={0}
              value={mileage}
              onChange={(e) => setMileage(e.target.value)}
              className="dx-input"
            />
          )}
        </Field>
        <Field label="Service done" className="col-span-2">
          {(id) => (
            <textarea
              id={id}
              required
              rows={2}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Oil change, filter, brake check"
              className="dx-input"
            />
          )}
        </Field>
        <Field label="Oil used">
          {(id) => (
            <input
              id={id}
              value={oil}
              onChange={(e) => setOil(e.target.value)}
              placeholder="0W-20 synthetic"
              className="dx-input"
            />
          )}
        </Field>
        <Field label="Parts replaced">
          {(id) => (
            <input
              id={id}
              value={parts}
              onChange={(e) => setParts(e.target.value)}
              placeholder="Oil filter"
              className="dx-input"
            />
          )}
        </Field>
      </div>

      <p className="dx-label mt-7">Payment</p>
      <div className="grid grid-cols-2 gap-4">
        <Field label={`Amount paid (${shop.currency})`}>
          {(id) => (
            <input
              id={id}
              type="number"
              inputMode="decimal"
              min={0}
              required
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0"
              className="dx-input"
            />
          )}
        </Field>
        <Field
          label={`Discount (${shop.currency})`}
          hint={
            redeem
              ? shop.level5MaxDiscount
                ? `${shop.level5DiscountPct}% off, capped at ${money(shop.level5MaxDiscount, shop.currency)}`
                : `${shop.level5DiscountPct}% off`
              : undefined
          }
        >
          {(id) => (
            <input
              id={id}
              type="number"
              inputMode="decimal"
              min={0}
              value={discountValue}
              onChange={(e) => {
                setDiscountTouched(true);
                setDiscount(e.target.value);
              }}
              placeholder="0"
              className="dx-input"
            />
          )}
        </Field>
      </div>

      <p className="dx-label mt-7">Loyalty</p>
      <div className="dx-tile">
        {m.rewardUnlocked ? (
          <label className="dx-row cursor-pointer">
            <span className="flex h-[38px] w-[38px] flex-none items-center justify-center rounded-full bg-brand/15 text-brand-soft">
              <Crown className="h-[18px] w-[18px]" aria-hidden />
            </span>
            <span className="dx-row-text">
              <b>Use the Level 05 reward</b>
              <span>Applies the discount and starts a new VIP cycle.</span>
            </span>
            <Switch
              label="Use the Level 05 reward"
              checked={redeem}
              onChange={(v) => {
                setRedeem(v);
                setDiscountTouched(false);
              }}
            />
          </label>
        ) : null}
        {canBoost ? (
          <label className="dx-row cursor-pointer">
            <span className="flex h-[38px] w-[38px] flex-none items-center justify-center rounded-full bg-fill text-dim">
              <Zap className="h-[18px] w-[18px]" aria-hidden />
            </span>
            <span className="dx-row-text">
              <b>Slow-day boost</b>
              <span>{shop.slowDayLabel}: this visit counts as 2 levels.</span>
            </span>
            <Switch label="Slow-day boost" checked={boost} onChange={setBoost} />
          </label>
        ) : null}
        <div className="dx-row">
          <span className="dx-row-text">
            <b>Next service</b>
            <span>Used for the reminder list.</span>
          </span>
          <span className="w-[150px]">
            <Select<Months>
              label="Next service"
              value={months}
              onChange={setMonths}
              options={[
                { value: "3", label: "In 3 months" },
                { value: "4", label: "In 4 months" },
                { value: "6", label: "In 6 months" },
                { value: "12", label: "In 12 months" },
              ]}
            />
          </span>
        </div>
      </div>
    </Sheet>
  );
}
