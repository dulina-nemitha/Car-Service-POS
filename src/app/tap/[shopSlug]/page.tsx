"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useSearchParams } from "next/navigation";
import Link from "next/link";
import LunexLogo from "@/components/LunexLogo";
import {
  Award,
  Bell,
  Car,
  CheckCircle2,
  Clock,
  Copy,
  Crown,
  ExternalLink,
  Flame,
  Gift,
  LogOut,
  Plus,
  Share2,
  ShieldCheck,
  Sparkles,
  Star,
  Wrench,
} from "lucide-react";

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
  { label: "Kasun (Lvl 4)", phone: "+94771234567" },
  { label: "Nimali (Lvl 5 Reward!)", phone: "+94772345678" },
  { label: "Rohan (Lvl 2)", phone: "+94773456789" },
  { label: "Dilshan (Lvl 1)", phone: "+94774567890" },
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
    showToast(`Added ${json.vehicle.plateNumber} to your garage!`);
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
        showToast("Check-in sent to cashier! Show your name at the counter.");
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
    showToast("Referral link copied! Share it with a friend.");
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#ffb366] border-t-transparent" />
      </div>
    );
  }

  if (!data?.shop) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center p-6 text-center">
        <h1 className="text-xl font-bold text-white">Shop Not Found</h1>
        <p className="mt-2 text-sm text-zinc-400">{error || "Invalid NFC/QR link."}</p>
        <Link href="/" className="mt-4 rounded-xl bg-amber-500 px-4 py-2 text-sm font-semibold text-black">
          Back to Lunex Home
        </Link>
      </div>
    );
  }

  const { shop } = data;
  const referralShareUrl =
    typeof window !== "undefined" && data.membership
      ? `${window.location.origin}/tap/${shop.slug}?ref=${data.membership.referralCode}`
      : "";

  // UNAUTHENTICATED VIEW (NFC Tap / QR Scan Login)
  if (!data.authenticated) {
    return (
      <div className="mx-auto flex min-h-screen max-w-md flex-col justify-between px-4 py-6">
        <div>
          <div className="flex items-center justify-between">
            <Link href="/" aria-label="Lunex" className="flex items-center">
              <LunexLogo height={26} />
            </Link>
            <span className="rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-0.5 text-[11px] font-medium text-amber-300">
              NFC / QR Check-In
            </span>
          </div>

          <div className="mt-5 lunex-glass rounded-3xl p-6">
            <h1 className="text-2xl font-bold tracking-tight text-white">{shop.name}</h1>
            {shop.address && <p className="mt-1 text-xs text-zinc-400">{shop.address}</p>}

            {refCode && (
              <div className="mt-4 flex items-center gap-2 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5 text-xs text-emerald-300">
                <Gift className="h-4 w-4 shrink-0" />
                <span>
                  Invited with code <strong>{refCode}</strong>! Complete your 1st service to help your friend skip a level.
                </span>
              </div>
            )}

            {shop.slowDayActive && (
              <div className="mt-4 flex items-center gap-2 rounded-2xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-200">
                <Flame className="h-4 w-4 shrink-0 text-amber-400" />
                <span>
                  <strong>{shop.slowDayLabel}:</strong>{" "}
                  {shop.slowDayDoubleProgress ? "2× Level Progress" : ""}{" "}
                  {shop.slowDayDiscountPct ? `+ ${shop.slowDayDiscountPct}% OFF` : ""}
                </span>
              </div>
            )}

            {error && (
              <div className="mt-4 rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-300">
                {error}
              </div>
            )}

            {otpStep === "phone" ? (
              <form onSubmit={handleRequestOtp} className="mt-6 space-y-4">
                <div>
                  <label className="text-xs font-medium text-zinc-300">Mobile Number</label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+94 77 123 4567"
                    className="mt-1.5 w-full rounded-2xl border border-zinc-700 bg-zinc-900 px-4 py-3 text-base text-white placeholder-zinc-500 focus:border-amber-500 focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={authBusy}
                  className="w-full rounded-2xl bg-amber-500 py-3.5 text-sm font-bold text-zinc-950 transition hover:bg-amber-400 disabled:opacity-50"
                >
                  {authBusy ? "Sending OTP..." : "Continue with 6-Digit OTP"}
                </button>

                <div className="pt-2">
                  <p className="text-[11px] font-medium text-zinc-500 uppercase">Quick Demo Accounts:</p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {DEMO_CUSTOMERS.map((c) => (
                      <button
                        type="button"
                        key={c.phone}
                        onClick={() => setPhone(c.phone)}
                        className="rounded-lg border border-zinc-800 bg-zinc-900 px-2.5 py-1 text-[11px] text-zinc-300 hover:border-amber-500/50 hover:text-amber-300"
                      >
                        {c.label}
                      </button>
                    ))}
                  </div>
                </div>
              </form>
            ) : (
              <form onSubmit={handleVerifyOtp} className="mt-6 space-y-4">
                {devOtp && (
                  <div className="rounded-2xl border border-amber-500/40 bg-amber-500/10 p-3 text-center text-xs text-amber-200">
                    Dev Mode OTP: <strong className="font-mono text-base tracking-widest text-amber-400">{devOtp}</strong>
                  </div>
                )}

                {!isExisting && (
                  <div>
                    <label className="text-xs font-medium text-zinc-300">Your Full Name</label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Kasun Perera"
                      className="mt-1.5 w-full rounded-2xl border border-zinc-700 bg-zinc-900 px-4 py-3 text-sm text-white focus:border-amber-500 focus:outline-none"
                    />
                  </div>
                )}

                <div>
                  <label className="text-xs font-medium text-zinc-300">Enter 6-Digit OTP</label>
                  <input
                    type="text"
                    required
                    maxLength={6}
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value)}
                    className="mt-1.5 w-full rounded-2xl border border-zinc-700 bg-zinc-900 px-4 py-3 text-center font-mono text-xl tracking-[0.4em] text-white focus:border-amber-500 focus:outline-none"
                  />
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setOtpStep("phone")}
                    className="rounded-2xl border border-zinc-700 px-4 py-3 text-xs font-semibold text-zinc-300"
                  >
                    Back
                  </button>
                  <button
                    type="submit"
                    disabled={authBusy}
                    className="flex-1 rounded-2xl bg-amber-500 py-3 text-sm font-bold text-zinc-950 hover:bg-amber-400 disabled:opacity-50"
                  >
                    {authBusy ? "Verifying..." : "Verify & Open My Account"}
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* 5-Level Preview */}
          <div className="mt-5 lunex-glass rounded-3xl p-5">
            <h2 className="text-xs font-semibold tracking-wider text-zinc-400 uppercase">
              5-Service Reward Ladder
            </h2>
            <div className="mt-3 space-y-2.5">
              {shop.levels.map((lvl) => (
                <div
                  key={lvl.level}
                  className={`flex items-start gap-3 rounded-2xl border p-3 ${
                    lvl.isFinal
                      ? "border-amber-500/40 bg-amber-500/10"
                      : "border-zinc-800 bg-zinc-900/60"
                  }`}
                >
                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                      lvl.isFinal ? "bg-amber-500 text-black" : "bg-zinc-800 text-zinc-300"
                    }`}
                  >
                    {lvl.level}
                  </span>
                  <div>
                    <p className="text-xs font-bold text-white">{lvl.title}</p>
                    <p className="text-xs text-zinc-400">{lvl.perk}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // AUTHENTICATED CUSTOMER PORTAL
  const customer = data.customer!;
  const membership = data.membership!;
  const pendingCheckIns = data.pendingCheckIns || [];
  const serviceHistory = data.serviceHistory || [];
  const notifications = data.notifications || [];
  const unreviewed = data.unreviewedCheckIn;

  return (
    <div className="mx-auto min-h-screen max-w-md px-4 pb-24 pt-5">
      {toast && (
        <div className="fixed left-1/2 top-4 z-50 w-[92%] max-w-md -translate-x-1/2 rounded-2xl border border-amber-500/40 bg-zinc-900/95 px-4 py-3 text-center text-xs font-semibold text-amber-200 shadow-2xl backdrop-blur">
          {toast}
        </div>
      )}

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-[11px] font-bold tracking-widest text-amber-400 uppercase">
            {shop.name}
          </p>
          <div className="flex items-center gap-2">
            <h1 className="text-lg font-bold text-white">{customer.name}</h1>
            {membership.isVip && (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/20 px-2 py-0.5 text-[10px] font-bold text-amber-300">
                <Crown className="h-3 w-3" /> VIP Cycle #{membership.cycleCount}
              </span>
            )}
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="rounded-xl border border-zinc-800 bg-zinc-900 p-2 text-zinc-400 hover:text-white"
          title="Sign out"
        >
          <LogOut className="h-4 w-4" />
        </button>
      </div>

      {/* Hero Level Card */}
      <div className="mt-4 overflow-hidden lunex-glass rounded-3xl p-5">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-[11px] font-semibold tracking-wider text-zinc-400 uppercase">
              Current Tier
            </span>
            <div className="mt-0.5 flex items-baseline gap-2">
              <span className="text-3xl font-black text-amber-400">
                Level 0{membership.currentLevel}
              </span>
              <span className="text-xs text-zinc-400">/ 05</span>
            </div>
          </div>
          <div className="text-right">
            <span className="text-[11px] text-zinc-400">Total Visits</span>
            <p className="text-xl font-bold text-white">{membership.totalVisits}</p>
          </div>
        </div>

        {/* 5-step progress track */}
        <div className="mt-4 grid grid-cols-5 gap-2">
          {[1, 2, 3, 4, 5].map((lvl) => {
            const done = membership.currentLevel >= lvl;
            return (
              <div key={lvl} className="flex flex-col items-center gap-1.5">
                <div
                  className={`h-2.5 w-full rounded-full transition-all ${
                    done
                      ? lvl === 5
                        ? "bg-gradient-to-r from-amber-400 to-yellow-300 shadow-[0_0_12px_rgba(245,158,11,0.7)]"
                        : "bg-amber-500"
                      : "bg-zinc-800"
                  }`}
                />
                <span className={`text-[10px] font-bold ${done ? "text-amber-300" : "text-zinc-500"}`}>
                  L0{lvl}
                </span>
              </div>
            );
          })}
        </div>

        {membership.rewardUnlocked ? (
          <div className="mt-4 flex items-center gap-2.5 rounded-2xl border border-amber-400/50 bg-amber-500/20 p-3 text-xs font-semibold text-amber-200">
            <Award className="h-5 w-5 shrink-0 text-amber-400" />
            <span>
              LEVEL 05 UNLOCKED! Check in below and ask the cashier to apply your{" "}
              <strong>{shop.level5DiscountPct ?? 50}% OFF</strong> reward.
            </span>
          </div>
        ) : (
          <p className="mt-3 text-xs text-zinc-400">
            {5 - membership.currentLevel} more service{5 - membership.currentLevel === 1 ? "" : "s"}{" "}
            to unlock <strong className="text-amber-300">{shop.level5DiscountPct ?? 50}% OFF</strong>{" "}
            — or refer a friend to skip 1 level!
          </p>
        )}
      </div>

      {/* Slow-day active promo */}
      {shop.slowDayActive && (
        <div className="mt-3 flex items-center gap-2.5 rounded-2xl border border-orange-500/30 bg-orange-500/10 px-4 py-2.5 text-xs text-orange-200">
          <Flame className="h-4 w-4 shrink-0 text-orange-400" />
          <span>
            <strong>{shop.slowDayLabel}:</strong>{" "}
            {shop.slowDayDoubleProgress ? "Earn 2× Levels today!" : ""}{" "}
            {shop.slowDayDiscountPct ? `+ ${shop.slowDayDiscountPct}% OFF` : ""}
          </span>
        </div>
      )}

      {/* Pending Check-In Banner */}
      {pendingCheckIns.length > 0 && (
        <div className="mt-4 rounded-2xl border border-sky-500/40 bg-sky-500/10 p-4">
          <div className="flex items-center gap-2 text-xs font-bold text-sky-300">
            <Clock className="h-4 w-4 animate-pulse" />
            Waiting for Cashier Approval ({pendingCheckIns.length})
          </div>
          {pendingCheckIns.map((p) => (
            <div key={p.id} className="mt-2 rounded-xl bg-zinc-950/60 p-2.5 text-xs">
              <p className="font-semibold text-white">
                {p.vehicle.make} {p.vehicle.model} ({p.vehicle.plateNumber})
              </p>
              <p className="text-zinc-400">{p.requestedNote}</p>
            </div>
          ))}
          <button
            onClick={loadPortal}
            className="mt-2.5 text-[11px] font-semibold text-sky-300 underline"
          >
            Refresh status
          </button>
        </div>
      )}

      {/* Post-Service Review Prompt */}
      {unreviewed && !reviewResult && (
        <form
          onSubmit={handleSubmitReview}
          className="mt-4 rounded-3xl border border-amber-500/30 bg-[#121216] p-4"
        >
          <p className="text-xs font-bold text-amber-300">Rate Your Last Service</p>
          <p className="mt-0.5 text-[11px] text-zinc-400">
            {unreviewed.vehicle.plateNumber} — {unreviewed.serviceSummary}
          </p>
          <div className="mt-3 flex gap-2">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                type="button"
                key={star}
                onClick={() => setReviewRating(star)}
                className="p-1"
              >
                <Star
                  className={`h-7 w-7 ${
                    star <= reviewRating
                      ? "fill-amber-400 text-amber-400"
                      : "text-zinc-700"
                  }`}
                />
              </button>
            ))}
          </div>
          {reviewRating > 0 && (
            <>
              <textarea
                rows={2}
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder={
                  reviewRating >= 4
                    ? "Tell us what you loved (optional)..."
                    : "Tell the manager privately what went wrong so we can fix it..."
                }
                className="mt-3 w-full rounded-xl border border-zinc-800 bg-zinc-900 p-2.5 text-xs text-white focus:border-amber-500 focus:outline-none"
              />
              <button
                type="submit"
                className="mt-2.5 w-full rounded-xl bg-amber-500 py-2.5 text-xs font-bold text-black"
              >
                {reviewRating >= 4 ? "Submit & Share on Google" : "Send Private Feedback to Manager"}
              </button>
            </>
          )}
        </form>
      )}

      {reviewResult && (
        <div className="mt-4 rounded-2xl border border-emerald-500/40 bg-emerald-500/10 p-4 text-xs text-emerald-200">
          {reviewResult.routedToGoogle ? (
            <div className="space-y-2">
              <p className="font-bold">Thank you for the awesome rating!</p>
              {reviewResult.googleReviewUrl && (
                <a
                  href={reviewResult.googleReviewUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-3.5 py-2 font-bold text-black"
                >
                  Post on Google Reviews <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
          ) : (
            <p>
              Thank you — your private feedback was sent directly to the {shop.name} manager so they can follow up.
            </p>
          )}
        </div>
      )}

      {/* Cashier Check-In Box */}
      <div className="mt-4 lunex-glass rounded-3xl p-4">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-sm font-bold text-white">
            <ShieldCheck className="h-4 w-4 text-amber-400" /> Counter Check-In
          </h2>
          <button
            type="button"
            onClick={() => setShowAddVehicle((v) => !v)}
            className="inline-flex items-center gap-1 text-xs font-semibold text-amber-400 hover:text-amber-300"
          >
            <Plus className="h-3.5 w-3.5" /> Add Vehicle
          </button>
        </div>

        {showAddVehicle && (
          <form onSubmit={handleAddVehicle} className="mt-3 space-y-2.5 rounded-2xl border border-zinc-800 bg-zinc-950 p-3">
            <div className="grid grid-cols-2 gap-2">
              <input
                required
                placeholder="Plate (e.g. CAB-1234)"
                value={vPlate}
                onChange={(e) => setVPlate(e.target.value)}
                className="rounded-xl border border-zinc-800 bg-zinc-900 px-3 py-2 text-xs text-white uppercase"
              />
              <input
                type="number"
                placeholder="Year (2020)"
                value={vYear}
                onChange={(e) => setVYear(e.target.value)}
                className="rounded-xl border border-zinc-800 bg-zinc-900 px-3 py-2 text-xs text-white"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input
                required
                placeholder="Make (Toyota)"
                value={vMake}
                onChange={(e) => setVMake(e.target.value)}
                className="rounded-xl border border-zinc-800 bg-zinc-900 px-3 py-2 text-xs text-white"
              />
              <input
                required
                placeholder="Model (Corolla)"
                value={vModel}
                onChange={(e) => setVModel(e.target.value)}
                className="rounded-xl border border-zinc-800 bg-zinc-900 px-3 py-2 text-xs text-white"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                placeholder="Current km"
                value={vMileage}
                onChange={(e) => setVMileage(e.target.value)}
                className="rounded-xl border border-zinc-800 bg-zinc-900 px-3 py-2 text-xs text-white"
              />
              <input
                placeholder="Oil (e.g. 0W-20)"
                value={vOil}
                onChange={(e) => setVOil(e.target.value)}
                className="rounded-xl border border-zinc-800 bg-zinc-900 px-3 py-2 text-xs text-white"
              />
            </div>
            <button
              type="submit"
              className="w-full rounded-xl bg-zinc-100 py-2 text-xs font-bold text-black"
            >
              Save Vehicle
            </button>
          </form>
        )}

        <form onSubmit={handleSubmitCheckIn} className="mt-3 space-y-2.5">
          {customer.vehicles.length === 0 ? (
            <p className="text-xs text-zinc-400">Add your vehicle above to check in for service.</p>
          ) : (
            <select
              value={selectedVehicleId}
              onChange={(e) => setSelectedVehicleId(e.target.value)}
              className="w-full rounded-xl border border-zinc-700 bg-zinc-900 px-3 py-2.5 text-xs font-medium text-white focus:border-amber-500 focus:outline-none"
            >
              {customer.vehicles.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.plateNumber} — {v.make} {v.model} ({v.currentMileage.toLocaleString()} km)
                </option>
              ))}
            </select>
          )}
          <input
            type="text"
            value={checkInNote}
            onChange={(e) => setCheckInNote(e.target.value)}
            placeholder="Service note (e.g. Full oil change, brake check)"
            className="w-full rounded-xl border border-zinc-800 bg-zinc-900 px-3 py-2.5 text-xs text-white placeholder-zinc-500 focus:border-amber-500 focus:outline-none"
          />
          <button
            type="submit"
            disabled={checkInBusy || customer.vehicles.length === 0}
            className="w-full rounded-2xl bg-amber-500 py-3 text-sm font-bold text-zinc-950 transition hover:bg-amber-400 disabled:opacity-40"
          >
            {checkInBusy ? "Sending to Cashier..." : "Tap to Check In at Cashier"}
          </button>
        </form>
      </div>

      {/* Navigation Tabs */}
      <div className="mt-5 grid grid-cols-4 gap-1.5 lunex-glass rounded-2xl p-1.5">
        {[
          { id: "ladder", label: "Perks", icon: Award },
          { id: "book", label: "Book", icon: Wrench },
          { id: "refer", label: "Refer", icon: Share2 },
          { id: "alerts", label: "Alerts", icon: Bell },
        ].map((t) => {
          const Icon = t.icon;
          const active = activeTab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id as typeof activeTab)}
              className={`flex flex-col items-center gap-1 rounded-xl py-2 text-[11px] font-semibold transition ${
                active ? "bg-amber-500 text-black" : "text-zinc-400 hover:text-white"
              }`}
            >
              <Icon className="h-4 w-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <div className="mt-4">
        {activeTab === "ladder" && (
          <div className="space-y-2.5">
            {shop.levels.map((lvl) => {
              const unlocked = membership.currentLevel >= lvl.level;
              return (
                <div
                  key={lvl.level}
                  className={`flex items-start gap-3 rounded-2xl border p-3.5 ${
                    unlocked
                      ? "border-amber-500/40 bg-amber-500/10"
                      : "border-zinc-800 bg-[#121216]"
                  }`}
                >
                  <div
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                      unlocked ? "bg-amber-500 text-black" : "bg-zinc-800 text-zinc-400"
                    }`}
                  >
                    {unlocked ? <CheckCircle2 className="h-4 w-4" /> : lvl.level}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-bold text-white">{lvl.title}</p>
                      <span className="text-[10px] font-semibold uppercase text-amber-400">
                        {unlocked ? "Unlocked" : "Locked"}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-zinc-400">{lvl.perk}</p>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {activeTab === "book" && (
          <div className="space-y-3">
            <div className="rounded-2xl border border-zinc-800 bg-[#121216] p-3.5">
              <p className="text-xs font-bold text-zinc-300">My Garage ({customer.vehicles.length})</p>
              <div className="mt-2 space-y-2">
                {customer.vehicles.map((v) => (
                  <div
                    key={v.id}
                    className="flex items-center justify-between rounded-xl bg-zinc-900/80 px-3 py-2 text-xs"
                  >
                    <div className="flex items-center gap-2">
                      <Car className="h-4 w-4 text-amber-400" />
                      <div>
                        <p className="font-bold text-white">{v.plateNumber}</p>
                        <p className="text-[11px] text-zinc-400">
                          {v.make} {v.model} {v.year || ""}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-zinc-200">{v.currentMileage.toLocaleString()} km</p>
                      {v.oilType && <p className="text-[10px] text-zinc-500">{v.oilType}</p>}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <h3 className="text-xs font-bold tracking-wider text-zinc-400 uppercase">
              Digital Service History ({serviceHistory.length})
            </h3>
            {serviceHistory.length === 0 ? (
              <p className="rounded-2xl border border-zinc-800 bg-[#121216] p-4 text-xs text-zinc-500">
                No completed service records yet. Your approved visits will appear here automatically.
              </p>
            ) : (
              serviceHistory.map((item) => (
                <div
                  key={item.id}
                  className="rounded-2xl border border-zinc-800 bg-[#121216] p-4 text-xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-amber-400">{item.invoiceNumber}</span>
                    <span className="text-[11px] text-zinc-400">
                      {item.approvedAt ? new Date(item.approvedAt).toLocaleDateString() : ""}
                    </span>
                  </div>
                  <p className="mt-1 font-semibold text-white">
                    {item.vehicle.plateNumber} — {item.vehicle.make} {item.vehicle.model}
                  </p>
                  <p className="mt-1 text-zinc-300">{item.serviceSummary}</p>
                  <div className="mt-2.5 grid grid-cols-2 gap-2 rounded-xl bg-zinc-900/70 p-2.5 text-[11px] text-zinc-400">
                    <div>
                      <span className="text-zinc-500">Mileage:</span>{" "}
                      <strong className="text-zinc-200">{item.mileage?.toLocaleString()} km</strong>
                    </div>
                    <div>
                      <span className="text-zinc-500">Paid:</span>{" "}
                      <strong className="text-zinc-200">
                        {shop.currency} {(item.amountPaid || 0).toLocaleString()}
                      </strong>
                    </div>
                    {item.oilUsed && (
                      <div className="col-span-2">
                        <span className="text-zinc-500">Oil:</span> {item.oilUsed}
                      </div>
                    )}
                    {item.partsReplaced && (
                      <div className="col-span-2">
                        <span className="text-zinc-500">Parts:</span> {item.partsReplaced}
                      </div>
                    )}
                    {item.nextServiceDueAt && (
                      <div className="col-span-2 text-amber-300">
                        Next Due: {new Date(item.nextServiceDueAt).toLocaleDateString()}
                        {item.nextServiceMileage
                          ? ` or ${item.nextServiceMileage.toLocaleString()} km`
                          : ""}
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === "refer" && (
          <div className="space-y-3">
            <div className="rounded-3xl border border-amber-500/30 bg-[#121216] p-4">
              <h3 className="text-sm font-bold text-white">Invite a Friend, Skip 1 Level!</h3>
              <p className="mt-1 text-xs text-zinc-400">
                Share your personal link. As soon as your friend completes their{" "}
                <strong className="text-zinc-200">1st approved service</strong>, you automatically skip ahead 1 level (up to{" "}
                {shop.maxReferralSkips ?? 2} skips per cycle).
              </p>

              <div className="mt-3 flex items-center justify-between rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2.5">
                <span className="font-mono text-sm font-bold text-amber-400">
                  {membership.referralCode}
                </span>
                <span className="text-[11px] text-zinc-400">
                  Skips used: {membership.referralSkipsUsed} / {shop.maxReferralSkips ?? 2}
                </span>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-2">
                <button
                  onClick={copyReferralLink}
                  className="flex items-center justify-center gap-1.5 rounded-xl bg-zinc-800 py-2.5 text-xs font-bold text-white hover:bg-zinc-700"
                >
                  <Copy className="h-3.5 w-3.5" /> Copy Link
                </button>
                <a
                  href={`https://wa.me/?text=${encodeURIComponent(
                    `Join me at ${shop.name} on Lunex Auto! Get digital service records & 50% OFF on your 5th service: ${referralShareUrl}`
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-center gap-1.5 rounded-xl bg-emerald-500 py-2.5 text-xs font-bold text-black hover:bg-emerald-400"
                >
                  <Share2 className="h-3.5 w-3.5" /> WhatsApp
                </a>
              </div>
            </div>

            <div className="rounded-2xl border border-zinc-800 bg-[#121216] p-4">
              <p className="text-xs font-bold text-zinc-300">
                Your Referrals ({membership.referralsSent.length})
              </p>
              {membership.referralsSent.length === 0 ? (
                <p className="mt-2 text-xs text-zinc-500">No friends joined with your link yet.</p>
              ) : (
                <div className="mt-2.5 space-y-2">
                  {membership.referralsSent.map((r) => (
                    <div
                      key={r.id}
                      className="flex items-center justify-between rounded-xl bg-zinc-900/70 px-3 py-2 text-xs"
                    >
                      <span className="font-medium text-white">
                        {r.refereeMembership.customer.name}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          r.status === "REWARDED"
                            ? "bg-emerald-500/20 text-emerald-300"
                            : r.status === "CAPPED"
                            ? "bg-zinc-700 text-zinc-300"
                            : "bg-amber-500/20 text-amber-300"
                        }`}
                      >
                        {r.status === "REWARDED"
                          ? "Level Skipped!"
                          : r.status === "CAPPED"
                          ? "Cycle Cap Reached"
                          : "Awaiting 1st Service"}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === "alerts" && (
          <div className="space-y-2.5">
            {notifications.length === 0 ? (
              <p className="rounded-2xl border border-zinc-800 bg-[#121216] p-4 text-xs text-zinc-500">
                No notifications yet.
              </p>
            ) : (
              notifications.map((n) => (
                <div
                  key={n.id}
                  className="rounded-2xl border border-zinc-800 bg-[#121216] p-3.5 text-xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-amber-300">{n.title}</span>
                    <span className="text-[10px] text-zinc-500">
                      {new Date(n.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="mt-1 text-zinc-300">{n.message}</p>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
