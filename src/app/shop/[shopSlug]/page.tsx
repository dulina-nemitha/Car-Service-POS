"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  Bell,
  ClipboardList,
  Copy,
  ExternalLink,
  Flame,
  LogOut,
  MessageSquare,
  Nfc,
  RefreshCw,
  Settings,
  Shield,
  Users,
} from "lucide-react";
import LunexLogo from "@/components/LunexLogo";
import { ConfirmDialog } from "@/components/dash/overlay";
import Shell, { LiveStatus, type NavItem } from "@/components/dash/shell";
import { ToastProvider, useToast } from "@/components/dash/toast";
import { Badge, IconButton } from "@/components/dash/ui";
import ApproveSheet, { type ApprovePayload } from "@/components/shop/ApproveSheet";
import BoardView from "@/components/shop/BoardView";
import CounterView from "@/components/shop/CounterView";
import CustomerSheet from "@/components/shop/CustomerSheet";
import CustomersView from "@/components/shop/CustomersView";
import RemindersView from "@/components/shop/RemindersView";
import ReviewsView from "@/components/shop/ReviewsView";
import SettingsView, { type SettingsForm } from "@/components/shop/SettingsView";
import type { CampaignType, DashboardData, PendingCheckIn, ShopActions, ShopInfo } from "@/components/shop/types";
import { timeAgo } from "@/lib/format";

type Tab = "counter" | "customers" | "reminders" | "reviews" | "board" | "settings";
const TABS: Tab[] = ["counter", "customers", "reminders", "reviews", "board", "settings"];
const POLL_MS = 20000;

const ROLE_LABEL = { SUPER_ADMIN: "Lunex admin", SHOP_OWNER: "Owner", CASHIER: "Cashier" } as const;

function formFromShop(shop: ShopInfo): SettingsForm {
  return {
    name: shop.name,
    phone: shop.phone || "",
    address: shop.address || "",
    currency: shop.currency,
    googleReviewUrl: shop.googleReviewUrl || "",
    level1Perk: shop.level1Perk,
    level2Perk: shop.level2Perk,
    level3Perk: shop.level3Perk,
    level4Perk: shop.level4Perk,
    level5DiscountPct: String(shop.level5DiscountPct),
    level5MaxDiscount: shop.level5MaxDiscount == null ? "" : String(shop.level5MaxDiscount),
    level5Scope: shop.level5Scope,
    maxReferralSkips: String(shop.maxReferralSkips),
    lostCustomerDays: String(shop.lostCustomerDays),
    slowDayActive: shop.slowDayActive,
    slowDayLabel: shop.slowDayLabel,
    slowDayDoubleProgress: shop.slowDayDoubleProgress,
    slowDayDiscountPct: String(shop.slowDayDiscountPct),
  };
}

export default function ShopDashboardPage() {
  return (
    <ToastProvider>
      <ShopDashboard />
    </ToastProvider>
  );
}

