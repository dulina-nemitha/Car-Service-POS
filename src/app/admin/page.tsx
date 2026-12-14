"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Copy,
  ExternalLink,
  Home,
  LayoutDashboard,
  LogOut,
  MoreHorizontal,
  Plus,
  RefreshCw,
  Shield,
  Store,
  Wand2,
} from "lucide-react";
import LunexLogo from "@/components/LunexLogo";
import { Menu, Select } from "@/components/dash/menu";
import { ConfirmDialog, Sheet } from "@/components/dash/overlay";
import Shell from "@/components/dash/shell";
import { ToastProvider, useToast } from "@/components/dash/toast";
import {
  Avatar,
  Badge,
  Button,
  Empty,
  Field,
  IconButton,
  PageHeader,
  SearchInput,
  StatStrip,
  Switch,
  Tile,
} from "@/components/dash/ui";
import { cn } from "@/lib/format";

interface AdminShop {
  id: string;
  name: string;
  slug: string;
  phone: string | null;
  address: string | null;
  currency: string;
  isActive: boolean;
  staff: Array<{ id: string; name: string; email: string; role: string }>;
  _count: { memberships: number; checkIns: number; referrals: number; reviews: number };
}

interface AdminData {
  staff: { name: string; email: string; role: string };
  platformStats: {
    totalShops: number;
    activeShops: number;
    totalCustomers: number;
    totalApprovedServices: number;
    totalPlatformRevenue: number;
  };
  shops: AdminShop[];
}

type StatusFilter = "all" | "active" | "paused";

const slugify = (s: string) =>
  s
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

function makePassword() {
  const chars = "abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = new Uint32Array(12);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => chars[b % chars.length]).join("");
}

export default function AdminPage() {
  return (
    <ToastProvider>
      <AdminConsole />
    </ToastProvider>
  );
}

