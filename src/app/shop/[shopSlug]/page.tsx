"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import LunexLogo from "@/components/LunexLogo";
import {
  AlertTriangle,
  Award,
  Bell,
  CheckCircle2,
  ClipboardList,
  Copy,
  Crown,
  ExternalLink,
  Flame,
  LogOut,
  MessageSquare,
  Printer,
  QrCode,
  RefreshCw,
  Send,
  Settings,
  Sparkles,
  Star,
  Users,
  XCircle,
} from "lucide-react";

interface DashboardData {
  staff: {
    staffId: string;
    name: string;
    email: string;
    role: "SUPER_ADMIN" | "SHOP_OWNER" | "CASHIER";
  };
  shop: {
    id: string;
    name: string;
    slug: string;
    phone: string | null;
    address: string | null;
    currency: string;
    googleReviewUrl: string | null;
    level1Perk: string;
    level2Perk: string;
    level3Perk: string;
    level4Perk: string;
    level5DiscountPct: number;
    level5MaxDiscount: number | null;
    level5Scope: string;
    maxReferralSkips: number;
    lostCustomerDays: number;
    slowDayActive: boolean;
    slowDayLabel: string;
    slowDayDoubleProgress: boolean;
    slowDayDiscountPct: number;
    levels: Array<{ level: number; title: string; perk: string; isFinal: boolean }>;
  };
  stats: {
    totalMembers: number;
    pendingCount: number;
    vipCount: number;
    rewardReadyCount: number;
    totalRevenue: number;
    referralConversions: number;
    avgRating: number | null;
    unresolvedFeedbackCount: number;
    lostCustomerCount: number;
    dueReminderCount: number;
  };
  pendingCheckIns: Array<{
    id: string;
    requestedNote: string | null;
    createdAt: string;
    customer: { id: string; name: string; phone: string };
    vehicle: { id: string; plateNumber: string; make: string; model: string; currentMileage: number; oilType: string | null };
    membership: {
      id: string;
      currentLevel: number;
      cycleCount: number;
      isVip: boolean;
      rewardUnlocked: boolean;
      totalVisits: number;
    };
  }>;
  recentApproved: Array<{
    id: string;
    invoiceNumber: string | null;
    mileage: number | null;
    serviceSummary: string | null;
    amountPaid: number | null;
    discountApplied: number;
    redeemedLevel5Reward: boolean;
    levelsAwarded: number;
    approvedAt: string | null;
    customer: { name: string; phone: string };
    vehicle: { plateNumber: string; make: string; model: string };
    approvedBy?: { name: string } | null;
  }>;
  lostCustomers: Array<{
    membershipId: string;
    customerId: string;
    name: string;
    phone: string;
    currentLevel: number;
    daysSinceVisit: number;
  }>;
  upcomingReminders: Array<{
    membershipId: string;
    customerId: string;
    name: string;
    phone: string;
    currentLevel: number;
    vehicleLabel: string;
    nextServiceDueAt: string;
    nextServiceMileage: number | null;
    isOverdue: boolean;
  }>;
  reviews: Array<{
    id: string;
    rating: number;
    comment: string | null;
    routedToGoogle: boolean;
    resolved: boolean;
    createdAt: string;
    customer: { name: string; phone: string };
    checkIn: { vehicle: { plateNumber: string; make: string; model: string } };
  }>;
  notifications: Array<{
    id: string;
    type: string;
    title: string;
    message: string;
    whatsappUrl: string | null;
    createdAt: string;
    customer: { name: string; phone: string };
  }>;
}

