"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useSearchParams } from "next/navigation";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import LunexLogo from "@/components/LunexLogo";
import { cn, money, shortDate, timeAgo } from "@/lib/format";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Award,
  Bell,
  CalendarClock,
  Car,
  Check,
  CheckCircle2,
  ChevronDown,
  Copy,
  Crown,
  ExternalLink,
  Flame,
  Gift,
  KeyRound,
  Loader2,
  Lock,
  LogOut,
  MessageCircle,
  Nfc,
  Plus,
  RefreshCw,
  Share2,
  Star,
  Wrench,
  X,
} from "lucide-react";

const EASE = [0.22, 1, 0.36, 1] as const;

interface LevelInfo {
  level: number;
  title: string;
  perk: string;
  isFinal: boolean;
}

interface Vehicle {
  id: string;
  plateNumber: string;
  make: string;
  model: string;
  year: number | null;
  oilType: string | null;
  currentMileage: number;
}

interface CheckInItem {
  id: string;
  status: string;
  requestedNote: string | null;
  invoiceNumber: string | null;
  mileage: number | null;
  serviceSummary: string | null;
  oilUsed: string | null;
  partsReplaced: string | null;
  amountPaid: number | null;
  discountApplied: number;
  redeemedLevel5Reward: boolean;
  levelsAwarded: number;
  nextServiceDueAt: string | null;
  nextServiceMileage: number | null;
  approvedAt: string | null;
  createdAt: string;
  vehicle: Vehicle;
  review?: { id: string; rating: number; comment: string | null } | null;
}

interface PortalData {
  authenticated: boolean;
  shop: {
    id: string;
    name: string;
    slug: string;
    phone: string | null;
    address: string | null;
    currency: string;
    googleReviewUrl?: string | null;
    level5DiscountPct?: number;
    maxReferralSkips?: number;
    slowDayActive: boolean;
    slowDayLabel: string;
    slowDayDoubleProgress: boolean;
    slowDayDiscountPct: number;
    levels: LevelInfo[];
  };
  customer?: {
    id: string;
    name: string;
    phone: string;
    vehicles: Vehicle[];
  };
  membership?: {
    id: string;
    currentLevel: number;
    cycleCount: number;
    isVip: boolean;
    rewardUnlocked: boolean;
    referralSkipsUsed: number;
    referralCode: string;
    totalVisits: number;
    referralsSent: Array<{
      id: string;
      status: string;
      createdAt: string;
      refereeMembership: { customer: { name: string; phone: string } };
    }>;
  };
  pendingCheckIns?: CheckInItem[];
  serviceHistory?: CheckInItem[];
  unreviewedCheckIn?: CheckInItem | null;
  notifications?: Array<{
    id: string;
    type: string;
    title: string;
    message: string;
    createdAt: string;
  }>;
}

const DEMO_CUSTOMERS = [
  { label: "Kasun · L4", phone: "+94771234567" },
  { label: "Nimali · reward", phone: "+94772345678" },
  { label: "Rohan · L2", phone: "+94773456789" },
  { label: "Dilshan · L1", phone: "+94774567890" },
];

