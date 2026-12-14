"use client";

import { useMemo, useState } from "react";
import { Bell, CalendarClock, Check, ExternalLink, Flame, Inbox, Send, UserX } from "lucide-react";
import { cn, dueLabel, levelLabel, timeAgo } from "@/lib/format";
import { Select } from "@/components/dash/menu";
import { ConfirmDialog } from "@/components/dash/overlay";
import { Avatar, Badge, Button, Empty, PageHeader, RowText, Section, Tile } from "@/components/dash/ui";
import type { CampaignType, DashboardData, ShopActions } from "./types";

const TYPE_LABEL: Record<string, string> = {
  SERVICE_REMINDER: "Reminder",
  LOST_CUSTOMER: "Win-back",
  SLOW_DAY_PROMO: "Promo",
  LEVEL_UP: "Level up",
  REFERRAL_SKIP: "Referral",
};

type LogFilter = "all" | "SERVICE_REMINDER" | "LOST_CUSTOMER" | "SLOW_DAY_PROMO" | "LEVEL_UP";

interface Pending {
  type: CampaignType;
  ids?: string[];
  title: string;
  body: string;
  confirm: string;
}

export default function RemindersView({ data, actions }: { data: DashboardData; actions: ShopActions }) {
  const { shop } = data;
  const [sent, setSent] = useState<Set<string>>(new Set());
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirm, setConfirmState] = useState<Pending | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const setConfirm = (p: Pending | null) => {
    if (p) setConfirmState(p);
    setConfirmOpen(Boolean(p));
  };
  const [confirmBusy, setConfirmBusy] = useState(false);
  const [logFilter, setLogFilter] = useState<LogFilter>("all");

  const log = useMemo(
    () => (logFilter === "all" ? data.notifications : data.notifications.filter((n) => n.type === logFilter)),
    [data.notifications, logFilter]
  );

  async function sendOne(type: CampaignType, customerId: string, key: string) {
    setBusyId(key);
    const ok = await actions.sendCampaign(type, [customerId]);
    setBusyId(null);
    if (ok) setSent((s) => new Set(s).add(key));
  }

  async function runConfirm() {
    if (!confirm) return;
    setConfirmBusy(true);
    await actions.sendCampaign(confirm.type, confirm.ids);
    setConfirmBusy(false);
    setConfirm(null);
  }

  const sendButton = (type: CampaignType, customerId: string, key: string) =>
    sent.has(key) ? (
      <Badge tone="ok" icon={Check}>
        Saved
      </Badge>
    ) : (
      <Button size="sm" variant="quiet" icon={Send} loading={busyId === key} onClick={() => sendOne(type, customerId, key)}>
        Send
      </Button>
    );

  return (
    <>
      <PageHeader
        title="Reminders"
        subtitle="Who is due for a service, who hasn't been back, and your promos. Each message is saved with a WhatsApp link so you can send it."
      />

      <Section
        label={
          <>
            <CalendarClock className="h-4 w-4" aria-hidden /> Service due in the next 30 days
          </>
        }
        aside={
          data.upcomingReminders.length > 1 ? (
            <Button
              size="sm"
              variant="quiet"
              onClick={() =>
                setConfirm({
                  type: "SERVICE_REMINDER",
                  ids: data.upcomingReminders.map((u) => u.customerId),
                  title: `Remind ${data.upcomingReminders.length} customers?`,
                  body: "A service reminder is saved for each of them, with a WhatsApp link ready to send.",
                  confirm: "Remind all",
                })
              }
            >
              Remind all
            </Button>
          ) : null
        }
      >
        <Tile>
          {data.upcomingReminders.length === 0 ? (
            <Empty icon={CalendarClock} title="Nobody is due soon" body="Cars due in the next 30 days show up here." />
          ) : (
            data.upcomingReminders.map((u, i) => {
              const due = dueLabel(u.nextServiceDueAt);
              return (
                <div key={u.membershipId} className={cn("dx-row", i > 0 && "dx-rule")}>
                  <Avatar name={u.name} />
                  <button type="button" onClick={() => actions.openCustomer(u.customerId)} className="min-w-0 flex-1 text-left">
                    <RowText title={u.name} sub={u.vehicleLabel} />
                  </button>
                  <Badge tone={due.overdue ? "bad" : due.soon ? "warn" : "neutral"} className="max-sm:hidden">
                    {due.text}
                  </Badge>
                  {sendButton("SERVICE_REMINDER", u.customerId, `due-${u.membershipId}`)}
                </div>
              );
            })
          )}
        </Tile>
      </Section>

      <Section
        label={
          <>
            <UserX className="h-4 w-4" aria-hidden /> Not seen in {shop.lostCustomerDays}+ days
          </>
        }
        aside={
          data.lostCustomers.length > 1 ? (
            <Button
              size="sm"
              variant="quiet"
              onClick={() =>
                setConfirm({
                  type: "LOST_CUSTOMER",
                  title: `Send a win-back offer to ${data.lostCustomers.length} customers?`,
                  body: "Each one gets a come-back message with their current level.",
                  confirm: "Send to all",
                })
              }
            >
              Win back all
            </Button>
          ) : null
        }
      >
        <Tile>
          {data.lostCustomers.length === 0 ? (
            <Empty icon={UserX} title="Everyone has been back recently" />
          ) : (
            data.lostCustomers.map((c, i) => (
              <div key={c.membershipId} className={cn("dx-row", i > 0 && "dx-rule")}>
                <Avatar name={c.name} />
                <button type="button" onClick={() => actions.openCustomer(c.customerId)} className="min-w-0 flex-1 text-left">
                  <RowText title={c.name} sub={`Last visit ${c.daysSinceVisit} days ago · ${levelLabel(c.currentLevel)}`} />
                </button>
                {sendButton("LOST_CUSTOMER", c.customerId, `lost-${c.membershipId}`)}
              </div>
            ))
          )}
        </Tile>
      </Section>

      <Section
        label={
          <>
            <Flame className="h-4 w-4" aria-hidden /> Slow-day promo
          </>
        }
      >
        <Tile>
          <div className="dx-row">
            <span className="dx-row-text">
              <b className="flex items-center gap-2">
                {shop.slowDayLabel}
                <Badge tone={shop.slowDayActive ? "ok" : "neutral"}>{shop.slowDayActive ? "On" : "Off"}</Badge>
              </b>
              <span>
                {[
                  shop.slowDayDoubleProgress ? "Visits count as 2 levels" : null,
                  shop.slowDayDiscountPct ? `${shop.slowDayDiscountPct}% off` : null,
                ]
                  .filter(Boolean)
                  .join(" · ") || "No perks set"}
              </span>
            </span>
            <Button
              size="sm"
              variant="solid"
              icon={Send}
              disabled={data.stats.totalMembers === 0}
              onClick={() =>
                setConfirm({
                  type: "SLOW_DAY_PROMO",
                  title: `Send the promo to all ${data.stats.totalMembers} members?`,
                  body: `“${shop.slowDayLabel}” is saved for every member, with a WhatsApp link for each.`,
                  confirm: "Send to everyone",
                })
              }
            >
              Send to members
            </Button>
          </div>
        </Tile>
      </Section>

      <Section
        label={
          <>
            <Bell className="h-4 w-4" aria-hidden /> Message log
          </>
        }
        aside={
          <Select<LogFilter>
            size="sm"
            label="Message type"
            value={logFilter}
            onChange={setLogFilter}
            options={[
              { value: "all", label: "All messages" },
              { value: "SERVICE_REMINDER", label: "Reminders" },
              { value: "LOST_CUSTOMER", label: "Win-backs" },
              { value: "SLOW_DAY_PROMO", label: "Promos" },
              { value: "LEVEL_UP", label: "Level ups" },
            ]}
          />
        }
      >
        <Tile>
          {log.length === 0 ? (
            <Empty icon={Inbox} title="No messages yet" />
          ) : (
            log.map((n, i) => (
              <div key={n.id} className={cn("dx-row items-start", i > 0 && "dx-rule")}>
                <span className="dx-row-text">
                  <b className="flex flex-wrap items-center gap-2 !text-[14px]">
                    {n.customer.name}
                    <Badge>{TYPE_LABEL[n.type] ?? n.type}</Badge>
                    <span className="text-[12.5px] font-normal text-faint">{timeAgo(n.createdAt)}</span>
                  </b>
                  <span className="line-clamp-2">{n.message}</span>
                </span>
                {n.whatsappUrl ? (
                  <a
                    href={n.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="dx-btn is-ghost is-sm"
                    aria-label={`Open WhatsApp message to ${n.customer.name}`}
                  >
                    WhatsApp
                    <ExternalLink aria-hidden />
                  </a>
                ) : null}
              </div>
            ))
          )}
        </Tile>
      </Section>

      <ConfirmDialog
        open={confirmOpen}
        onClose={() => setConfirm(null)}
        onConfirm={runConfirm}
        busy={confirmBusy}
        title={confirm?.title ?? ""}
        body={confirm?.body}
        confirmLabel={confirm?.confirm ?? "Send"}
      />
    </>
  );
}