export default function ShopDashboardPage() {
  const params = useParams<{ slug?: string; shopSlug?: string }>();
  const slug = params.shopSlug || params.slug || "";
  const router = useRouter();

  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);
  const [tab, setTab] = useState<"queue" | "campaigns" | "reviews" | "board" | "settings">("queue");
  const [toast, setToast] = useState<string | null>(null);

  // Active check-in being approved
  const [approvingId, setApprovingId] = useState<string | null>(null);
  const [invoiceNumber, setInvoiceNumber] = useState("");
  const [mileage, setMileage] = useState("");
  const [serviceSummary, setServiceSummary] = useState("");
  const [oilUsed, setOilUsed] = useState("");
  const [partsReplaced, setPartsReplaced] = useState("");
  const [amountPaid, setAmountPaid] = useState("");
  const [discountApplied, setDiscountApplied] = useState("0");
  const [redeemLevel5, setRedeemLevel5] = useState(false);
  const [applySlowDayDouble, setApplySlowDayDouble] = useState(false);
  const [nextServiceMonths, setNextServiceMonths] = useState("4");
  const [approveBusy, setApproveBusy] = useState(false);

  // QR Board state
  const [qrInfo, setQrInfo] = useState<{ tapUrl: string; qrDataUrl: string } | null>(null);

  // Settings form state
  const [settingsForm, setSettingsForm] = useState<Record<string, unknown>>({});
  const [savingSettings, setSavingSettings] = useState(false);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 4500);
  };

  const loadDashboard = useCallback(async () => {
    try {
      const res = await fetch(`/api/shop/${slug}/dashboard`, { cache: "no-store" });
      if (res.status === 401 || res.status === 403) {
        setAuthError("Please sign in with a Staff, Shop Owner, or Super-Admin account.");
        setLoading(false);
        return;
      }
      const json = await res.json();
      if (!res.ok) {
        setAuthError(json.error || "Failed to load dashboard.");
      } else {
        setData(json);
        setSettingsForm({
          name: json.shop.name,
          phone: json.shop.phone || "",
          address: json.shop.address || "",
          currency: json.shop.currency,
          googleReviewUrl: json.shop.googleReviewUrl || "",
          level1Perk: json.shop.level1Perk,
          level2Perk: json.shop.level2Perk,
          level3Perk: json.shop.level3Perk,
          level4Perk: json.shop.level4Perk,
          level5DiscountPct: json.shop.level5DiscountPct,
          level5MaxDiscount: json.shop.level5MaxDiscount ?? "",
          level5Scope: json.shop.level5Scope,
          maxReferralSkips: json.shop.maxReferralSkips,
          lostCustomerDays: json.shop.lostCustomerDays,
          slowDayActive: json.shop.slowDayActive,
          slowDayLabel: json.shop.slowDayLabel,
          slowDayDoubleProgress: json.shop.slowDayDoubleProgress,
          slowDayDiscountPct: json.shop.slowDayDiscountPct,
        });
      }
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    if (slug) loadDashboard();
  }, [slug, loadDashboard]);

  useEffect(() => {
    if (tab === "board" && slug && !qrInfo) {
      fetch(`/api/shop/${slug}/qr`)
        .then((r) => r.json())
        .then((j) => setQrInfo(j))
        .catch(() => {});
    }
  }, [tab, slug, qrInfo]);

  function openApproveModal(item: DashboardData["pendingCheckIns"][number]) {
    setApprovingId(item.id);
    setInvoiceNumber(`INV-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`);
    setMileage(String(item.vehicle.currentMileage || ""));
    setServiceSummary(item.requestedNote || "Standard scheduled service & oil change");
    setOilUsed(item.vehicle.oilType || "0W-20 Full Synthetic");
    setPartsReplaced("Oil Filter");
    setAmountPaid("25000");
    setRedeemLevel5(item.membership.rewardUnlocked);
    if (item.membership.rewardUnlocked && data?.shop) {
      const rawDisc = 25000 * (data.shop.level5DiscountPct / 100);
      const capped = data.shop.level5MaxDiscount
        ? Math.min(rawDisc, data.shop.level5MaxDiscount)
        : rawDisc;
      setDiscountApplied(String(capped));
    } else {
      setDiscountApplied("0");
    }
    setApplySlowDayDouble(Boolean(data?.shop.slowDayActive && data?.shop.slowDayDoubleProgress));
    setNextServiceMonths("4");
  }

  async function handleApproveSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!approvingId) return;
    setApproveBusy(true);
    try {
      const res = await fetch(`/api/shop/${slug}/check-ins/${approvingId}/approve`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          invoiceNumber,
          mileage: Number(mileage),
          serviceSummary,
          oilUsed,
          partsReplaced,
          amountPaid: Number(amountPaid),
          discountApplied: Number(discountApplied),
          redeemLevel5,
          applySlowDayDouble,
          nextServiceMonths: Number(nextServiceMonths),
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        showToast(json.error || "Approval failed.");
      } else {
        setApprovingId(null);
        await loadDashboard();
        showToast(
          json.referralResult
            ? `Approved! ${json.referralResult}`
            : `Service approved! Customer is now Level 0${json.membership.currentLevel}.`
        );
      }
    } finally {
      setApproveBusy(false);
    }
  }

  async function handleReject(id: string) {
    await fetch(`/api/shop/${slug}/check-ins/${id}/reject`, { method: "POST" });
    await loadDashboard();
    showToast("Check-in rejected.");
  }

  async function handleSendCampaign(
    type: "SERVICE_REMINDER" | "LOST_CUSTOMER" | "SLOW_DAY_PROMO",
    customerIds?: string[]
  ) {
    const res = await fetch(`/api/shop/${slug}/campaigns`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type, customerIds }),
    });
    const json = await res.json();
    if (res.ok) {
      await loadDashboard();
      showToast(`Sent ${json.count} notification(s)! WhatsApp links ready below.`);
    }
  }

  async function handleResolveReview(reviewId: string) {
    await fetch(`/api/shop/${slug}/reviews/${reviewId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ resolved: true }),
    });
    await loadDashboard();
    showToast("Private feedback marked as resolved.");
  }

  async function handleSaveSettings(e: React.FormEvent) {
    e.preventDefault();
    setSavingSettings(true);
    try {
      const res = await fetch(`/api/shop/${slug}/settings`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settingsForm),
      });
      const json = await res.json();
      if (!res.ok) {
        showToast(json.error || "Failed to save settings.");
      } else {
        await loadDashboard();
        showToast("Shop settings saved!");
      }
    } finally {
      setSavingSettings(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/auth/staff/session", { method: "POST" });
    router.push("/login");
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-amber-500 border-t-transparent" />
      </div>
    );
  }

  if (authError || !data) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center p-6 text-center">
        <h1 className="text-xl font-bold text-white">Staff Sign-In Required</h1>
        <p className="mt-2 text-sm text-zinc-400">{authError}</p>
        <Link
          href="/login"
          className="mt-5 rounded-2xl bg-amber-500 px-6 py-3 text-sm font-bold text-black"
        >
          Go to Staff Login
        </Link>
      </div>
    );
  }

  const { shop, stats, staff } = data;
  const canEditSettings = staff.role === "SHOP_OWNER" || staff.role === "SUPER_ADMIN";

  return (
    <div className="mx-auto min-h-screen max-w-7xl px-4 py-6 sm:px-6">
      {toast && (
        <div className="no-print fixed right-4 top-4 z-50 rounded-2xl border border-amber-500/40 bg-zinc-900/95 px-4 py-3 text-xs font-semibold text-amber-200 shadow-2xl">
          {toast}
        </div>
      )}

      {/* Top Bar */}
      <header className="no-print flex flex-wrap items-center justify-between gap-4 border-b border-zinc-800 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <Link href="/" aria-label="Lunex" className="flex items-center">
              <LunexLogo height={24} />
            </Link>
            <span className="text-zinc-600">/</span>
            <span className="rounded-full border border-zinc-700 bg-zinc-900 px-2.5 py-0.5 text-[11px] font-semibold text-zinc-300">
              {staff.role.replace("_", " ")}
            </span>
          </div>
          <h1 className="mt-1 text-2xl font-bold text-white">{shop.name}</h1>
          <p className="text-xs text-zinc-400">
            Signed in as {staff.name} ({staff.email})
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href={`/tap/${shop.slug}`}
            target="_blank"
            className="inline-flex items-center gap-1.5 rounded-xl border border-amber-500/40 bg-amber-500/10 px-3.5 py-2 text-xs font-bold text-amber-300 hover:bg-amber-500/20"
          >
            Customer NFC View <ExternalLink className="h-3.5 w-3.5" />
          </Link>
          {staff.role === "SUPER_ADMIN" && (
            <Link
              href="/admin"
              className="rounded-xl border border-zinc-700 bg-zinc-900 px-3.5 py-2 text-xs font-semibold text-zinc-200 hover:bg-zinc-800"
            >
              Super-Admin
            </Link>
          )}
          <button
            onClick={loadDashboard}
            className="rounded-xl border border-zinc-800 bg-zinc-900 p-2 text-zinc-400 hover:text-white"
            title="Refresh"
          >
            <RefreshCw className="h-4 w-4" />
          </button>
          <button
            onClick={handleLogout}
            className="rounded-xl border border-zinc-800 bg-zinc-900 p-2 text-zinc-400 hover:text-white"
            title="Sign Out"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </header>

      {/* KPI Strip */}
      <section className="no-print mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {[
          { label: "Pending Counter", value: stats.pendingCount, accent: "text-sky-300" },
          { label: "Active Members", value: stats.totalMembers, accent: "text-[#fff7ee]" },
          { label: "50% Off Ready", value: stats.rewardReadyCount, accent: "text-[#ffb366]" },
          { label: "VIP Members", value: stats.vipCount, accent: "text-yellow-300" },
          { label: "Avg Rating", value: stats.avgRating ? `${stats.avgRating} ★` : "—", accent: "text-emerald-300" },
          {
            label: "Logged Revenue",
            value: `${shop.currency} ${Math.round(stats.totalRevenue).toLocaleString()}`,
            accent: "text-[#fff7ee]",
          },
        ].map((k) => (
          <div key={k.label} className="lunex-glass rounded-3xl p-4">
            <p className="text-[11px] font-medium text-[#f0d9c2]">{k.label}</p>
            <p className={`mt-1 text-lg font-extrabold ${k.accent}`}>{k.value}</p>
          </div>
        ))}
      </section>

      {/* Navigation Tabs */}
      <nav className="no-print mt-5 flex flex-wrap gap-2 border-b border-zinc-800 pb-3">
        {[
          { id: "queue", label: `Cashier Queue (${stats.pendingCount})`, icon: ClipboardList },
          {
            id: "campaigns",
            label: `Reminders & Alerts (${stats.dueReminderCount + stats.lostCustomerCount})`,
            icon: Bell,
          },
          {
            id: "reviews",
            label: `Reviews (${stats.unresolvedFeedbackCount} private)`,
            icon: MessageSquare,
          },
          { id: "board", label: "NFC / QR Board", icon: QrCode },
          ...(canEditSettings ? [{ id: "settings", label: "Shop Settings", icon: Settings }] : []),
        ].map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id as typeof tab)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition ${
                active
                  ? "bg-amber-500 text-black"
                  : "border border-zinc-800 bg-[#121216] text-zinc-300 hover:border-zinc-700"
              }`}
            >
              <Icon className="h-4 w-4" />
              {t.label}
            </button>
          );
        })}
      </nav>

      {/* TAB 1: CASHIER QUEUE */}
      {tab === "queue" && (
        <div className="mt-6 space-y-6">
          <div>
            <h2 className="text-sm font-bold tracking-wider text-zinc-300 uppercase">
              Live Counter Check-Ins ({data.pendingCheckIns.length})
            </h2>
            {data.pendingCheckIns.length === 0 ? (
              <div className="mt-3 rounded-2xl border border-zinc-800 bg-[#121216] p-6 text-center text-xs text-zinc-500">
                No customers waiting right now. When a customer taps your NFC board or scans your QR code, they’ll appear here instantly.
              </div>
            ) : (
              <div className="mt-3 grid gap-4 md:grid-cols-2">
                {data.pendingCheckIns.map((item) => (
                  <div
                    key={item.id}
                    className={`rounded-3xl border p-5 ${
                      item.membership.rewardUnlocked
                        ? "border-amber-500/50 bg-amber-500/5"
                        : "border-zinc-800 bg-[#121216]"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-base font-bold text-white">{item.customer.name}</h3>
                          {item.membership.isVip && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/20 px-2 py-0.5 text-[10px] font-bold text-amber-300">
                              <Crown className="h-3 w-3" /> VIP
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-zinc-400">{item.customer.phone}</p>
                      </div>
                      <span className="rounded-xl border border-zinc-700 bg-zinc-900 px-2.5 py-1 text-xs font-bold text-amber-400">
                        Level 0{item.membership.currentLevel} / 05
                      </span>
                    </div>

                    <div className="mt-3 rounded-2xl bg-zinc-950/70 p-3 text-xs">
                      <p className="font-bold text-zinc-200">
                        {item.vehicle.plateNumber} — {item.vehicle.make} {item.vehicle.model}
                      </p>
                      <p className="mt-0.5 text-zinc-400">
                        Last Mileage: {item.vehicle.currentMileage.toLocaleString()} km
                      </p>
                      {item.requestedNote && (
                        <p className="mt-1.5 text-amber-200/90">“{item.requestedNote}”</p>
                      )}
                    </div>

                    {item.membership.rewardUnlocked && (
                      <div className="mt-3 flex items-center gap-2 rounded-xl border border-amber-500/40 bg-amber-500/15 px-3 py-2 text-xs font-bold text-amber-300">
                        <Award className="h-4 w-4 shrink-0" />
                        Level 05 Reward Ready ({shop.level5DiscountPct}% OFF
                        {shop.level5MaxDiscount
                          ? ` up to ${shop.currency} ${shop.level5MaxDiscount.toLocaleString()}`
                          : ""}
                        )
                      </div>
                    )}

                    <div className="mt-4 flex gap-2">
                      <button
                        onClick={() => openApproveModal(item)}
                        className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-amber-500 py-2.5 text-xs font-bold text-black hover:bg-amber-400"
                      >
                        <CheckCircle2 className="h-4 w-4" /> Approve & Log Service
                      </button>
                      <button
                        onClick={() => handleReject(item.id)}
                        className="rounded-xl border border-zinc-700 px-3 py-2.5 text-xs font-semibold text-zinc-400 hover:border-red-500/50 hover:text-red-400"
                        title="Reject"
                      >
                        <XCircle className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Recent Approved Services */}
          <div>
            <h2 className="text-sm font-bold tracking-wider text-zinc-300 uppercase">
              Recent Approved Services
            </h2>
            <div className="mt-3 overflow-x-auto lunex-glass rounded-3xl">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-zinc-800 text-[11px] text-zinc-400 uppercase">
                  <tr>
                    <th className="px-4 py-3">Invoice</th>
                    <th className="px-4 py-3">Customer & Vehicle</th>
                    <th className="px-4 py-3">Summary</th>
                    <th className="px-4 py-3">Paid</th>
                    <th className="px-4 py-3">Progression</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800/70">
                  {data.recentApproved.map((r) => (
                    <tr key={r.id} className="hover:bg-zinc-900/40">
                      <td className="px-4 py-3 font-mono font-semibold text-amber-400">
                        {r.invoiceNumber}
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-semibold text-white">{r.customer.name}</p>
                        <p className="text-[11px] text-zinc-400">
                          {r.vehicle.plateNumber} • {r.mileage?.toLocaleString()} km
                        </p>
                      </td>
                      <td className="max-w-xs truncate px-4 py-3 text-zinc-300">
                        {r.serviceSummary}
                      </td>
                      <td className="px-4 py-3 font-semibold text-zinc-200">
                        {shop.currency} {(r.amountPaid || 0).toLocaleString()}
                        {r.discountApplied > 0 && (
                          <span className="block text-[10px] text-emerald-400">
                            -{shop.currency} {r.discountApplied.toLocaleString()} disc.
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        {r.redeemedLevel5Reward ? (
                          <span className="rounded-full bg-amber-500/20 px-2.5 py-0.5 text-[10px] font-bold text-amber-300">
                            Redeemed 50% → VIP
                          </span>
                        ) : (
                          <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-bold text-emerald-300">
                            +{r.levelsAwarded} Level{r.levelsAwarded > 1 ? "s" : ""}
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: REMINDERS & CAMPAIGNS */}
      {tab === "campaigns" && (
        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          {/* Automated Service Reminders */}
          <div className="rounded-3xl border border-zinc-800 bg-[#121216] p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-white">
                Service Due Reminders ({data.upcomingReminders.length})
              </h2>
              {data.upcomingReminders.length > 0 && (
                <button
                  onClick={() =>
                    handleSendCampaign(
                      "SERVICE_REMINDER",
                      data.upcomingReminders.map((u) => u.customerId)
                    )
                  }
                  className="inline-flex items-center gap-1 rounded-xl bg-amber-500 px-3 py-1.5 text-xs font-bold text-black"
                >
                  <Send className="h-3.5 w-3.5" /> Remind All
                </button>
              )}
            </div>
            <div className="mt-3 space-y-2.5">
              {data.upcomingReminders.length === 0 ? (
                <p className="text-xs text-zinc-500">No vehicles due within the next 30 days.</p>
              ) : (
                data.upcomingReminders.map((u) => (
                  <div
                    key={u.membershipId}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-zinc-800 bg-zinc-950/70 p-3 text-xs"
                  >
                    <div>
                      <p className="font-bold text-white">
                        {u.name}{" "}
                        <span className="text-amber-400">(Lvl 0{u.currentLevel})</span>
                      </p>
                      <p className="text-zinc-400">{u.vehicleLabel}</p>
                      <p className={`mt-0.5 text-[11px] font-semibold ${u.isOverdue ? "text-red-400" : "text-amber-300"}`}>
                        {u.isOverdue ? "Overdue since " : "Due "}
                        {new Date(u.nextServiceDueAt).toLocaleDateString()}
                      </p>
                    </div>
                    <button
                      onClick={() => handleSendCampaign("SERVICE_REMINDER", [u.customerId])}
                      className="rounded-xl border border-zinc-700 bg-zinc-900 px-3 py-2 text-[11px] font-bold text-zinc-200 hover:border-amber-500"
                    >
                      Send
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Lost-Customer Alerts & Slow-Day Blast */}
          <div className="space-y-6">
            <div className="rounded-3xl border border-zinc-800 bg-[#121216] p-5">
              <div className="flex items-center justify-between">
                <h2 className="flex items-center gap-2 text-sm font-bold text-white">
                  <AlertTriangle className="h-4 w-4 text-orange-400" />
                  Lost-Customer Alerts ({data.lostCustomers.length})
                </h2>
                {data.lostCustomers.length > 0 && (
                  <button
                    onClick={() => handleSendCampaign("LOST_CUSTOMER")}
                    className="rounded-xl bg-orange-500 px-3 py-1.5 text-xs font-bold text-black"
                  >
                    Win-Back Blast
                  </button>
                )}
              </div>
              <p className="mt-1 text-xs text-zinc-400">
                Inactive for {shop.lostCustomerDays}+ days.
              </p>
              <div className="mt-3 space-y-2.5">
                {data.lostCustomers.length === 0 ? (
                  <p className="text-xs text-zinc-500">All customers have visited recently!</p>
                ) : (
                  data.lostCustomers.map((c) => (
                    <div
                      key={c.membershipId}
                      className="flex items-center justify-between rounded-2xl border border-zinc-800 bg-zinc-950/70 p-3 text-xs"
                    >
                      <div>
                        <p className="font-bold text-white">{c.name}</p>
                        <p className="text-zinc-400">
                          {c.daysSinceVisit} days ago • Level 0{c.currentLevel}
                        </p>
                      </div>
                      <button
                        onClick={() => handleSendCampaign("LOST_CUSTOMER", [c.customerId])}
                        className="rounded-xl border border-orange-500/40 bg-orange-500/10 px-3 py-1.5 text-[11px] font-bold text-orange-300"
                      >
                        Send Offer
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="rounded-3xl border border-amber-500/30 bg-[#121216] p-5">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="flex items-center gap-2 text-sm font-bold text-white">
                    <Flame className="h-4 w-4 text-amber-400" /> Slow-Day Promo Blast
                  </h2>
                  <p className="mt-1 text-xs text-zinc-400">
                    Active promo: <strong className="text-amber-300">{shop.slowDayLabel}</strong>
                  </p>
                </div>
                <button
                  onClick={() => handleSendCampaign("SLOW_DAY_PROMO")}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-4 py-2 text-xs font-bold text-black"
                >
                  <Users className="h-3.5 w-3.5" /> Blast All Members
                </button>
              </div>
            </div>
          </div>

          {/* Outbound Notification Log with WhatsApp Click-to-Send */}
          <div className="rounded-3xl border border-zinc-800 bg-[#121216] p-5 lg:col-span-2">
            <h2 className="text-sm font-bold text-white">
              Notification Center & WhatsApp Click-to-Send Log
            </h2>
            <div className="mt-3 space-y-2.5">
              {data.notifications.map((n) => (
                <div
                  key={n.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-zinc-800 bg-zinc-950/60 p-3 text-xs"
                >
                  <div className="max-w-2xl">
                    <span className="rounded-md bg-zinc-800 px-2 py-0.5 text-[10px] font-bold text-amber-300">
                      {n.type}
                    </span>
                    <span className="ml-2 font-bold text-white">{n.customer.name}</span>
                    <span className="ml-2 text-zinc-500">({n.customer.phone})</span>
                    <p className="mt-1 text-zinc-300">{n.message}</p>
                  </div>
                  {n.whatsappUrl && (
                    <a
                      href={n.whatsappUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500/20 px-3 py-2 text-[11px] font-bold text-emerald-300 hover:bg-emerald-500/30"
                    >
                      Open in WhatsApp <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: REVIEWS & PRIVATE FEEDBACK */}
      {tab === "reviews" && (
        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <div className="rounded-3xl border border-zinc-800 bg-[#121216] p-5">
            <h2 className="text-sm font-bold text-white">Private Feedback Inbox (1–3 ★)</h2>
            <p className="mt-1 text-xs text-zinc-400">
              Captured privately before going public so you can resolve issues directly.
            </p>
            <div className="mt-4 space-y-3">
              {data.reviews.filter((r) => !r.routedToGoogle).length === 0 ? (
                <p className="text-xs text-zinc-500">No private complaints — great job!</p>
              ) : (
                data.reviews
                  .filter((r) => !r.routedToGoogle)
                  .map((r) => (
                    <div
                      key={r.id}
                      className="rounded-2xl border border-red-500/30 bg-red-500/5 p-4 text-xs"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-white">{r.customer.name}</span>
                        <span className="font-bold text-amber-400">{r.rating} ★</span>
                      </div>
                      <p className="text-[11px] text-zinc-400">
                        {r.customer.phone} • {r.checkIn.vehicle.plateNumber}
                      </p>
                      <p className="mt-2 text-zinc-200">“{r.comment || "No comment"}”</p>
                      <div className="mt-3">
                        {r.resolved ? (
                          <span className="text-[11px] font-bold text-emerald-400">✓ Resolved</span>
                        ) : (
                          <button
                            onClick={() => handleResolveReview(r.id)}
                            className="rounded-xl bg-zinc-100 px-3 py-1.5 text-[11px] font-bold text-black"
                          >
                            Mark Resolved
                          </button>
                        )}
                      </div>
                    </div>
                  ))
              )}
            </div>
          </div>

          <div className="rounded-3xl border border-zinc-800 bg-[#121216] p-5">
            <h2 className="text-sm font-bold text-white">Google-Routed Reviews (4–5 ★)</h2>
            <div className="mt-4 space-y-3">
              {data.reviews.filter((r) => r.routedToGoogle).map((r) => (
                <div
                  key={r.id}
                  className="rounded-2xl border border-emerald-500/30 bg-emerald-500/5 p-4 text-xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-white">{r.customer.name}</span>
                    <span className="flex items-center gap-0.5 font-bold text-amber-400">
                      {r.rating} <Star className="h-3.5 w-3.5 fill-amber-400" />
                    </span>
                  </div>
                  <p className="mt-1.5 text-zinc-300">“{r.comment || "Great service!"}”</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: PRINTABLE NFC / QR CASHIER BOARD */}
      {tab === "board" && (
        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <div className="no-print space-y-4 rounded-3xl border border-zinc-800 bg-[#121216] p-6">
            <h2 className="text-lg font-bold text-white">NFC Tag & Cashier QR Standee</h2>
            <p className="text-xs text-zinc-400">
              Program your physical NFC standee/board with the NDEF URL below, and print the display card on the right for customers whose phones prefer QR scanning.
            </p>
            <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-3.5">
              <p className="text-[11px] font-semibold text-zinc-500 uppercase">NFC Write URL</p>
              <div className="mt-1.5 flex items-center justify-between gap-2">
                <code className="truncate text-xs text-amber-400">
                  {qrInfo?.tapUrl || `.../tap/${shop.slug}`}
                </code>
                <button
                  onClick={() => {
                    if (qrInfo?.tapUrl) {
                      navigator.clipboard.writeText(qrInfo.tapUrl);
                      showToast("NFC URL copied!");
                    }
                  }}
                  className="inline-flex items-center gap-1 rounded-lg bg-zinc-800 px-2.5 py-1.5 text-xs font-bold text-white"
                >
                  <Copy className="h-3.5 w-3.5" /> Copy
                </button>
              </div>
            </div>
            <button
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 rounded-2xl bg-amber-500 px-5 py-3 text-sm font-bold text-black hover:bg-amber-400"
            >
              <Printer className="h-4 w-4" /> Print Cashier Board
            </button>
          </div>

          {/* Printable Standee Preview */}
          <div className="mx-auto w-full max-w-sm rounded-3xl border-2 border-amber-500/60 bg-zinc-950 p-7 text-center shadow-2xl">
            <div className="flex justify-center">
              <LunexLogo height={30} />
            </div>
            <h3 className="mt-1 text-2xl font-black text-white">{shop.name}</h3>
            <p className="mt-2 rounded-full bg-amber-500/15 px-3 py-1 text-xs font-bold text-amber-300">
              TAP NFC OR SCAN QR TO LEVEL UP
            </p>

            <div className="mx-auto mt-5 flex h-56 w-56 items-center justify-center rounded-2xl bg-white p-3">
              {qrInfo?.qrDataUrl ? (
                <img src={qrInfo.qrDataUrl} alt="Shop QR Code" className="h-full w-full" />
              ) : (
                <span className="text-xs text-zinc-500">Generating QR...</span>
              )}
            </div>

            <div className="mt-5 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs">
              <p className="font-extrabold text-amber-300">
                COMPLETE 5 SERVICES → GET {shop.level5DiscountPct}% OFF!
              </p>
              <p className="mt-1 text-[11px] text-zinc-300">
                Refer a friend & skip 1 level + get a Digital Vehicle Service Book
              </p>
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: SHOP SETTINGS */}
      {tab === "settings" && canEditSettings && (
        <form
          onSubmit={handleSaveSettings}
          className="mt-6 grid gap-6 rounded-3xl border border-zinc-800 bg-[#121216] p-6 lg:grid-cols-2"
        >
          <div className="space-y-4">
            <h2 className="text-sm font-bold text-amber-400 uppercase">Loyalty Ladder & Rules</h2>
            {[1, 2, 3, 4].map((n) => (
              <div key={n}>
                <label className="text-xs font-medium text-zinc-300">Level 0{n} Perk</label>
                <input
                  value={String(settingsForm[`level${n}Perk`] || "")}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, [`level${n}Perk`]: e.target.value })
                  }
                  className="mt-1 w-full rounded-xl border border-zinc-700 bg-zinc-900 px-3 py-2 text-xs text-white"
                />
              </div>
            ))}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-zinc-300">Level 05 Discount (%)</label>
                <input
                  type="number"
                  value={Number(settingsForm.level5DiscountPct ?? 50)}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, level5DiscountPct: Number(e.target.value) })
                  }
                  className="mt-1 w-full rounded-xl border border-zinc-700 bg-zinc-900 px-3 py-2 text-xs text-white"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-zinc-300">
                  Max Discount Cap ({String(settingsForm.currency || "LKR")})
                </label>
                <input
                  type="number"
                  value={String(settingsForm.level5MaxDiscount ?? "")}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, level5MaxDiscount: e.target.value })
                  }
                  className="mt-1 w-full rounded-xl border border-zinc-700 bg-zinc-900 px-3 py-2 text-xs text-white"
                />
              </div>
            </div>
            <div>
              <label className="text-xs font-medium text-zinc-300">Level 05 Scope</label>
              <input
                value={String(settingsForm.level5Scope || "")}
                onChange={(e) => setSettingsForm({ ...settingsForm, level5Scope: e.target.value })}
                className="mt-1 w-full rounded-xl border border-zinc-700 bg-zinc-900 px-3 py-2 text-xs text-white"
              />
            </div>
          </div>

          <div className="space-y-4">
            <h2 className="text-sm font-bold text-amber-400 uppercase">
              Safeguards, Reviews & Slow-Day Promo
            </h2>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-zinc-300">Max Referral Skips / Cycle</label>
                <input
                  type="number"
                  value={Number(settingsForm.maxReferralSkips ?? 2)}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, maxReferralSkips: Number(e.target.value) })
                  }
                  className="mt-1 w-full rounded-xl border border-zinc-700 bg-zinc-900 px-3 py-2 text-xs text-white"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-zinc-300">Lost Customer Days</label>
                <input
                  type="number"
                  value={Number(settingsForm.lostCustomerDays ?? 180)}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, lostCustomerDays: Number(e.target.value) })
                  }
                  className="mt-1 w-full rounded-xl border border-zinc-700 bg-zinc-900 px-3 py-2 text-xs text-white"
                />
              </div>
            </div>
            <div>
              <label className="text-xs font-medium text-zinc-300">Google Review Link</label>
              <input
                value={String(settingsForm.googleReviewUrl || "")}
                onChange={(e) =>
                  setSettingsForm({ ...settingsForm, googleReviewUrl: e.target.value })
                }
                className="mt-1 w-full rounded-xl border border-zinc-700 bg-zinc-900 px-3 py-2 text-xs text-white"
              />
            </div>

            <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-4 space-y-3">
              <label className="flex items-center gap-2 text-xs font-bold text-white">
                <input
                  type="checkbox"
                  checked={Boolean(settingsForm.slowDayActive)}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, slowDayActive: e.target.checked })
                  }
                />
                Enable Slow-Day Promo Mode
              </label>
              <input
                value={String(settingsForm.slowDayLabel || "")}
                onChange={(e) => setSettingsForm({ ...settingsForm, slowDayLabel: e.target.value })}
                placeholder="Promo title"
                className="w-full rounded-xl border border-zinc-700 bg-zinc-900 px-3 py-2 text-xs text-white"
              />
              <div className="flex items-center justify-between gap-3">
                <label className="flex items-center gap-2 text-xs text-zinc-300">
                  <input
                    type="checkbox"
                    checked={Boolean(settingsForm.slowDayDoubleProgress)}
                    onChange={(e) =>
                      setSettingsForm({
                        ...settingsForm,
                        slowDayDoubleProgress: e.target.checked,
                      })
                    }
                  />
                  2× Level Progress
                </label>
                <input
                  type="number"
                  value={Number(settingsForm.slowDayDiscountPct ?? 0)}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, slowDayDiscountPct: Number(e.target.value) })
                  }
                  className="w-24 rounded-xl border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-xs text-white"
                  placeholder="% off"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={savingSettings}
              className="w-full rounded-2xl bg-amber-500 py-3 text-sm font-bold text-black hover:bg-amber-400"
            >
              {savingSettings ? "Saving..." : "Save Shop Configuration"}
            </button>
          </div>
        </form>
      )}

      {/* APPROVE CHECK-IN MODAL */}
      {approvingId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <form
            onSubmit={handleApproveSubmit}
            className="w-full max-w-lg rounded-3xl border border-zinc-700 bg-[#121216] p-6 shadow-2xl"
          >
            <h3 className="text-lg font-bold text-white">Approve Service & Update Service Book</h3>
            <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
              <div>
                <label className="text-zinc-400">Invoice #</label>
                <input
                  required
                  value={invoiceNumber}
                  onChange={(e) => setInvoiceNumber(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-zinc-700 bg-zinc-900 px-3 py-2 text-white"
                />
              </div>
              <div>
                <label className="text-zinc-400">Current Mileage (km)</label>
                <input
                  type="number"
                  required
                  value={mileage}
                  onChange={(e) => setMileage(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-zinc-700 bg-zinc-900 px-3 py-2 text-white"
                />
              </div>
              <div className="col-span-2">
                <label className="text-zinc-400">Service Summary</label>
                <input
                  required
                  value={serviceSummary}
                  onChange={(e) => setServiceSummary(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-zinc-700 bg-zinc-900 px-3 py-2 text-white"
                />
              </div>
              <div>
                <label className="text-zinc-400">Oil Used</label>
                <input
                  value={oilUsed}
                  onChange={(e) => setOilUsed(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-zinc-700 bg-zinc-900 px-3 py-2 text-white"
                />
              </div>
              <div>
                <label className="text-zinc-400">Parts Replaced</label>
                <input
                  value={partsReplaced}
                  onChange={(e) => setPartsReplaced(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-zinc-700 bg-zinc-900 px-3 py-2 text-white"
                />
              </div>
              <div>
                <label className="text-zinc-400">Amount Paid ({shop.currency})</label>
                <input
                  type="number"
                  required
                  value={amountPaid}
                  onChange={(e) => setAmountPaid(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-zinc-700 bg-zinc-900 px-3 py-2 text-white"
                />
              </div>
              <div>
                <label className="text-zinc-400">Discount Applied ({shop.currency})</label>
                <input
                  type="number"
                  value={discountApplied}
                  onChange={(e) => setDiscountApplied(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-zinc-700 bg-zinc-900 px-3 py-2 text-white"
                />
              </div>
              <div className="col-span-2">
                <label className="text-zinc-400">Next Service Due In (Months)</label>
                <input
                  type="number"
                  value={nextServiceMonths}
                  onChange={(e) => setNextServiceMonths(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-zinc-700 bg-zinc-900 px-3 py-2 text-white"
                />
              </div>
            </div>

            <div className="mt-4 space-y-2 text-xs">
              {redeemLevel5 && (
                <label className="flex items-center gap-2 rounded-xl border border-amber-500/40 bg-amber-500/15 p-3 font-bold text-amber-200">
                  <input
                    type="checkbox"
                    checked={redeemLevel5}
                    onChange={(e) => setRedeemLevel5(e.target.checked)}
                  />
                  Redeem Level 05 ({shop.level5DiscountPct}% OFF) & Reset to VIP Cycle!
                </label>
              )}
              {shop.slowDayActive && shop.slowDayDoubleProgress && !redeemLevel5 && (
                <label className="flex items-center gap-2 rounded-xl border border-orange-500/40 bg-orange-500/10 p-3 font-semibold text-orange-200">
                  <input
                    type="checkbox"
                    checked={applySlowDayDouble}
                    onChange={(e) => setApplySlowDayDouble(e.target.checked)}
                  />
                  Apply Slow-Day 2× Level Boost (+2 Levels)
                </label>
              )}
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setApprovingId(null)}
                className="rounded-xl border border-zinc-700 px-4 py-2.5 text-xs font-semibold text-zinc-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={approveBusy}
                className="rounded-xl bg-amber-500 px-5 py-2.5 text-xs font-bold text-black hover:bg-amber-400"
              >
                {approveBusy ? "Approving..." : "Confirm & Level Up Customer"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