function ShopDashboard() {
  const params = useParams<{ shopSlug: string }>();
  const slug = params.shopSlug || "";
  const router = useRouter();
  const toast = useToast();

  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [updatedAt, setUpdatedAt] = useState<number | null>(null);
  const [, setTick] = useState(0);
  const [tab, setTabState] = useState<Tab>("counter");

  const [approving, setApproving] = useState<PendingCheckIn | null>(null);
  const [rejecting, setRejecting] = useState<PendingCheckIn | null>(null);
  const [rejectOpen, setRejectOpen] = useState(false);
  const [rejectBusy, setRejectBusy] = useState(false);
  const [customerId, setCustomerId] = useState<string | null>(null);
  const [qr, setQr] = useState<{ tapUrl: string; qrDataUrl: string } | null>(null);

  const [form, setForm] = useState<SettingsForm | null>(null);
  const [savedForm, setSavedForm] = useState<SettingsForm | null>(null);
  const [saving, setSaving] = useState(false);
  const dirty = Boolean(form && savedForm && JSON.stringify(form) !== JSON.stringify(savedForm));
  const dirtyRef = useRef(false);
  dirtyRef.current = dirty;

  /* ---------------------------------------------------------- Data */

  const load = useCallback(
    async (mode: "first" | "manual" | "quiet" = "quiet") => {
      if (mode === "manual") setRefreshing(true);
      try {
        const res = await fetch(`/api/shop/${slug}/dashboard`, { cache: "no-store" });
        if (res.status === 401 || res.status === 403) {
          setAuthError(
            res.status === 401
              ? "Sign in with a staff account to open this dashboard."
              : "This account doesn't have access to this shop."
          );
          return;
        }
        const json = await res.json();
        if (!res.ok) {
          if (mode !== "quiet") toast(json.error || "Couldn't load the dashboard.", { tone: "bad" });
          return;
        }
        setData(json);
        setUpdatedAt(Date.now());
        // Never overwrite settings someone is still editing.
        if (!dirtyRef.current) {
          const f = formFromShop(json.shop);
          setForm(f);
          setSavedForm(f);
        }
      } catch {
        if (mode !== "quiet") toast("You seem to be offline.", { tone: "bad" });
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [slug, toast]
  );

  useEffect(() => {
    if (slug) load("first");
  }, [slug, load]);

  // Live queue: poll while the tab is visible, and refresh when it comes back into view.
  useEffect(() => {
    const poll = window.setInterval(() => {
      if (document.visibilityState === "visible") load("quiet");
    }, POLL_MS);
    const onVisible = () => document.visibilityState === "visible" && load("quiet");
    document.addEventListener("visibilitychange", onVisible);
    const tick = window.setInterval(() => setTick((t) => t + 1), 15000);
    return () => {
      window.clearInterval(poll);
      window.clearInterval(tick);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [load]);

  // Remember the section in the URL so refresh and back keep your place.
  useEffect(() => {
    const fromHash = window.location.hash.replace("#", "") as Tab;
    if (TABS.includes(fromHash)) setTabState(fromHash);
  }, []);

  const setTab = useCallback((t: string) => {
    setTabState(t as Tab);
    window.history.replaceState(null, "", `#${t}`);
    window.scrollTo({ top: 0 });
  }, []);

  useEffect(() => {
    if (tab === "board" && !qr && slug) {
      fetch(`/api/shop/${slug}/qr`)
        .then((r) => r.json())
        .then((j) => j.tapUrl && setQr(j))
        .catch(() => {});
    }
  }, [tab, qr, slug]);

  /* ---------------------------------------------------------- Actions */

  const sendCampaign = useCallback(
    async (type: CampaignType, customerIds?: string[]) => {
      try {
        const res = await fetch(`/api/shop/${slug}/campaigns`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ type, customerIds }),
        });
        const json = await res.json();
        if (!res.ok) {
          toast(json.error || "Couldn't save the message.", { tone: "bad" });
          return false;
        }
        const first = json.notifications?.[0];
        if (json.count === 1 && first?.whatsappUrl) {
          toast("Message saved. Send it on WhatsApp.", {
            action: { label: "Open WhatsApp", href: first.whatsappUrl },
          });
        } else if (json.count === 0) {
          toast("No one matched, so nothing was sent.", { tone: "info" });
        } else {
          toast(`${json.count} messages saved. Send them from the message log.`);
        }
        load("quiet");
        return true;
      } catch {
        toast("You seem to be offline.", { tone: "bad" });
        return false;
      }
    },
    [slug, toast, load]
  );

  const actions: ShopActions = useMemo(
    () => ({
      approve: (item) => setApproving(item),
      reject: (item) => {
        setRejecting(item);
        setRejectOpen(true);
      },
      openCustomer: (id) => setCustomerId(id),
      sendCampaign,
      resolveReview: async (id) => {
        const res = await fetch(`/api/shop/${slug}/reviews/${id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ resolved: true }),
        });
        if (res.ok) {
          toast("Marked as resolved.");
          await load("quiet");
        } else toast("Couldn't update that review.", { tone: "bad" });
      },
      copy: (text, what) => {
        navigator.clipboard
          .writeText(text)
          .then(() => toast(`${what} copied.`))
          .catch(() => toast("Couldn't copy. Select it and copy by hand.", { tone: "bad" }));
      },
    }),
    [sendCampaign, slug, toast, load]
  );

  async function submitApproval(payload: ApprovePayload) {
    if (!approving) return false;
    const target = approving;
    try {
      const res = await fetch(`/api/shop/${slug}/check-ins/${target.id}/approve`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) {
        toast(json.error || "Couldn't approve this visit.", { tone: "bad" });
        return false;
      }
      const first = target.customer.name.split(" ")[0];
      const lvl = json.membership.currentLevel;
      toast(
        json.membership.isVip && payload.redeemLevel5
          ? `${first} used the reward and is now VIP.`
          : `${first} is now on Level ${String(lvl).padStart(2, "0")}.`
      );
      if (json.referralResult) toast(json.referralResult, { tone: "info" });
      // Take the card out straight away; the reload fills in the rest.
      setData((d) => (d ? { ...d, pendingCheckIns: d.pendingCheckIns.filter((p) => p.id !== target.id) } : d));
      load("quiet");
      return true;
    } catch {
      toast("You seem to be offline.", { tone: "bad" });
      return false;
    }
  }

  async function confirmReject() {
    if (!rejecting) return;
    setRejectBusy(true);
    const target = rejecting;
    try {
      const res = await fetch(`/api/shop/${slug}/check-ins/${target.id}/reject`, { method: "POST" });
      if (!res.ok) throw new Error();
      setData((d) => (d ? { ...d, pendingCheckIns: d.pendingCheckIns.filter((p) => p.id !== target.id) } : d));
      toast("Check-in rejected.");
      load("quiet");
    } catch {
      toast("Couldn't reject this check-in.", { tone: "bad" });
    } finally {
      setRejectBusy(false);
      setRejectOpen(false);
    }
  }

  async function saveSettings() {
    if (!form) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/shop/${slug}/settings`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (!res.ok) {
        toast(json.error || "Couldn't save settings.", { tone: "bad" });
        return;
      }
      const f = formFromShop({ ...data!.shop, ...json.shop });
      setForm(f);
      setSavedForm(f);
      toast("Settings saved.");
      load("quiet");
    } catch {
      toast("You seem to be offline.", { tone: "bad" });
    } finally {
      setSaving(false);
    }
  }

  async function signOut() {
    await fetch("/api/auth/staff/session", { method: "POST" });
    router.push("/login");
  }

  /* ---------------------------------------------------------- States */

  if (loading) return <DashboardSkeleton />;

  if (authError || !data || !form) {
    return (
      <div className="dx flex min-h-dvh flex-col items-center justify-center p-6 text-center">
        <span className="text-ink">
          <LunexLogo height={22} />
        </span>
        <div className="dx-tile mt-8 w-full max-w-[380px] p-7">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-fill text-dim">
            <Shield className="h-5 w-5" aria-hidden />
          </span>
          <h1 className="mt-4 text-[20px] font-bold tracking-[-0.02em]">Staff sign-in needed</h1>
          <p className="mt-2 text-[14px] leading-relaxed text-dim">
            {authError || "We couldn't load this dashboard. Try again in a moment."}
          </p>
          <Link href="/login" className="dx-btn is-solid mt-6 w-full">
            Go to sign in
          </Link>
        </div>
      </div>
    );
  }

  const { shop, stats, staff } = data;
  const canEditSettings = staff.role === "SHOP_OWNER" || staff.role === "SUPER_ADMIN";
  const activeTab: Tab = tab === "settings" && !canEditSettings ? "counter" : tab;

  const nav: NavItem[] = [
    { id: "counter", label: "Counter", icon: ClipboardList, count: stats.pendingCount, alert: true },
    { id: "customers", label: "Customers", icon: Users, count: stats.totalMembers },
    { id: "reminders", label: "Reminders", icon: Bell, count: stats.dueReminderCount + stats.lostCustomerCount },
    { id: "reviews", label: "Reviews", icon: MessageSquare, count: stats.unresolvedFeedbackCount, alert: true },
    { id: "board", label: "NFC board", icon: Nfc },
    ...(canEditSettings ? [{ id: "settings", label: "Settings", icon: Settings } as NavItem] : []),
  ];

  const tapPath = `/tap/${shop.slug}`;
  const openCustomer = customerId ? data.memberships.find((m) => m.customerId === customerId) ?? null : null;

  return (
    <>
      <Shell
        nav={nav}
        active={activeTab}
        onNavigate={setTab}
        account={{
          name: shop.name,
          sub: `${ROLE_LABEL[staff.role]} · /${shop.slug}`,
          menu: [
            { label: "Open customer page", icon: ExternalLink, href: tapPath, external: true },
            {
              label: "Copy tap link",
              icon: Copy,
              onSelect: () => actions.copy(`${window.location.origin}${tapPath}`, "Tap link"),
            },
            ...(staff.role === "SUPER_ADMIN"
              ? [{ label: "Platform console", icon: Shield, href: "/admin" } as const]
              : []),
            "separator",
            { label: "Sign out", icon: LogOut, onSelect: signOut, danger: true },
          ],
        }}
        user={{ name: staff.name, sub: staff.email, onSignOut: signOut }}
        sideCard={
          <button
            type="button"
            onClick={() => canEditSettings && setTab("settings")}
            className="dx-tile flex w-full items-center gap-3 p-3.5 text-left transition-colors enabled:hover:bg-tile-hi"
            disabled={!canEditSettings}
          >
            <span className="flex h-9 w-9 flex-none items-center justify-center rounded-full bg-fill text-dim">
              <Flame className="h-[17px] w-[17px]" aria-hidden />
            </span>
            <span className="dx-row-text">
              <b className="!text-[14px]">Slow-day promo</b>
              <span className="truncate !text-[12.5px]">{shop.slowDayActive ? shop.slowDayLabel : "Not running"}</span>
            </span>
            <Badge tone={shop.slowDayActive ? "ok" : "neutral"}>{shop.slowDayActive ? "On" : "Off"}</Badge>
          </button>
        }
        topStatus={<LiveStatus label={updatedAt ? `Live · updated ${timeAgo(updatedAt)}` : "Connecting"} />}
        topActions={
          <>
            <a href={tapPath} target="_blank" rel="noopener noreferrer" className="dx-btn is-ghost is-sm max-sm:hidden">
              Customer page
              <ExternalLink aria-hidden />
            </a>
            <IconButton label="Refresh" icon={RefreshCw} spinning={refreshing} onClick={() => load("manual")} />
          </>
        }
      >
        {activeTab === "counter" ? <CounterView data={data} actions={actions} /> : null}
        {activeTab === "customers" ? <CustomersView data={data} actions={actions} /> : null}
        {activeTab === "reminders" ? <RemindersView data={data} actions={actions} /> : null}
        {activeTab === "reviews" ? <ReviewsView data={data} actions={actions} /> : null}
        {activeTab === "board" ? <BoardView data={data} actions={actions} qr={qr} /> : null}
        {activeTab === "settings" ? (
          <SettingsView
            form={form}
            setForm={setForm}
            dirty={dirty}
            saving={saving}
            onSave={saveSettings}
            onDiscard={() => savedForm && setForm(savedForm)}
          />
        ) : null}
      </Shell>

      <ApproveSheet item={approving} shop={shop} onClose={() => setApproving(null)} onSubmit={submitApproval} />
      <CustomerSheet membership={openCustomer} shop={shop} actions={actions} onClose={() => setCustomerId(null)} />
      <ConfirmDialog
        open={rejectOpen}
        onClose={() => setRejectOpen(false)}
        onConfirm={confirmReject}
        busy={rejectBusy}
        tone="danger"
        title="Reject this check-in?"
        body={
          rejecting
            ? `${rejecting.customer.name}'s visit for ${rejecting.vehicle.plateNumber} won't count toward their level.`
            : undefined
        }
        confirmLabel="Reject"
      />
    </>
  );
}

function DashboardSkeleton() {
  return (
    <div className="dx min-h-dvh lg:grid lg:grid-cols-[272px_minmax(0,1fr)]" aria-busy="true" aria-label="Loading">
      <aside className="hidden h-dvh flex-col gap-3 border-r border-line px-4 pt-6 lg:flex">
        <span className="dx-skel h-5 w-24" />
        <span className="dx-skel mt-3 h-16 rounded-[20px]" />
        <span className="dx-skel h-[290px] rounded-[20px]" />
      </aside>
      <main className="mx-auto w-full max-w-[1120px] px-4 pt-20 sm:px-8">
        <span className="dx-skel block h-9 w-48" />
        <span className="dx-skel mt-3 block h-4 w-80 max-w-full" />
        <span className="dx-skel mt-8 block h-[92px] rounded-[20px]" />
        <div className="mt-8 grid gap-3 xl:grid-cols-2">
          <span className="dx-skel block h-56 rounded-[20px]" />
          <span className="dx-skel block h-56 rounded-[20px]" />
        </div>
      </main>
    </div>
  );
}
