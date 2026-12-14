"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import LunexLogo from "@/components/LunexLogo";
import { useRouter } from "next/navigation";
import {
  Building2,
  ExternalLink,
  LogOut,
  Plus,
  QrCode,
  Shield,
  Sparkles,
  Store,
} from "lucide-react";

interface AdminData {
  staff: { name: string; email: string; role: string };
  platformStats: {
    totalShops: number;
    activeShops: number;
    totalCustomers: number;
    totalApprovedServices: number;
    totalPlatformRevenue: number;
  };
  shops: Array<{
    id: string;
    name: string;
    slug: string;
    phone: string | null;
    address: string | null;
    currency: string;
    isActive: boolean;
    staff: Array<{ id: string; name: string; email: string; role: string }>;
    _count: { memberships: number; checkIns: number; referrals: number; reviews: number };
  }>;
}

export default function SuperAdminPage() {
  const router = useRouter();
  const [data, setData] = useState<AdminData | null>(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [currency, setCurrency] = useState("LKR");
  const [ownerName, setOwnerName] = useState("");
  const [ownerEmail, setOwnerEmail] = useState("");
  const [ownerPassword, setOwnerPassword] = useState("shop123");
  const [creating, setCreating] = useState(false);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 4000);
  };

  const loadAdmin = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/shops", { cache: "no-store" });
      if (res.status === 401 || res.status === 403) {
        setAuthError("Sign in as a Lunex Super-Admin (admin@lunex.auto / lunex123) to access this console.");
        setLoading(false);
        return;
      }
      const json = await res.json();
      setData(json);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAdmin();
  }, [loadAdmin]);

  async function handleCreateShop(e: React.FormEvent) {
    e.preventDefault();
    setCreating(true);
    try {
      const res = await fetch("/api/admin/shops", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          slug: slug || undefined,
          phone,
          address,
          currency,
          ownerName,
          ownerEmail,
          ownerPassword,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        showToast(json.error || "Failed to onboard shop.");
      } else {
        setShowCreate(false);
        setName("");
        setSlug("");
        setPhone("");
        setAddress("");
        setOwnerName("");
        setOwnerEmail("");
        await loadAdmin();
        showToast(`Onboarded ${json.shop.name}! NFC URL: /tap/${json.shop.slug}`);
      }
    } finally {
      setCreating(false);
    }
  }

  async function handleToggleActive(shopId: string, isActive: boolean) {
    await fetch(`/api/admin/shops/${shopId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !isActive }),
    });
    await loadAdmin();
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
        <Shield className="h-10 w-10 text-amber-400" />
        <h1 className="mt-3 text-xl font-bold text-white">Lunex Super-Admin Access</h1>
        <p className="mt-2 max-w-md text-sm text-zinc-400">{authError}</p>
        <Link
          href="/login"
          className="mt-5 rounded-2xl bg-amber-500 px-6 py-3 text-sm font-bold text-black"
        >
          Go to Staff Login
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto min-h-screen max-w-7xl px-4 py-6 sm:px-6">
      {toast && (
        <div className="fixed right-4 top-4 z-50 rounded-2xl border border-amber-500/40 bg-zinc-900 px-4 py-3 text-xs font-semibold text-amber-200 shadow-2xl">
          {toast}
        </div>
      )}

      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-800 pb-5">
        <div>
          <Link href="/" aria-label="Lunex" className="inline-flex items-center">
            <LunexLogo height={26} />
          </Link>
          <h1 className="mt-1 text-2xl font-bold text-white">Super-Admin Console</h1>
          <p className="text-xs text-zinc-400">
            Onboard car service businesses, manage NFC boards, and monitor SaaS growth.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowCreate((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-4 py-2.5 text-xs font-bold text-black hover:bg-amber-400"
          >
            <Plus className="h-4 w-4" /> Onboard New Shop
          </button>
          <button
            onClick={handleLogout}
            className="rounded-xl border border-zinc-800 bg-zinc-900 p-2.5 text-zinc-400 hover:text-white"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </header>

      {/* Platform KPIs */}
      <section className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { label: "Active Service Shops", value: `${data.platformStats.activeShops} / ${data.platformStats.totalShops}` },
          { label: "Registered Drivers", value: data.platformStats.totalCustomers },
          { label: "Approved Services", value: data.platformStats.totalApprovedServices },
          {
            label: "Platform GMV Tracked",
            value: `LKR ${Math.round(data.platformStats.totalPlatformRevenue).toLocaleString()}`,
          },
        ].map((k) => (
          <div key={k.label} className="lunex-glass rounded-3xl p-4">
            <p className="text-xs font-medium text-[#f0d9c2]">{k.label}</p>
            <p className="mt-1 text-2xl font-black text-[#ffb366]">{k.value}</p>
          </div>
        ))}
      </section>

      {/* Onboard New Shop Form */}
      {showCreate && (
        <form
          onSubmit={handleCreateShop}
          className="mt-6 rounded-3xl border border-amber-500/40 bg-[#121216] p-6"
        >
          <h2 className="flex items-center gap-2 text-base font-bold text-white">
            <Building2 className="h-5 w-5 text-amber-400" /> Onboard Car Service Business
          </h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 text-xs">
            <input
              required
              placeholder="Shop Name (e.g. Galle Auto Hub)"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="rounded-xl border border-zinc-700 bg-zinc-900 px-3 py-2.5 text-white"
            />
            <input
              placeholder="Custom Slug (optional, e.g. galle-auto)"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              className="rounded-xl border border-zinc-700 bg-zinc-900 px-3 py-2.5 text-white"
            />
            <input
              placeholder="Currency (LKR, USD, INR...)"
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              className="rounded-xl border border-zinc-700 bg-zinc-900 px-3 py-2.5 text-white uppercase"
            />
            <input
              placeholder="Shop Phone"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="rounded-xl border border-zinc-700 bg-zinc-900 px-3 py-2.5 text-white"
            />
            <input
              placeholder="Shop Address"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="rounded-xl border border-zinc-700 bg-zinc-900 px-3 py-2.5 text-white sm:col-span-2"
            />
            <input
              required
              placeholder="Shop Owner Name"
              value={ownerName}
              onChange={(e) => setOwnerName(e.target.value)}
              className="rounded-xl border border-zinc-700 bg-zinc-900 px-3 py-2.5 text-white"
            />
            <input
              required
              type="email"
              placeholder="Shop Owner Email"
              value={ownerEmail}
              onChange={(e) => setOwnerEmail(e.target.value)}
              className="rounded-xl border border-zinc-700 bg-zinc-900 px-3 py-2.5 text-white"
            />
            <input
              required
              placeholder="Initial Owner Password"
              value={ownerPassword}
              onChange={(e) => setOwnerPassword(e.target.value)}
              className="rounded-xl border border-zinc-700 bg-zinc-900 px-3 py-2.5 text-white"
            />
          </div>
          <div className="mt-4 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowCreate(false)}
              className="rounded-xl border border-zinc-700 px-4 py-2 text-xs font-semibold text-zinc-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={creating}
              className="rounded-xl bg-amber-500 px-5 py-2 text-xs font-bold text-black"
            >
              {creating ? "Creating..." : "Create Shop & Generate NFC Board"}
            </button>
          </div>
        </form>
      )}

      {/* Tenant Shops List */}
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {data.shops.map((s) => (
          <div
            key={s.id}
            className="lunex-glass rounded-3xl p-5"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-400">
                  <Store className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">{s.name}</h3>
                  <p className="text-xs text-zinc-400">
                    /tap/{s.slug} • {s.currency}
                  </p>
                </div>
              </div>
              <button
                onClick={() => handleToggleActive(s.id, s.isActive)}
                className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${
                  s.isActive
                    ? "bg-emerald-500/20 text-emerald-300"
                    : "bg-zinc-800 text-zinc-400"
                }`}
              >
                {s.isActive ? "ACTIVE" : "PAUSED"}
              </button>
            </div>

            {s.address && <p className="mt-2 text-xs text-zinc-500">{s.address}</p>}

            <div className="mt-4 grid grid-cols-4 gap-2 rounded-2xl bg-zinc-950/70 p-3 text-center text-xs">
              <div>
                <p className="font-bold text-white">{s._count.memberships}</p>
                <p className="text-[10px] text-zinc-500">Members</p>
              </div>
              <div>
                <p className="font-bold text-white">{s._count.checkIns}</p>
                <p className="text-[10px] text-zinc-500">Services</p>
              </div>
              <div>
                <p className="font-bold text-white">{s._count.referrals}</p>
                <p className="text-[10px] text-zinc-500">Referrals</p>
              </div>
              <div>
                <p className="font-bold text-white">{s._count.reviews}</p>
                <p className="text-[10px] text-zinc-500">Reviews</p>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              <Link
                href={`/shop/${s.slug}`}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-zinc-100 py-2 text-xs font-bold text-black hover:bg-white"
              >
                Open Shop Dashboard <ExternalLink className="h-3.5 w-3.5" />
              </Link>
              <Link
                href={`/tap/${s.slug}`}
                target="_blank"
                className="inline-flex items-center gap-1.5 rounded-xl border border-amber-500/40 bg-amber-500/10 px-3.5 py-2 text-xs font-bold text-amber-300"
              >
                <QrCode className="h-3.5 w-3.5" /> NFC Portal
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