function AdminConsole() {
  const router = useRouter();
  const toast = useToast();
  const [data, setData] = useState<AdminData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<StatusFilter>("all");
  const [createOpen, setCreateOpen] = useState(false);
  const [pausing, setPausing] = useState<AdminShop | null>(null);
  const [pauseOpen, setPauseOpen] = useState(false);
  const [pauseBusy, setPauseBusy] = useState(false);

  const load = useCallback(
    async (manual = false) => {
      if (manual) setRefreshing(true);
      try {
        const res = await fetch("/api/admin/shops", { cache: "no-store" });
        if (res.status === 401 || res.status === 403) {
          setAuthError("Only Lunex platform admins can open this console.");
          return;
        }
        const json = await res.json();
        if (!res.ok) toast(json.error || "Couldn't load shops.", { tone: "bad" });
        else setData(json);
      } catch {
        toast("You seem to be offline.", { tone: "bad" });
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [toast]
  );

  useEffect(() => {
    load();
  }, [load]);

  const shops = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return (data?.shops ?? []).filter((s) => {
      if (status === "active" && !s.isActive) return false;
      if (status === "paused" && s.isActive) return false;
      if (!needle) return true;
      return [s.name, s.slug, s.address ?? "", ...s.staff.map((st) => st.email)].some((v) =>
        v.toLowerCase().includes(needle)
      );
    });
  }, [data, q, status]);

  async function setActive(shop: AdminShop, isActive: boolean) {
    // Flip it on screen first; put it back if the server says no.
    setData((d) => (d ? { ...d, shops: d.shops.map((s) => (s.id === shop.id ? { ...s, isActive } : s)) } : d));
    const res = await fetch(`/api/admin/shops/${shop.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive }),
    });
    if (!res.ok) {
      setData((d) =>
        d ? { ...d, shops: d.shops.map((s) => (s.id === shop.id ? { ...s, isActive: !isActive } : s)) } : d
      );
      toast("Couldn't change the shop's status.", { tone: "bad" });
      return;
    }
    toast(isActive ? `${shop.name} is live again.` : `${shop.name} is paused.`);
    load();
  }

  async function signOut() {
    await fetch("/api/auth/staff/session", { method: "POST" });
    router.push("/login");
  }

  const copy = (text: string, what: string) =>
    navigator.clipboard
      .writeText(text)
      .then(() => toast(`${what} copied.`))
      .catch(() => toast("Couldn't copy.", { tone: "bad" }));

  if (loading) {
    return (
      <div className="dx flex min-h-dvh items-center justify-center" aria-busy="true">
        <span className="dx-skel h-10 w-40" />
      </div>
    );
  }

  if (authError || !data) {
    return (
      <div className="dx flex min-h-dvh flex-col items-center justify-center p-6 text-center">
        <span className="text-ink">
          <LunexLogo height={22} />
        </span>
        <div className="dx-tile mt-8 w-full max-w-[380px] p-7">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-fill text-dim">
            <Shield className="h-5 w-5" aria-hidden />
          </span>
          <h1 className="mt-4 text-[20px] font-bold tracking-[-0.02em]">Admin sign-in needed</h1>
          <p className="mt-2 text-[14px] leading-relaxed text-dim">
            {authError || "We couldn't load the console. Try again in a moment."}
          </p>
          <Link href="/login" className="dx-btn is-solid mt-6 w-full">
            Go to sign in
          </Link>
        </div>
      </div>
    );
  }

  const stats = data.platformStats;

  return (
    <>
      <Shell
        nav={[{ id: "shops", label: "Shops", icon: Store, count: stats.totalShops }]}
        active="shops"
        onNavigate={() => {}}
        account={{
          name: "Lunex Auto",
          sub: "Platform admin",
          menu: [
            { label: "Home page", icon: Home, href: "/" },
            "separator",
            { label: "Sign out", icon: LogOut, onSelect: signOut, danger: true },
          ],
        }}
        user={{ name: data.staff.name, sub: data.staff.email, onSignOut: signOut }}
        topActions={<IconButton label="Refresh" icon={RefreshCw} spinning={refreshing} onClick={() => load(true)} />}
      >
        <PageHeader
          title="Shops"
          subtitle="Every service centre on Lunex Auto. Add a shop, open its dashboard, or pause it."
          actions={
            <Button variant="solid" icon={Plus} onClick={() => setCreateOpen(true)}>
              Add shop
            </Button>
          }
        />

        <div className="mt-7">
          <StatStrip
            items={[
              { label: "Live shops", value: `${stats.activeShops} of ${stats.totalShops}` },
              { label: "Customers", value: stats.totalCustomers.toLocaleString() },
              { label: "Approved services", value: stats.totalApprovedServices.toLocaleString() },
              {
                label: "Revenue logged",
                value: Math.round(stats.totalPlatformRevenue).toLocaleString(),
                hint: "All shops, all currencies",
              },
            ]}
          />
        </div>

        <div className="mt-8 flex flex-wrap items-center gap-2">
          <SearchInput value={q} onChange={setQ} placeholder="Search shops, links or owner emails" />
          <Select<StatusFilter>
            size="sm"
            label="Status"
            value={status}
            onChange={setStatus}
            options={[
              { value: "all", label: "All shops" },
              { value: "active", label: "Live" },
              { value: "paused", label: "Paused" },
            ]}
          />
        </div>

        <Tile className="mt-4">
          {shops.length === 0 ? (
            <Empty
              icon={Store}
              title={q || status !== "all" ? "No matches" : "No shops yet"}
              action={
                q || status !== "all" ? undefined : (
                  <Button variant="solid" icon={Plus} onClick={() => setCreateOpen(true)}>
                    Add the first shop
                  </Button>
                )
              }
            />
          ) : (
            shops.map((s, i) => {
              const owner = s.staff.find((st) => st.role === "SHOP_OWNER");
              return (
                <div key={s.id} className={cn("dx-row", i > 0 && "dx-rule", !s.isActive && "opacity-70")}>
                  <Avatar name={s.name} tone={s.isActive ? "brand" : "neutral"} />
                  <span className="dx-row-text">
                    <b className="flex items-center gap-2">
                      <span className="truncate">{s.name}</span>
                      {!s.isActive ? <Badge tone="warn">Paused</Badge> : null}
                    </b>
                    <span className="truncate">
                      /{s.slug}
                      {owner ? ` · ${owner.email}` : ""}
                    </span>
                  </span>
                  <span className="dx-num hidden gap-5 text-right text-[13px] text-dim md:flex">
                    <span>
                      <b className="block text-[14.5px] font-semibold text-ink">{s._count.memberships}</b>members
                    </span>
                    <span>
                      <b className="block text-[14.5px] font-semibold text-ink">{s._count.checkIns}</b>visits
                    </span>
                    <span>
                      <b className="block text-[14.5px] font-semibold text-ink">{s._count.reviews}</b>reviews
                    </span>
                  </span>
                  <Switch
                    label={s.isActive ? `Pause ${s.name}` : `Make ${s.name} live`}
                    checked={s.isActive}
                    onChange={(on) => {
                      if (on) setActive(s, true);
                      else {
                        setPausing(s);
                        setPauseOpen(true);
                      }
                    }}
                  />
                  <Menu
                    label={`Actions for ${s.name}`}
                    items={[
                      { label: "Open dashboard", icon: LayoutDashboard, href: `/shop/${s.slug}` },
                      { label: "Open customer page", icon: ExternalLink, href: `/tap/${s.slug}`, external: true },
                      {
                        label: "Copy tap link",
                        icon: Copy,
                        onSelect: () => copy(`${window.location.origin}/tap/${s.slug}`, "Tap link"),
                      },
                    ]}
                    trigger={(p) => <IconButton {...p} label="More actions" icon={MoreHorizontal} className="-mr-2" />}
                  />
                </div>
              );
            })
          )}
        </Tile>
      </Shell>

      <CreateShopSheet
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        onCreated={(name, slug) => {
          toast(`${name} is set up. Its customer page is /tap/${slug}.`);
          load();
        }}
      />

      <ConfirmDialog
        open={pauseOpen}
        onClose={() => setPauseOpen(false)}
        onConfirm={async () => {
          setPauseBusy(true);
          if (pausing) await setActive(pausing, false);
          setPauseBusy(false);
          setPauseOpen(false);
        }}
        busy={pauseBusy}
        tone="danger"
        title={`Pause ${pausing?.name ?? "this shop"}?`}
        body="Customers who tap its NFC board will see that the shop isn't available. You can turn it back on any time."
        confirmLabel="Pause shop"
      />
    </>
  );
}

function CreateShopSheet({
  open,
  onClose,
  onCreated,
}: {
  open: boolean;
  onClose: () => void;
  onCreated: (name: string, slug: string) => void;
}) {
  const toast = useToast();
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [currency, setCurrency] = useState("LKR");
  const [ownerName, setOwnerName] = useState("");
  const [ownerEmail, setOwnerEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open) return;
    setName("");
    setSlug("");
    setSlugTouched(false);
    setPhone("");
    setAddress("");
    setCurrency("LKR");
    setOwnerName("");
    setOwnerEmail("");
    setPassword(makePassword());
  }, [open]);

  const finalSlug = slugTouched ? slugify(slug) : slugify(name);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await fetch("/api/admin/shops", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          slug: finalSlug,
          phone,
          address,
          currency,
          ownerName,
          ownerEmail,
          ownerPassword: password,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        toast(json.error || "Couldn't add the shop.", { tone: "bad" });
        return;
      }
      onCreated(json.shop.name, json.shop.slug);
      onClose();
    } catch {
      toast("You seem to be offline.", { tone: "bad" });
    } finally {
      setBusy(false);
    }
  }

  return (
    <Sheet
      open={open}
      onClose={onClose}
      onSubmit={submit}
      title="Add a shop"
      subtitle="Creates the shop, its customer page and the owner's sign-in."
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="solid" loading={busy}>
            Add shop
          </Button>
        </>
      }
    >
      <p className="dx-label">Shop</p>
      <div className="grid grid-cols-2 gap-4">
        <Field label="Shop name" className="col-span-2">
          {(id) => (
            <input
              id={id}
              data-autofocus
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Galle Auto Hub"
              className="dx-input"
            />
          )}
        </Field>
        <Field label="Customer page link" className="col-span-2" hint="Letters, numbers and dashes. Can't be changed later.">
          {(id) => (
            <div className="relative">
              <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[14.5px] text-faint">
                /tap/
              </span>
              <input
                id={id}
                required
                value={slugTouched ? slug : finalSlug}
                onChange={(e) => {
                  setSlugTouched(true);
                  setSlug(e.target.value);
                }}
                onBlur={() => slugTouched && setSlug(slugify(slug))}
                placeholder="galle-auto-hub"
                className="dx-input pl-[52px]"
              />
            </div>
          )}
        </Field>
        <Field label="Phone">
          {(id) => (
            <input id={id} type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className="dx-input" />
          )}
        </Field>
        <Field label="Currency">
          {(id) => (
            <Select
              id={id}
              label="Currency"
              value={currency}
              onChange={setCurrency}
              options={["LKR", "USD", "INR", "AED", "GBP", "EUR", "AUD"].map((c) => ({ value: c, label: c }))}
            />
          )}
        </Field>
        <Field label="Address" className="col-span-2">
          {(id) => (
            <input id={id} value={address} onChange={(e) => setAddress(e.target.value)} className="dx-input" />
          )}
        </Field>
      </div>

      <p className="dx-label mt-7">Owner</p>
      <div className="grid grid-cols-2 gap-4">
        <Field label="Name">
          {(id) => (
            <input id={id} required value={ownerName} onChange={(e) => setOwnerName(e.target.value)} className="dx-input" />
          )}
        </Field>
        <Field label="Email">
          {(id) => (
            <input
              id={id}
              type="email"
              required
              value={ownerEmail}
              onChange={(e) => setOwnerEmail(e.target.value)}
              className="dx-input"
            />
          )}
        </Field>
        <Field
          label="Temporary password"
          className="col-span-2"
          hint="Share it with the owner privately. They sign in at /login."
        >
          {(id) => (
            <div className="flex gap-2">
              <input
                id={id}
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="off"
                spellCheck={false}
                className="dx-input dx-num"
              />
              <IconButton label="New password" icon={Wand2} onClick={() => setPassword(makePassword())} className="h-[42px] w-[42px]" />
              <IconButton
                label="Copy password"
                icon={Copy}
                onClick={() => navigator.clipboard.writeText(password).then(() => toast("Password copied."))}
                className="h-[42px] w-[42px]"
              />
            </div>
          )}
        </Field>
      </div>
    </Sheet>
  );
}
