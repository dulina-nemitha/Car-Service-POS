"use client";

import { useId, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { cn } from "@/lib/format";
import { Select } from "@/components/dash/menu";
import { Button, EASE, PageHeader, Section, Switch, Tile } from "@/components/dash/ui";

export interface SettingsForm {
  name: string;
  phone: string;
  address: string;
  currency: string;
  googleReviewUrl: string;
  level1Perk: string;
  level2Perk: string;
  level3Perk: string;
  level4Perk: string;
  level5DiscountPct: string;
  level5MaxDiscount: string;
  level5Scope: string;
  maxReferralSkips: string;
  lostCustomerDays: string;
  slowDayActive: boolean;
  slowDayLabel: string;
  slowDayDoubleProgress: boolean;
  slowDayDiscountPct: string;
}

function Row({
  label,
  hint,
  children,
  first,
}: {
  label: ReactNode;
  hint?: ReactNode;
  children: (id: string) => ReactNode;
  first?: boolean;
}) {
  const id = useId();
  return (
    <div
      className={cn(
        "grid gap-2 px-4 py-3.5 sm:grid-cols-[minmax(0,220px)_minmax(0,1fr)] sm:items-center sm:gap-6",
        !first && "border-t border-line"
      )}
    >
      <label htmlFor={id} className="min-w-0">
        <span className="block text-[14.5px] font-medium">{label}</span>
        {hint ? <span className="mt-0.5 block text-[12.5px] leading-snug text-faint">{hint}</span> : null}
      </label>
      <div className="min-w-0">{children(id)}</div>
    </div>
  );
}

const CURRENCIES = ["LKR", "USD", "INR", "AED", "GBP", "EUR", "AUD"].map((c) => ({ value: c, label: c }));
const LOST_DAYS = ["60", "90", "120", "180", "270", "365"].map((d) => ({ value: d, label: `${d} days` }));
const SKIPS = ["0", "1", "2", "3", "4"].map((d) => ({
  value: d,
  label: d === "0" ? "No skips" : `${d} per cycle`,
}));

export default function SettingsView({
  form,
  setForm,
  dirty,
  saving,
  onSave,
  onDiscard,
}: {
  form: SettingsForm;
  setForm: (f: SettingsForm) => void;
  dirty: boolean;
  saving: boolean;
  onSave: () => void;
  onDiscard: () => void;
}) {
  const set = <K extends keyof SettingsForm>(key: K, value: SettingsForm[K]) => setForm({ ...form, [key]: value });
  const text = (key: keyof SettingsForm, placeholder?: string, extra: Record<string, unknown> = {}) =>
    function TextInput(id: string) {
      return (
        <input
          id={id}
          value={String(form[key] ?? "")}
          onChange={(e) => set(key, e.target.value as never)}
          placeholder={placeholder}
          className="dx-input"
          {...extra}
        />
      );
    };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSave();
      }}
    >
      <PageHeader title="Settings" subtitle="Your shop details, the reward ladder, and the rules behind it." />

      <Section label="Shop">
        <Tile>
          <Row label="Shop name" first>
            {text("name", "Shop name", { required: true })}
          </Row>
          <Row label="Phone">{text("phone", "+94 77 123 4567", { type: "tel" })}</Row>
          <Row label="Address">{text("address", "Street, city")}</Row>
          <Row label="Currency" hint="Used for prices and discounts.">
            {(id) => (
              <Select
                id={id}
                label="Currency"
                value={form.currency}
                onChange={(v) => set("currency", v)}
                options={
                  CURRENCIES.some((c) => c.value === form.currency)
                    ? CURRENCIES
                    : [{ value: form.currency, label: form.currency }, ...CURRENCIES]
                }
              />
            )}
          </Row>
          <Row label="Google review link" hint="Where 4–5 star ratings are sent.">
            {text("googleReviewUrl", "https://g.page/r/…/review", { type: "url" })}
          </Row>
        </Tile>
      </Section>

      <Section label="Reward ladder">
        <Tile>
          {([1, 2, 3, 4] as const).map((n) => (
            <Row
              key={n}
              first={n === 1}
              label={
                <span className="flex items-center gap-3">
                  <span className="dx-num flex h-7 w-7 items-center justify-center rounded-full bg-fill text-[12px] font-semibold text-dim">
                    0{n}
                  </span>
                  Level 0{n} perk
                </span>
              }
            >
              {text(`level${n}Perk` as keyof SettingsForm, "What they get")}
            </Row>
          ))}
          <Row
            label={
              <span className="flex items-center gap-3">
                <span className="dx-num flex h-7 w-7 items-center justify-center rounded-full bg-brand text-[12px] font-semibold text-white">
                  05
                </span>
                Level 05 reward
              </span>
            }
            hint="The big one, after five visits."
          >
            {(id) => (
              <div className="grid grid-cols-2 gap-2">
                <div className="relative">
                  <input
                    id={id}
                    type="number"
                    min={0}
                    max={100}
                    value={form.level5DiscountPct}
                    onChange={(e) => set("level5DiscountPct", e.target.value)}
                    className="dx-input pr-16"
                    aria-label="Discount percent"
                  />
                  <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-[13px] text-faint">
                    % off
                  </span>
                </div>
                <div className="relative">
                  <input
                    type="number"
                    min={0}
                    value={form.level5MaxDiscount}
                    onChange={(e) => set("level5MaxDiscount", e.target.value)}
                    placeholder="No cap"
                    className="dx-input pr-20"
                    aria-label={`Maximum discount in ${form.currency}`}
                  />
                  <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-[13px] text-faint">
                    {form.currency} max
                  </span>
                </div>
              </div>
            )}
          </Row>
          <Row label="Reward covers" hint="What the discount applies to.">
            {text("level5Scope", "Standard service & labour")}
          </Row>
        </Tile>
      </Section>

      <Section label="Rules">
        <Tile>
          <Row label="Referral skips" hint="Levels a customer can skip by bringing friends, per cycle." first>
            {(id) => (
              <Select
                id={id}
                label="Referral skips"
                value={form.maxReferralSkips}
                onChange={(v) => set("maxReferralSkips", v)}
                options={
                  SKIPS.some((s) => s.value === form.maxReferralSkips)
                    ? SKIPS
                    : [{ value: form.maxReferralSkips, label: `${form.maxReferralSkips} per cycle` }, ...SKIPS]
                }
              />
            )}
          </Row>
          <Row label="Not seen lately after" hint="When a customer moves to the win-back list.">
            {(id) => (
              <Select
                id={id}
                label="Not seen lately after"
                value={form.lostCustomerDays}
                onChange={(v) => set("lostCustomerDays", v)}
                options={
                  LOST_DAYS.some((d) => d.value === form.lostCustomerDays)
                    ? LOST_DAYS
                    : [{ value: form.lostCustomerDays, label: `${form.lostCustomerDays} days` }, ...LOST_DAYS]
                }
              />
            )}
          </Row>
        </Tile>
      </Section>

      <Section label="Slow-day promo">
        <Tile>
          <div className="flex items-center gap-4 px-4 py-3.5">
            <span className="flex-1">
              <span className="block text-[14.5px] font-medium">Promo is running</span>
              <span className="mt-0.5 block text-[12.5px] text-faint">Turn on for quiet days to bring cars in.</span>
            </span>
            <Switch label="Promo is running" checked={form.slowDayActive} onChange={(v) => set("slowDayActive", v)} />
          </div>
          <Row label="Promo name">{text("slowDayLabel", "Tuesday morning boost")}</Row>
          <div className="flex items-center gap-4 border-t border-line px-4 py-3.5">
            <span className="flex-1">
              <span className="block text-[14.5px] font-medium">Double levels</span>
              <span className="mt-0.5 block text-[12.5px] text-faint">A visit during the promo counts as 2 levels.</span>
            </span>
            <Switch
              label="Double levels"
              checked={form.slowDayDoubleProgress}
              onChange={(v) => set("slowDayDoubleProgress", v)}
            />
          </div>
          <Row label="Promo discount" hint="Shown to customers in the promo message.">
            {(id) => (
              <div className="relative">
                <input
                  id={id}
                  type="number"
                  min={0}
                  max={100}
                  value={form.slowDayDiscountPct}
                  onChange={(e) => set("slowDayDiscountPct", e.target.value)}
                  className="dx-input pr-16"
                />
                <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-[13px] text-faint">
                  % off
                </span>
              </div>
            )}
          </Row>
        </Tile>
      </Section>

      {/* Appears only when something changed */}
      <AnimatePresence>
        {dirty ? (
          <motion.div
            initial={{ y: 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 80, opacity: 0 }}
            transition={{ duration: 0.3, ease: EASE }}
            className="no-print fixed inset-x-0 bottom-5 z-40 flex justify-center px-4 lg:left-[272px]"
          >
            <div className="flex w-full max-w-[560px] items-center gap-3 rounded-full border border-line-hi bg-pop py-2 pl-5 pr-2 shadow-[0_18px_40px_-14px_rgb(0_0_0/0.7)]">
              <span className="flex-1 text-[14px] font-medium">Unsaved changes</span>
              <Button size="sm" variant="ghost" onClick={onDiscard} disabled={saving}>
                Discard
              </Button>
              <Button size="sm" variant="solid" type="submit" loading={saving}>
                Save changes
              </Button>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </form>
  );
}