export default function CustomerTapPortalPage() {
  const params = useParams<{ shopSlug: string }>();
  const searchParams = useSearchParams();
  const shopSlug = params.shopSlug;
  const refCode = searchParams.get("ref") || "";

  const [data, setData] = useState<PortalData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // OTP Login state
  const [phone, setPhone] = useState("");
  const [name, setName] = useState("");
  const [otpStep, setOtpStep] = useState<"phone" | "verify">("phone");
  const [otpCode, setOtpCode] = useState("");
  const [devOtp, setDevOtp] = useState<string | null>(null);
  const [isExisting, setIsExisting] = useState(true);
  const [authBusy, setAuthBusy] = useState(false);

  // Portal tabs & actions
  const [activeTab, setActiveTab] = useState<"ladder" | "book" | "refer" | "alerts">("ladder");
  const [selectedVehicleId, setSelectedVehicleId] = useState("");
  const [checkInNote, setCheckInNote] = useState("");
  const [checkInBusy, setCheckInBusy] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  // Add vehicle modal/inline
  const [showAddVehicle, setShowAddVehicle] = useState(false);
  const [vPlate, setVPlate] = useState("");
  const [vMake, setVMake] = useState("");
  const [vModel, setVModel] = useState("");
  const [vYear, setVYear] = useState("2020");
  const [vMileage, setVMileage] = useState("");
  const [vOil, setVOil] = useState("");

  // Review prompt
  const [reviewRating, setReviewRating] = useState(0);
  const [reviewComment, setReviewComment] = useState("");
  const [reviewResult, setReviewResult] = useState<{
    routedToGoogle: boolean;
    googleReviewUrl: string | null;
  } | null>(null);

  const loadPortal = useCallback(async () => {
    try {
      setError(null);
      const q = new URLSearchParams({ shopSlug });
      if (refCode) q.set("ref", refCode);
      const res = await fetch(`/api/customer/portal?${q.toString()}`, { cache: "no-store" });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Unable to load shop portal.");
      } else {
        setData(json);
        if (json.customer?.vehicles?.length && !selectedVehicleId) {
          setSelectedVehicleId(json.customer.vehicles[0].id);
        }
      }
    } catch {
      setError("Network error while loading portal.");
    } finally {
      setLoading(false);
    }
  }, [shopSlug, refCode, selectedVehicleId]);

  useEffect(() => {
    loadPortal();
  }, [loadPortal]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 4000);
  };

  async function handleRequestOtp(e: React.FormEvent) {
    e.preventDefault();
    setAuthBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/customer/request-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Failed to send OTP.");
      } else {
        setDevOtp(json.devOtp);
        setOtpCode(json.devOtp);
        setIsExisting(json.isExistingCustomer);
        if (json.existingName) setName(json.existingName);
        setOtpStep("verify");
      }
    } finally {
      setAuthBusy(false);
    }
  }

  async function handleVerifyOtp(e: React.FormEvent) {
    e.preventDefault();
    setAuthBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/customer/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phone,
          code: otpCode,
          name,
          shopSlug,
          referralCode: refCode || undefined,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Invalid OTP.");
      } else {
        setOtpStep("phone");
        setDevOtp(null);
        await loadPortal();
        showToast(`Welcome back, ${json.customer.name}!`);
      }
    } finally {
      setAuthBusy(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/auth/customer/logout", { method: "POST" });
    setSelectedVehicleId("");
    await loadPortal();
  }

  async function handleAddVehicle(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/customer/vehicles", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        plateNumber: vPlate,
        make: vMake,
        model: vModel,
        year: vYear ? Number(vYear) : null,
        currentMileage: vMileage ? Number(vMileage) : 0,
        oilType: vOil,
      }),
    });
    const json = await res.json();
    if (!res.ok) {
      showToast(json.error || "Failed to add vehicle");
      return;
    }
    setSelectedVehicleId(json.vehicle.id);
    setShowAddVehicle(false);
    setVPlate("");
    setVMake("");
    setVModel("");
    setVMileage("");
    setVOil("");
    await loadPortal();
    showToast(`${json.vehicle.plateNumber} added`);
  }

  async function handleSubmitCheckIn(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedVehicleId) {
      showToast("Please add or select a vehicle first.");
      return;
    }
    setCheckInBusy(true);
    try {
      const res = await fetch("/api/customer/check-ins", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          shopSlug,
          vehicleId: selectedVehicleId,
          requestedNote: checkInNote,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        showToast(json.error || "Could not submit check-in.");
      } else {
        setCheckInNote("");
        await loadPortal();
        showToast("Sent to the cashier. Give your name at the counter.");
      }
    } finally {
      setCheckInBusy(false);
    }
  }

  async function handleSubmitReview(e: React.FormEvent) {
    e.preventDefault();
    if (!data?.unreviewedCheckIn || reviewRating < 1) return;
    const res = await fetch("/api/customer/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        checkInId: data.unreviewedCheckIn.id,
        rating: reviewRating,
        comment: reviewComment,
      }),
    });
    const json = await res.json();
    if (res.ok) {
      setReviewResult({
        routedToGoogle: json.routedToGoogle,
        googleReviewUrl: json.googleReviewUrl,
      });
      await loadPortal();
    }
  }

  function copyReferralLink() {
    if (!data?.membership) return;
    const url = `${window.location.origin}/tap/${shopSlug}?ref=${data.membership.referralCode}`;
    navigator.clipboard.writeText(url);
    showToast("Link copied. Send it to a friend.");
  }

  if (loading) {
    return (
      <div className="dx flex min-h-screen items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-faint" aria-label="Loading" />
      </div>
    );
  }

  if (!data?.shop) {
    return (
      <div className="dx flex min-h-screen flex-col items-center justify-center p-6 text-center">
        <LunexLogo height={26} />
        <h1 className="mt-8 text-[22px] font-semibold tracking-[-0.02em]">We couldn&apos;t find that shop</h1>
        <p className="mt-2 max-w-[300px] text-[14px] text-dim">{error || "This tap link isn't valid any more."}</p>
        <Link href="/" className="dx-btn is-solid mt-6">
          Back to Lunex
        </Link>
      </div>
    );
  }

  const { shop } = data;
  const discountPct = shop.level5DiscountPct ?? 50;
  const referralShareUrl =
    typeof window !== "undefined" && data.membership
      ? `${window.location.origin}/tap/${shop.slug}?ref=${data.membership.referralCode}`
      : "";

  const toastLayer = (
    <div className="pointer-events-none fixed inset-x-0 top-3 z-50 flex justify-center px-4" aria-live="polite">
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast}
            initial={{ opacity: 0, y: -10, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.3, ease: EASE }}
            className="flex max-w-[420px] items-center gap-2.5 rounded-full border border-line-hi bg-pop py-2 pl-2.5 pr-4 text-[13px] font-semibold shadow-[0_12px_32px_-12px_rgba(0,0,0,0.8)]"
          >
            <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-ok text-on-solid">
              <Check className="h-3 w-3" aria-hidden />
            </span>
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );

  // ------------------------------------------------ Signed out: tap / scan login
  if (!data.authenticated) {
    return (
      <div className="dx min-h-screen">
        {toastLayer}
        <div className="mx-auto flex min-h-screen max-w-[440px] flex-col px-4 pb-10 pt-5">
          <header className="flex items-center justify-between">
            <Link href="/" aria-label="Lunex home" className="text-ink">
              <LunexLogo height={22} />
            </Link>
            <span className="dx-badge is-brand">
              <Nfc aria-hidden /> Counter check-in
            </span>
          </header>

          <motion.section
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: EASE }}
            className="dx-tile mt-6 p-5 sm:p-6"
          >
            <p className="text-[13px] font-medium text-faint">Welcome to</p>
            <h1 className="mt-0.5 text-[26px] font-semibold leading-tight tracking-[-0.03em]">{shop.name}</h1>
            {shop.address && <p className="mt-1 text-[13.5px] text-dim">{shop.address}</p>}

            <div className="mt-5 grid gap-2 empty:hidden">
              {refCode && (
                <p className="dx-callout is-ok">
                  <Gift aria-hidden />
                  <span>
                    You were invited with code <b className="font-mono">{refCode}</b>. Finish your first service and
                    your friend moves up a level.
                  </span>
                </p>
              )}
              {shop.slowDayActive && (
                <p className="dx-callout is-brand">
                  <Flame aria-hidden />
                  <span>
                    <b>{shop.slowDayLabel}.</b>{" "}
                    {[
                      shop.slowDayDoubleProgress && "Visits count double today",
                      shop.slowDayDiscountPct && `${shop.slowDayDiscountPct}% off`,
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </span>
                </p>
              )}
              {error && (
                <p className="dx-callout is-bad" role="alert">
                  <AlertCircle aria-hidden />
                  <span>{error}</span>
                </p>
              )}
            </div>

            <AnimatePresence mode="wait" initial={false}>
              {otpStep === "phone" ? (
                <motion.form
                  key="phone"
                  onSubmit={handleRequestOtp}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -12 }}
                  transition={{ duration: 0.25, ease: EASE }}
                  className="mt-6"
                >
                  <label htmlFor="tap-phone" className="dx-field-label">
                    Mobile number
                  </label>
                  <input
                    id="tap-phone"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+94 77 123 4567"
                    className="dx-input h-12 text-[16px]"
                  />
                  <p className="dx-hint">We&apos;ll send a 6-digit code to sign you in. No app needed.</p>
                  <button type="submit" disabled={authBusy} className="dx-btn is-solid is-lg is-block mt-5">
                    {authBusy ? <Loader2 className="animate-spin" aria-hidden /> : null}
                    {authBusy ? "Sending code…" : "Send my code"}
                    {!authBusy && <ArrowRight aria-hidden />}
                  </button>

                  <div className="mt-6 border-t border-line pt-4">
                    <p className="text-[12px] font-medium text-faint">Demo drivers</p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {DEMO_CUSTOMERS.map((c) => (
                        <button
                          type="button"
                          key={c.phone}
                          onClick={() => setPhone(c.phone)}
                          aria-pressed={phone === c.phone}
                          className={cn("dx-btn is-sm", phone === c.phone ? "is-ghost" : "is-quiet")}
                        >
                          {c.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </motion.form>
              ) : (
                <motion.form
                  key="verify"
                  onSubmit={handleVerifyOtp}
                  initial={{ opacity: 0, x: 12 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 12 }}
                  transition={{ duration: 0.25, ease: EASE }}
                  className="mt-6 grid gap-4"
                >
                  {devOtp && (
                    <p className="dx-callout is-brand">
                      <KeyRound aria-hidden />
                      <span>
                        Demo mode: your code is <b className="font-mono tracking-[0.2em]">{devOtp}</b>. It&apos;s filled
                        in for you.
                      </span>
                    </p>
                  )}

                  {!isExisting && (
                    <div>
                      <label htmlFor="tap-name" className="dx-field-label">
                        Your name
                      </label>
                      <input
                        id="tap-name"
                        type="text"
                        autoComplete="name"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g. Kasun Perera"
                        className="dx-input h-12 text-[16px]"
                      />
                    </div>
                  )}

                  <div>
                    <label htmlFor="tap-code" className="dx-field-label">
                      6-digit code sent to {phone}
                    </label>
                    <input
                      id="tap-code"
                      type="text"
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      required
                      maxLength={6}
                      value={otpCode}
                      onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ""))}
                      className="dx-input h-14 text-center font-mono text-[24px] tracking-[0.5em]"
                    />
                  </div>

                  <div className="flex gap-2">
                    <button type="button" onClick={() => setOtpStep("phone")} className="dx-btn is-ghost is-lg">
                      <ArrowLeft aria-hidden /> Back
                    </button>
                    <button type="submit" disabled={authBusy} className="dx-btn is-solid is-lg flex-1">
                      {authBusy ? <Loader2 className="animate-spin" aria-hidden /> : null}
                      {authBusy ? "Checking…" : "Open my account"}
                    </button>
                  </div>
                </motion.form>
              )}
            </AnimatePresence>
          </motion.section>

          <motion.section
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: EASE, delay: 0.08 }}
            className="dx-tile mt-3"
          >
            <div className="flex items-center justify-between px-5 pb-3 pt-4">
              <h2 className="text-[15px] font-semibold tracking-[-0.01em]">Five visits to {discountPct}% off</h2>
              <span className="dx-badge">Rewards</span>
            </div>
            <ol>
              {shop.levels.map((lvl) => (
                <li key={lvl.level} className="flex items-center gap-3.5 border-t border-line px-5 py-3">
                  <LevelChip n={lvl.level} final={lvl.isFinal} />
                  <div className="min-w-0">
                    <p className="text-[14px] font-semibold">{lvl.title}</p>
                    <p className="text-[13px] text-dim">{lvl.perk}</p>
                  </div>
                </li>
              ))}
            </ol>
          </motion.section>

          <p className="mt-auto pt-8 text-center text-[12px] text-faint">
            Powered by <Link href="/" className="font-semibold text-dim hover:text-ink">Lunex Auto</Link>
          </p>
        </div>
      </div>
    );
  }

  // ------------------------------------------------ Signed in: driver portal
  const customer = data.customer!;
  const membership = data.membership!;
  const pendingCheckIns = data.pendingCheckIns || [];
  const serviceHistory = data.serviceHistory || [];
  const notifications = data.notifications || [];
  const unreviewed = data.unreviewedCheckIn;
  const toGo = Math.max(0, 5 - membership.currentLevel);
  const maxSkips = shop.maxReferralSkips ?? 2;

  const TABS = [
    { id: "ladder", label: "Perks", icon: Award },
    { id: "book", label: "Service book", icon: Wrench },
    { id: "refer", label: "Refer", icon: Share2 },
    { id: "alerts", label: "Alerts", icon: Bell, count: notifications.length },
  ] as const;

  return (
    <div className="dx min-h-screen">
      {toastLayer}
      <div className="mx-auto max-w-[440px] px-4 pb-16 pt-5">
        {/* Header */}
        <header className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate text-[12.5px] font-medium text-faint">{shop.name}</p>
            <div className="flex items-center gap-2">
              <h1 className="truncate text-[20px] font-semibold tracking-[-0.025em]">{customer.name}</h1>
              {membership.isVip && (
                <span className="dx-badge is-brand">
                  <Crown aria-hidden /> VIP · cycle {membership.cycleCount}
                </span>
              )}
            </div>
          </div>
          <button type="button" onClick={handleLogout} className="dx-ib" aria-label="Sign out" title="Sign out">
            <LogOut aria-hidden />
          </button>
        </header>

        {/* Level */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: EASE }}
          className="dx-tile mt-4 p-5"
        >
          <div className="flex items-end justify-between">
            <div>
              <p className="text-[13px] font-medium text-faint">Your level</p>
              <p className="mt-1 text-[48px] font-semibold leading-none tracking-[-0.05em] tabular-nums">
                0{membership.currentLevel}
                <span className="text-[20px] tracking-[-0.02em] text-faint">/05</span>
              </p>
            </div>
            <div className="text-right">
              <p className="text-[13px] font-medium text-faint">Visits</p>
              <p className="mt-1 text-[22px] font-semibold tabular-nums tracking-[-0.03em]">{membership.totalVisits}</p>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-5 gap-1.5" aria-hidden>
            {[1, 2, 3, 4, 5].map((n) => {
              const done = membership.currentLevel >= n;
              return (
                <div key={n} className="grid gap-1.5">
                  <motion.span
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: 0.5, ease: EASE, delay: 0.15 + n * 0.06 }}
                    style={{ originX: 0 }}
                    className={cn(
                      "h-2 rounded-full",
                      done ? (n === 5 ? "bg-brand" : "bg-ink") : "bg-fill-hi"
                    )}
                  />
                  <span className={cn("text-[11px] font-semibold tabular-nums", done ? "text-ink" : "text-faint")}>
                    0{n}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="mt-4">
            {membership.rewardUnlocked ? (
              <p className="dx-callout is-brand">
                <Gift aria-hidden />
                <span>
                  <b>Your {discountPct}% off is ready.</b> Check in below and ask the cashier to apply it.
                </span>
              </p>
            ) : (
              <p className="text-[13.5px] text-dim">
                {toGo} more visit{toGo === 1 ? "" : "s"} to unlock{" "}
                <span className="font-semibold text-brand-soft">{discountPct}% off</span>. Refer a friend to skip a
                level.
              </p>
            )}
          </div>
        </motion.section>

        {shop.slowDayActive && (
          <p className="dx-callout is-brand mt-3">
            <Flame aria-hidden />
            <span>
              <b>{shop.slowDayLabel}.</b>{" "}
              {[
                shop.slowDayDoubleProgress && "Visits count double today",
                shop.slowDayDiscountPct && `${shop.slowDayDiscountPct}% off`,
              ]
                .filter(Boolean)
                .join(" · ")}
            </span>
          </p>
        )}

        {/* Waiting for approval */}
        <AnimatePresence initial={false}>
          {pendingCheckIns.length > 0 && (
            <motion.section
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.35, ease: EASE }}
              className="overflow-hidden"
            >
              <div className="dx-tile mt-3">
                <div className="flex items-center justify-between px-5 pb-3 pt-4">
                  <p className="flex items-center gap-2.5 text-[14px] font-semibold">
                    <span className="relative flex h-2 w-2">
                      <span className="absolute inset-0 animate-ping rounded-full bg-warn opacity-60" />
                      <span className="relative h-2 w-2 rounded-full bg-warn" />
                    </span>
                    Waiting for the cashier
                  </p>
                  <button type="button" onClick={loadPortal} className="dx-btn is-quiet is-sm">
                    <RefreshCw aria-hidden /> Refresh
                  </button>
                </div>
                <ul>
                  {pendingCheckIns.map((p) => (
                    <li key={p.id} className="flex items-center gap-3 border-t border-line px-5 py-3">
                      <Car className="h-4 w-4 shrink-0 text-faint" aria-hidden />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[14px] font-semibold">
                          {p.vehicle.make} {p.vehicle.model}
                        </p>
                        {p.requestedNote && <p className="truncate text-[13px] text-dim">{p.requestedNote}</p>}
                      </div>
                      <span className="dx-plate">{p.vehicle.plateNumber}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </motion.section>
          )}
        </AnimatePresence>

        {/* Review prompt */}
        {unreviewed && !reviewResult && (
          <form onSubmit={handleSubmitReview} className="dx-tile mt-3 p-5">
            <p className="text-[15px] font-semibold tracking-[-0.01em]">How was your last service?</p>
            <p className="mt-0.5 text-[13px] text-dim">
              {unreviewed.vehicle.plateNumber}
              {unreviewed.serviceSummary ? ` · ${unreviewed.serviceSummary}` : ""}
            </p>
            <div role="radiogroup" aria-label="Rating" className="mt-4 flex gap-1.5">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  type="button"
                  key={star}
                  role="radio"
                  aria-checked={reviewRating === star}
                  aria-label={`${star} star${star > 1 ? "s" : ""}`}
                  onClick={() => setReviewRating(star)}
                  className="grid h-11 flex-1 place-items-center rounded-xl border border-line bg-fill transition-transform active:scale-95"
                >
                  <Star
                    className={cn("h-5 w-5 transition-colors", star <= reviewRating ? "fill-brand text-brand" : "text-faint")}
                    aria-hidden
                  />
                </button>
              ))}
            </div>
            <AnimatePresence initial={false}>
              {reviewRating > 0 && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.3, ease: EASE }}
                  className="overflow-hidden"
                >
                  <textarea
                    rows={2}
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    aria-label="Comment"
                    placeholder={
                      reviewRating >= 4
                        ? "What did you like? (optional)"
                        : "Tell the manager what went wrong. Only they will see this."
                    }
                    className="dx-input mt-4"
                  />
                  <button type="submit" className="dx-btn is-solid is-block mt-3">
                    {reviewRating >= 4 ? "Send and share on Google" : "Send privately to the manager"}
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </form>
        )}

        {reviewResult && (
          <div className="dx-callout is-ok mt-3">
            <CheckCircle2 aria-hidden />
            <div className="min-w-0">
              {reviewResult.routedToGoogle ? (
                <>
                  <b>Thanks for the great rating!</b>
                  {reviewResult.googleReviewUrl && (
                    <a
                      href={reviewResult.googleReviewUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="dx-btn is-solid is-sm mt-2.5"
                    >
                      Post it on Google <ExternalLink aria-hidden />
                    </a>
                  )}
                </>
              ) : (
                <span>Thanks. Your feedback went privately to the {shop.name} manager so they can follow up.</span>
              )}
            </div>
          </div>
        )}

        {/* Check in */}
        <section className="dx-tile mt-3 p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-[15px] font-semibold tracking-[-0.01em]">Check in at the counter</h2>
            <button
              type="button"
              onClick={() => setShowAddVehicle((v) => !v)}
              aria-expanded={showAddVehicle}
              className="dx-btn is-quiet is-sm"
            >
              {showAddVehicle ? <X aria-hidden /> : <Plus aria-hidden />}
              {showAddVehicle ? "Cancel" : "Add car"}
            </button>
          </div>

          <AnimatePresence initial={false}>
            {showAddVehicle && (
              <motion.form
                onSubmit={handleAddVehicle}
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.3, ease: EASE }}
                className="overflow-hidden"
              >
                <div className="mt-4 grid grid-cols-2 gap-2.5 rounded-2xl border border-line p-3">
                  <input
                    required
                    aria-label="Number plate"
                    placeholder="Plate (CAB-1234)"
                    value={vPlate}
                    onChange={(e) => setVPlate(e.target.value.toUpperCase())}
                    className="dx-input font-semibold tracking-[0.04em]"
                  />
                  <input
                    type="number"
                    inputMode="numeric"
                    aria-label="Year"
                    placeholder="Year"
                    value={vYear}
                    onChange={(e) => setVYear(e.target.value)}
                    className="dx-input"
                  />
                  <input
                    required
                    aria-label="Make"
                    placeholder="Make (Toyota)"
                    value={vMake}
                    onChange={(e) => setVMake(e.target.value)}
                    className="dx-input"
                  />
                  <input
                    required
                    aria-label="Model"
                    placeholder="Model (Corolla)"
                    value={vModel}
                    onChange={(e) => setVModel(e.target.value)}
                    className="dx-input"
                  />
                  <input
                    type="number"
                    inputMode="numeric"
                    aria-label="Current mileage in km"
                    placeholder="Mileage (km)"
                    value={vMileage}
                    onChange={(e) => setVMileage(e.target.value)}
                    className="dx-input"
                  />
                  <input
                    aria-label="Oil type"
                    placeholder="Oil (0W-20)"
                    value={vOil}
                    onChange={(e) => setVOil(e.target.value)}
                    className="dx-input"
                  />
                  <button type="submit" className="dx-btn is-ghost col-span-2">
                    <Check aria-hidden /> Save car
                  </button>
                </div>
              </motion.form>
            )}
          </AnimatePresence>

          <form onSubmit={handleSubmitCheckIn} className="mt-4 grid gap-2.5">
            {customer.vehicles.length === 0 ? (
              <p className="dx-callout">
                <Car aria-hidden />
                <span>Add your car first, then check in.</span>
              </p>
            ) : (
              <div className="relative">
                <select
                  aria-label="Car"
                  value={selectedVehicleId}
                  onChange={(e) => setSelectedVehicleId(e.target.value)}
                  className="dx-input h-12 cursor-pointer appearance-none pr-10 font-medium"
                >
                  {customer.vehicles.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.plateNumber} · {v.make} {v.model} · {v.currentMileage.toLocaleString()} km
                    </option>
                  ))}
                </select>
                <ChevronDown
                  className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-faint"
                  aria-hidden
                />
              </div>
            )}
            <input
              type="text"
              aria-label="What do you need today?"
              value={checkInNote}
              onChange={(e) => setCheckInNote(e.target.value)}
              placeholder="What do you need? (oil change, brake check…)"
              className="dx-input h-12"
            />
            <button
              type="submit"
              disabled={checkInBusy || customer.vehicles.length === 0}
              className="dx-btn is-solid is-lg is-block mt-1"
            >
              {checkInBusy ? <Loader2 className="animate-spin" aria-hidden /> : <Nfc aria-hidden />}
              {checkInBusy ? "Sending to the cashier…" : "Check in now"}
            </button>
          </form>
        </section>

        {/* Tabs */}
        <div role="tablist" aria-label="Your account" className="mt-6 grid grid-cols-4 gap-1 rounded-full border border-line bg-tile p-1">
          {TABS.map((t) => {
            const Icon = t.icon;
            const on = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={on}
                onClick={() => setActiveTab(t.id)}
                className={cn(
                  "relative flex h-10 items-center justify-center gap-1.5 rounded-full text-[12.5px] font-semibold transition-colors",
                  on ? "text-on-solid" : "text-dim hover:text-ink"
                )}
              >
                {on && (
                  <motion.span
                    layoutId="tap-tab"
                    className="absolute inset-0 rounded-full bg-solid"
                    transition={{ type: "spring", bounce: 0.18, duration: 0.45 }}
                  />
                )}
                <Icon className="relative h-4 w-4 shrink-0" aria-hidden />
                <span className="relative hidden truncate min-[400px]:inline">
                  {t.id === "book" ? "Book" : t.label}
                </span>
                {"count" in t && t.count > 0 && !on && (
                  <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-brand" aria-label={`${t.count} new`} />
                )}
              </button>
            );
          })}
        </div>

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={activeTab}
            role="tabpanel"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22, ease: EASE }}
            className="mt-3"
          >
            {activeTab === "ladder" && (
              <ol className="dx-tile">
                {shop.levels.map((lvl, i) => {
                  const unlocked = membership.currentLevel >= lvl.level;
                  return (
                    <li
                      key={lvl.level}
                      className={cn("flex items-center gap-3.5 px-5 py-3.5", i > 0 && "border-t border-line")}
                    >
                      <LevelChip n={lvl.level} final={lvl.isFinal} done={unlocked} />
                      <div className="min-w-0 flex-1">
                        <p className="text-[14px] font-semibold">{lvl.title}</p>
                        <p className="text-[13px] text-dim">{lvl.perk}</p>
                      </div>
                      {unlocked ? (
                        <span className="dx-badge is-ok">
                          <Check aria-hidden /> Earned
                        </span>
                      ) : (
                        <Lock className="h-3.5 w-3.5 shrink-0 text-faint" aria-label="Locked" />
                      )}
                    </li>
                  );
                })}
              </ol>
            )}

            {activeTab === "book" && (
              <div className="grid gap-3">
                <section className="dx-tile">
                  <p className="px-5 pb-3 pt-4 text-[13px] font-semibold text-dim">
                    My cars · {customer.vehicles.length}
                  </p>
                  {customer.vehicles.map((v) => (
                    <div key={v.id} className="flex items-center gap-3 border-t border-line px-5 py-3">
                      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-fill">
                        <Car className="h-4 w-4 text-brand-soft" aria-hidden />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[14px] font-semibold">
                          {v.make} {v.model} {v.year || ""}
                        </p>
                        <p className="text-[12.5px] text-faint">
                          {v.currentMileage.toLocaleString()} km{v.oilType ? ` · ${v.oilType}` : ""}
                        </p>
                      </div>
                      <span className="dx-plate">{v.plateNumber}</span>
                    </div>
                  ))}
                </section>

                <p className="mt-2 px-1 text-[13px] font-semibold text-dim">
                  Service history · {serviceHistory.length}
                </p>
                {serviceHistory.length === 0 ? (
                  <div className="dx-tile px-5 py-8 text-center text-[13.5px] text-dim">
                    No services yet. Each approved visit is saved here automatically.
                  </div>
                ) : (
                  serviceHistory.map((item) => (
                    <article key={item.id} className="dx-tile p-5">
                      <div className="flex items-center justify-between gap-3">
                        <span className="font-mono text-[12.5px] font-semibold text-brand-soft">
                          {item.invoiceNumber}
                        </span>
                        <span className="text-[12.5px] text-faint">
                          {item.approvedAt ? shortDate(item.approvedAt) : ""}
                        </span>
                      </div>
                      <p className="mt-1.5 text-[14.5px] font-semibold">
                        {item.vehicle.make} {item.vehicle.model}{" "}
                        <span className="font-normal text-faint">· {item.vehicle.plateNumber}</span>
                      </p>
                      {item.serviceSummary && <p className="mt-1 text-[13.5px] text-dim">{item.serviceSummary}</p>}
                      <dl className="mt-3.5 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-line bg-line text-[12.5px]">
                        <div className="bg-tile px-3 py-2">
                          <dt className="text-faint">Mileage</dt>
                          <dd className="font-semibold tabular-nums">{item.mileage?.toLocaleString() ?? "—"} km</dd>
                        </div>
                        <div className="bg-tile px-3 py-2">
                          <dt className="text-faint">Paid</dt>
                          <dd className="font-semibold tabular-nums">{money(item.amountPaid, shop.currency)}</dd>
                        </div>
                        {item.oilUsed && (
                          <div className="col-span-2 bg-tile px-3 py-2">
                            <dt className="text-faint">Oil</dt>
                            <dd className="font-medium">{item.oilUsed}</dd>
                          </div>
                        )}
                        {item.partsReplaced && (
                          <div className="col-span-2 bg-tile px-3 py-2">
                            <dt className="text-faint">Parts</dt>
                            <dd className="font-medium">{item.partsReplaced}</dd>
                          </div>
                        )}
                      </dl>
                      {item.nextServiceDueAt && (
                        <p className="mt-3 flex items-center gap-1.5 text-[12.5px] font-medium text-brand-soft">
                          <CalendarClock className="h-3.5 w-3.5" aria-hidden />
                          Next service {shortDate(item.nextServiceDueAt)}
                          {item.nextServiceMileage ? ` or ${item.nextServiceMileage.toLocaleString()} km` : ""}
                        </p>
                      )}
                    </article>
                  ))
                )}
              </div>
            )}

            {activeTab === "refer" && (
              <div className="grid gap-3">
                <section className="dx-tile p-5">
                  <h3 className="text-[17px] font-semibold tracking-[-0.02em]">Invite a friend, skip a level</h3>
                  <p className="mt-1.5 text-[13.5px] leading-[1.55] text-dim">
                    When your friend finishes their first paid service here, you move up one level. Up to {maxSkips}{" "}
                    skips per cycle.
                  </p>

                  <div className="mt-4 flex items-center justify-between rounded-xl border border-line bg-fill px-3.5 py-3">
                    <span className="font-mono text-[15px] font-semibold tracking-[0.06em] text-brand-soft">
                      {membership.referralCode}
                    </span>
                    <span className="text-[12.5px] text-faint">
                      {membership.referralSkipsUsed}/{maxSkips} skips used
                    </span>
                  </div>

                  <div className="mt-3 grid grid-cols-2 gap-2">
                    <button type="button" onClick={copyReferralLink} className="dx-btn is-ghost">
                      <Copy aria-hidden /> Copy link
                    </button>
                    <a
                      href={`https://wa.me/?text=${encodeURIComponent(
                        `Join me at ${shop.name} on Lunex Auto! Get a digital service book and ${discountPct}% off your 5th service: ${referralShareUrl}`
                      )}`}
                      target="_blank"
                      rel="noreferrer"
                      className="dx-btn is-solid"
                    >
                      <MessageCircle aria-hidden /> WhatsApp
                    </a>
                  </div>
                </section>

                <section className="dx-tile">
                  <p className="px-5 pb-3 pt-4 text-[13px] font-semibold text-dim">
                    Your referrals · {membership.referralsSent.length}
                  </p>
                  {membership.referralsSent.length === 0 ? (
                    <p className="border-t border-line px-5 py-4 text-[13.5px] text-dim">
                      No one has joined with your link yet.
                    </p>
                  ) : (
                    membership.referralsSent.map((r) => (
                      <div key={r.id} className="flex items-center justify-between gap-3 border-t border-line px-5 py-3">
                        <span className="truncate text-[14px] font-medium">{r.refereeMembership.customer.name}</span>
                        <span
                          className={cn(
                            "dx-badge",
                            r.status === "REWARDED" ? "is-ok" : r.status === "CAPPED" ? "" : "is-warn"
                          )}
                        >
                          {r.status === "REWARDED"
                            ? "You skipped a level"
                            : r.status === "CAPPED"
                            ? "Cycle limit reached"
                            : "Waiting for first visit"}
                        </span>
                      </div>
                    ))
                  )}
                </section>
              </div>
            )}

            {activeTab === "alerts" &&
              (notifications.length === 0 ? (
                <div className="dx-tile px-5 py-8 text-center text-[13.5px] text-dim">
                  Nothing yet. Reminders and offers from {shop.name} show up here.
                </div>
              ) : (
                <ul className="dx-tile">
                  {notifications.map((n, i) => (
                    <li key={n.id} className={cn("px-5 py-4", i > 0 && "border-t border-line")}>
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-[14px] font-semibold">{n.title}</span>
                        <span className="shrink-0 text-[12px] text-faint">{timeAgo(n.createdAt)}</span>
                      </div>
                      <p className="mt-1 text-[13.5px] leading-[1.5] text-dim">{n.message}</p>
                    </li>
                  ))}
                </ul>
              ))}
          </motion.div>
        </AnimatePresence>

        <p className="pt-10 text-center text-[12px] text-faint">
          Powered by <Link href="/" className="font-semibold text-dim hover:text-ink">Lunex Auto</Link>
        </p>
      </div>
    </div>
  );
}

/** Small numbered keycap for a ladder level; 05 is the orange reward key. */
function LevelChip({ n, final, done }: { n: number; final?: boolean; done?: boolean }) {
  return (
    <span
      className={cn(
        "grid h-9 w-9 shrink-0 place-items-center rounded-[10px] border text-[13px] font-semibold tabular-nums",
        final
          ? "border-brand/60 bg-brand text-on-solid shadow-[0_2px_0_0_#7a3406]"
          : done
          ? "border-line-hi bg-solid text-on-solid shadow-[0_2px_0_0_rgba(0,0,0,0.6)]"
          : "border-line-hi bg-tile-hi text-dim shadow-[0_2px_0_0_#0e0906]"
      )}
    >
      0{n}
    </span>
  );
}
