import Link from "next/link";
import { prisma } from "@/lib/prisma";
import LunexFaqAccordion from "@/components/LunexFaqAccordion";
import LunexLogo from "@/components/LunexLogo";
import { ArrowRight, ArrowUpRight, Check, ShieldCheck } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const shops = await prisma.shop.findMany({
    where: { isActive: true },
    orderBy: { createdAt: "asc" },
  });

  const primaryShopSlug = shops[0]?.slug || "apex-auto";

  return (
    <div className="min-h-screen text-[#FBF1E6]">
      {/* Top Navigation */}
      <header className="mx-auto flex max-w-[1200px] items-center justify-between px-4 py-5 sm:px-8 sm:py-6">
        <Link href="/" aria-label="Lunex" className="flex items-center text-[#FBF1E6]">
          <LunexLogo height={30} />
        </Link>

        <nav className="flex items-center gap-2 sm:gap-3">
          <Link
            href="/login"
            className="rounded-full border border-[rgba(245,166,91,0.24)] bg-[#140B06]/90 px-4 py-2 text-[13px] font-medium text-[#FBF1E6] transition-colors duration-150 hover:border-[#F5A65B]"
          >
            Staff Login
          </Link>
          <Link
            href="/admin"
            className="rounded-full bg-[#E26A18] px-4 py-2 text-[13px] font-semibold text-[#050302] transition-colors duration-150 hover:bg-[#F5A65B]"
          >
            Super-Admin
          </Link>
        </nav>
      </header>

      <main className="mx-auto max-w-[1200px] px-4 pb-16 pt-4 sm:px-8 sm:pt-8">
        {/* Asymmetric 12-Col Hero (7 / 5 split) */}
        <section className="grid items-stretch gap-6 lg:grid-cols-12 lg:gap-8">
          {/* Left: Editorial Copy & Actions */}
          <div className="lunex-glass flex flex-col justify-between rounded-[28px] p-6 sm:p-10 lg:col-span-7">
            <div>
              <p className="text-[12px] font-semibold tracking-[0.12em] text-[#F5A65B] uppercase">
                NFC Cashier Loyalty · Digital Service Book
              </p>
              <h1 className="mt-4 text-[32px] font-bold leading-[1.08] tracking-[-0.03em] text-[#FBF1E6] sm:text-[46px]">
                Turn one-time oil changes into five-visit regulars.
              </h1>
              <p className="mt-4 max-w-xl text-[15px] leading-[1.65] text-[#C8B09A] sm:text-[16px]">
                Place a Lunex NFC and QR board at your service counter. Drivers tap to log in with
                their phone number, build a digital vehicle service history, and climb five levels
                toward 50% off their fifth service.
              </p>

              <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
                <Link
                  href={`/tap/${primaryShopSlug}`}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-[#FBF1E6] px-6 py-3 text-[14px] font-semibold text-[#050302] transition-colors duration-150 hover:bg-[#F5A65B]"
                >
                  Simulate NFC Tap <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href={`/shop/${primaryShopSlug}`}
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-[rgba(245,166,91,0.28)] bg-[#1C1009] px-6 py-3 text-[14px] font-semibold text-[#FBF1E6] transition-colors duration-150 hover:border-[#F5A65B]"
                >
                  Open Cashier Queue
                </Link>
              </div>
            </div>

            <div className="mt-7 flex flex-wrap gap-x-6 gap-y-2 border-t border-[rgba(245,166,91,0.14)] pt-5 text-[13px] text-[#C8B09A]">
              <span className="inline-flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5 text-[#E26A18]" /> No app download
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5 text-[#E26A18]" /> Cashier-verified visits
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5 text-[#E26A18]" /> Multi-shop ready
              </span>
            </div>
          </div>

          {/* Right: Concrete 5-Level Ladder Preview */}
          <div className="lunex-glass rounded-[28px] p-6 sm:p-7 lg:col-span-5">
            <div className="flex items-center justify-between border-b border-[rgba(245,166,91,0.14)] pb-4">
              <div>
                <p className="text-[11px] font-semibold tracking-[0.12em] text-[#C8B09A] uppercase">
                  Customer Ladder Preview
                </p>
                <p className="mt-0.5 text-[15px] font-semibold text-[#FBF1E6]">
                  5 Services to VIP Status
                </p>
              </div>
              <span className="rounded-full bg-[#E26A18]/20 px-3 py-1 text-[11px] font-semibold text-[#F5A65B]">
                Configurable
              </span>
            </div>

            <ol className="mt-4 space-y-2.5">
              {[
                { n: "01", title: "1st Service", perk: "Fluid top-up & cabin freshener" },
                { n: "02", title: "2nd Service", perk: "Tire pressure & battery health check" },
                { n: "03", title: "3rd Service", perk: "Interior vacuum & foam wash" },
                { n: "04", title: "4th Service", perk: "Priority bay booking lane" },
                {
                  n: "05",
                  title: "5th Service",
                  perk: "50% OFF service & VIP Cycle reset",
                  highlight: true,
                },
              ].map((step) => (
                <li
                  key={step.n}
                  className={`flex items-center gap-3.5 rounded-2xl px-3.5 py-2.5 ${
                    step.highlight
                      ? "border border-[#E26A18]/60 bg-[#E26A18]/18"
                      : "border border-[rgba(245,166,91,0.12)] bg-[#0C0603]/70"
                  }`}
                >
                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${
                      step.highlight
                        ? "bg-[#E26A18] text-[#050302]"
                        : "bg-[#1C1009] text-[#F5A65B]"
                    }`}
                  >
                    {step.n}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[13px] font-semibold text-[#FBF1E6]">{step.title}</p>
                    <p className="truncate text-[12px] text-[#C8B09A]">{step.perk}</p>
                  </div>
                </li>
              ))}
            </ol>

            <div className="mt-4 rounded-2xl border border-[rgba(245,166,91,0.16)] bg-[#1C1009]/80 px-4 py-3 text-[12px] leading-[1.5] text-[#C8B09A]">
              <strong className="text-[#F5A65B]">Friend Referral:</strong> Share a link and skip 1
              level once your friend completes their first approved service.
            </div>
          </div>
        </section>

        {/* Live Seeded Demo Shops — Structured Horizontal List */}
        <section className="mt-10">
          <div className="lunex-glass rounded-[28px] p-6 sm:p-8">
            <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
              <div>
                <p className="text-[11px] font-semibold tracking-[0.12em] text-[#F5A65B] uppercase">
                  Multi-Tenant Demo Workspace
                </p>
                <h2 className="mt-1 text-[22px] font-bold tracking-[-0.02em] text-[#FBF1E6]">
                  Test a live car service center
                </h2>
              </div>
              <p className="text-[13px] text-[#C8B09A]">
                Seeded with demo drivers, vehicles, and pending counter check-ins.
              </p>
            </div>

            <div className="mt-5 divide-y divide-[rgba(245,166,91,0.14)] border-t border-[rgba(245,166,91,0.14)]">
              {shops.map((shop) => (
                <div
                  key={shop.id}
                  className="flex flex-col justify-between gap-4 py-4 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h3 className="text-[16px] font-semibold text-[#FBF1E6]">{shop.name}</h3>
                      <span className="rounded-full border border-[rgba(245,166,91,0.22)] px-2.5 py-0.5 text-[11px] font-medium text-[#C8B09A]">
                        {shop.currency}
                      </span>
                      {shop.slowDayActive && (
                        <span className="rounded-full bg-[#E26A18]/20 px-2.5 py-0.5 text-[11px] font-semibold text-[#F5A65B]">
                          Slow-Day 2× Active
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-[13px] text-[#C8B09A]">
                      {shop.address || `/tap/${shop.slug}`}
                    </p>
                  </div>

                  <div className="flex shrink-0 flex-wrap gap-2.5">
                    <Link
                      href={`/tap/${shop.slug}`}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#FBF1E6] px-4 py-2 text-[13px] font-semibold text-[#050302] transition-colors duration-150 hover:bg-[#F5A65B]"
                    >
                      NFC Tap View <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                    <Link
                      href={`/shop/${shop.slug}`}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[rgba(245,166,91,0.28)] bg-[#1C1009] px-4 py-2 text-[13px] font-medium text-[#FBF1E6] transition-colors duration-150 hover:border-[#F5A65B]"
                    >
                      Cashier Portal
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Asymmetric Editorial Feature Architecture (Row 1: 7/5, Row 2: 5/7) */}
        <section className="mt-6 grid gap-6 lg:grid-cols-12">
          <div className="lunex-glass rounded-[28px] p-6 sm:p-8 lg:col-span-7">
            <p className="text-[11px] font-semibold tracking-[0.12em] text-[#F5A65B] uppercase">
              Counter Flow
            </p>
            <h2 className="mt-1.5 text-[22px] font-bold tracking-[-0.02em] text-[#FBF1E6]">
              Three steps from counter tap to repeat visit
            </h2>

            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              {[
                {
                  step: "Step 01",
                  title: "Tap or scan",
                  body: "Driver taps the NFC board, verifies via 6-digit OTP, and picks their car.",
                },
                {
                  step: "Step 02",
                  title: "Cashier approves",
                  body: "Staff enters invoice #, mileage, oil & parts in one quick modal.",
                },
                {
                  step: "Step 03",
                  title: "Auto-retention",
                  body: "Digital service book updates and WhatsApp reminders fire when due.",
                },
              ].map((item) => (
                <div
                  key={item.step}
                  className="rounded-2xl border border-[rgba(245,166,91,0.14)] bg-[#0C0603]/70 p-4"
                >
                  <p className="text-[11px] font-bold tracking-wider text-[#E26A18] uppercase">
                    {item.step}
                  </p>
                  <h3 className="mt-1.5 text-[15px] font-semibold text-[#FBF1E6]">{item.title}</h3>
                  <p className="mt-1 text-[13px] leading-[1.55] text-[#C8B09A]">{item.body}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="lunex-glass rounded-[28px] p-6 sm:p-8 lg:col-span-5">
            <div className="flex items-center gap-2 text-[#F5A65B]">
              <ShieldCheck className="h-4 w-4" />
              <p className="text-[11px] font-semibold tracking-[0.12em] uppercase">
                Margin Protection
              </p>
            </div>
            <h2 className="mt-1.5 text-[22px] font-bold tracking-[-0.02em] text-[#FBF1E6]">
              Built to stop loyalty abuse
            </h2>

            <ul className="mt-5 space-y-3 text-[14px] text-[#C8B09A]">
              <li className="flex items-start gap-2.5">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#E26A18]" />
                <span>Duplicate counter taps are blocked until the cashier approves or rejects.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#E26A18]" />
                <span>
                  Referral level-skips unlock only after the referred friend pays for their first
                  service, capped per cycle.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#E26A18]" />
                <span>
                  Owners set a maximum currency cap and labor-only scope on the Level 05 discount.
                </span>
              </li>
            </ul>
          </div>

          <div className="lunex-glass rounded-[28px] p-6 sm:p-8 lg:col-span-5">
            <p className="text-[11px] font-semibold tracking-[0.12em] text-[#F5A65B] uppercase">
              Reputation Guard
            </p>
            <h2 className="mt-1.5 text-[22px] font-bold tracking-[-0.02em] text-[#FBF1E6]">
              Route feedback before it goes public
            </h2>
            <div className="mt-5 space-y-3">
              <div className="rounded-2xl border border-emerald-500/25 bg-emerald-500/10 p-4">
                <p className="text-[13px] font-semibold text-emerald-200">4–5 Star Visits</p>
                <p className="mt-1 text-[13px] text-[#C8B09A]">
                  Directs happy customers straight to your shop’s Google Review page.
                </p>
              </div>
              <div className="rounded-2xl border border-[#E26A18]/35 bg-[#E26A18]/12 p-4">
                <p className="text-[13px] font-semibold text-[#F5A65B]">1–3 Star Visits</p>
                <p className="mt-1 text-[13px] text-[#C8B09A]">
                  Opens a private feedback form delivered straight to the garage manager’s inbox.
                </p>
              </div>
            </div>
          </div>

          <div className="lunex-glass rounded-[28px] p-6 sm:p-8 lg:col-span-7">
            <p className="text-[11px] font-semibold tracking-[0.12em] text-[#F5A65B] uppercase">
              Digital Service Book &amp; Campaigns
            </p>
            <h2 className="mt-1.5 text-[22px] font-bold tracking-[-0.02em] text-[#FBF1E6]">
              Keep every car’s history and bring back lapsed drivers
            </h2>
            <p className="mt-2 text-[14px] leading-[1.6] text-[#C8B09A]">
              Drivers keep a clean multi-vehicle log that helps resale value, while owners get
              automatic due-soon reminders, 180-day lost-customer alerts, and slow-day promos with
              WhatsApp click-to-send.
            </p>

            <div className="mt-5 rounded-2xl border border-[rgba(245,166,91,0.16)] bg-[#0C0603]/80 p-4 text-[13px]">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[rgba(245,166,91,0.12)] pb-3">
                <span className="font-semibold text-[#FBF1E6]">
                  Toyota Corolla Axio · CAB-4821
                </span>
                <span className="font-mono text-[12px] text-[#F5A65B]">INV-2026-0142</span>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-3 text-[12px] sm:grid-cols-3">
                <div>
                  <p className="text-[#C8B09A]">Mileage</p>
                  <p className="mt-0.5 font-semibold text-[#FBF1E6]">63,000 km</p>
                </div>
                <div>
                  <p className="text-[#C8B09A]">Oil Grade</p>
                  <p className="mt-0.5 font-semibold text-[#FBF1E6]">0W-20 Full Synthetic</p>
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <p className="text-[#C8B09A]">Next Service Due</p>
                  <p className="mt-0.5 font-semibold text-[#F5A65B]">68,000 km / 4 mo</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Closing FAQ + Footer */}
        <section className="mt-20 flex flex-col items-center">
          <h2 className="lunex-glass rounded-full px-7 py-2.5 text-center text-[26px] font-bold tracking-[-0.025em] text-[#FBF1E6] sm:text-[36px]">
            Questions, answered
          </h2>

          <div className="mt-6 flex w-full justify-center">
            <LunexFaqAccordion />
          </div>

          <footer className="lunex-footer-glass mt-16 grid w-full grid-cols-1 gap-10 rounded-[28px] px-6 py-8 lg:grid-cols-[1fr_auto] lg:px-14 lg:py-11">
            <div>
              <Link href="/" aria-label="Lunex" className="inline-flex items-center text-[#FBF1E6]">
                <LunexLogo height={36} />
              </Link>

              <p className="mt-5 max-w-[420px] text-[15px] leading-[1.6] text-[#C8B09A]">
                The NFC &amp; QR loyalty ladder, digital service book, and automated retention
                platform built for modern car service businesses.
              </p>

              <nav className="mt-6 flex gap-3" aria-label="Social">
                <a
                  href="#"
                  aria-label="LinkedIn"
                  className="grid h-9 w-9 place-items-center rounded-full border border-[rgba(245,166,91,0.2)] bg-[#0C0603]/60 p-2 text-[#FBF1E6] transition-colors duration-150 hover:border-[#F5A65B]"
                >
                  <svg
                    viewBox="0 0 24 24"
                    className="h-full w-full fill-none stroke-current stroke-[1.5]"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <rect x="3" y="3" width="18" height="18" rx="3" />
                    <path d="M8 10v6M8 7.5v.01M12 16v-3.5a2 2 0 0 1 4 0V16M12 10v6" />
                  </svg>
                </a>
                <a
                  href="#"
                  aria-label="X"
                  className="grid h-9 w-9 place-items-center rounded-full border border-[rgba(245,166,91,0.2)] bg-[#0C0603]/60 p-2 text-[#FBF1E6] transition-colors duration-150 hover:border-[#F5A65B]"
                >
                  <svg
                    viewBox="0 0 24 24"
                    className="h-full w-full fill-none stroke-current stroke-[1.5]"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M4 4l16 16M20 4L4 20" />
                  </svg>
                </a>
                <a
                  href="#"
                  aria-label="Instagram"
                  className="grid h-9 w-9 place-items-center rounded-full border border-[rgba(245,166,91,0.2)] bg-[#0C0603]/60 p-2 text-[#FBF1E6] transition-colors duration-150 hover:border-[#F5A65B]"
                >
                  <svg
                    viewBox="0 0 24 24"
                    className="h-full w-full fill-none stroke-current stroke-[1.5]"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <rect x="3" y="3" width="18" height="18" rx="5" />
                    <circle cx="12" cy="12" r="4" />
                    <path d="M17 7v.01" />
                  </svg>
                </a>
                <a
                  href="#"
                  aria-label="YouTube"
                  className="grid h-9 w-9 place-items-center rounded-full border border-[rgba(245,166,91,0.2)] bg-[#0C0603]/60 p-2 text-[#FBF1E6] transition-colors duration-150 hover:border-[#F5A65B]"
                >
                  <svg
                    viewBox="0 0 24 24"
                    className="h-full w-full fill-none stroke-current stroke-[1.5]"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <rect x="3" y="5" width="18" height="14" rx="4" />
                    <path d="M10 9.5v5l4.5-2.5Z" />
                  </svg>
                </a>
              </nav>

              <p className="mt-7 text-[13px] text-[#C8B09A]">
                © Lunex Auto 2026 · All rights reserved
              </p>
            </div>

            <div className="grid grid-cols-2 gap-x-6 gap-y-6 lg:grid-cols-[repeat(3,176px)] lg:gap-4">
              <div>
                <h3 className="mb-3.5 text-[14px] font-semibold text-[#FBF1E6]">Platform</h3>
                <ul className="space-y-2.5 text-[14px] text-[#C8B09A]">
                  <li>
                    <Link href="/tap/apex-auto" className="transition-colors hover:text-[#FBF1E6]">
                      NFC Tap Portal
                    </Link>
                  </li>
                  <li>
                    <Link href="/shop/apex-auto" className="transition-colors hover:text-[#FBF1E6]">
                      Cashier Terminal
                    </Link>
                  </li>
                  <li>
                    <Link href="/admin" className="transition-colors hover:text-[#FBF1E6]">
                      Super-Admin
                    </Link>
                  </li>
                  <li>
                    <Link href="/login" className="transition-colors hover:text-[#FBF1E6]">
                      Staff Login
                    </Link>
                  </li>
                </ul>
              </div>

              <div>
                <h3 className="mb-3.5 text-[14px] font-semibold text-[#FBF1E6]">For Garages</h3>
                <ul className="space-y-2.5 text-[14px] text-[#C8B09A]">
                  <li>
                    <a href="#" className="transition-colors hover:text-[#FBF1E6]">
                      NFC Cashier Boards
                    </a>
                  </li>
                  <li>
                    <a href="#" className="transition-colors hover:text-[#FBF1E6]">
                      5-Level Rewards
                    </a>
                  </li>
                  <li>
                    <a href="#" className="transition-colors hover:text-[#FBF1E6]">
                      Referral Skips
                    </a>
                  </li>
                  <li>
                    <a href="#" className="transition-colors hover:text-[#FBF1E6]">
                      Review Routing
                    </a>
                  </li>
                </ul>
              </div>

              <div className="col-span-2 lg:col-span-1">
                <h3 className="mb-3.5 text-[14px] font-semibold text-[#FBF1E6]">Company</h3>
                <ul className="grid grid-cols-2 gap-y-2.5 text-[14px] text-[#C8B09A] lg:grid-cols-1">
                  <li>
                    <a href="#" className="transition-colors hover:text-[#FBF1E6]">
                      About Lunex
                    </a>
                  </li>
                  <li>
                    <a href="#" className="transition-colors hover:text-[#FBF1E6]">
                      Partner Garages
                    </a>
                  </li>
                  <li>
                    <a href="#" className="transition-colors hover:text-[#FBF1E6]">
                      Privacy
                    </a>
                  </li>
                  <li>
                    <a href="#" className="transition-colors hover:text-[#FBF1E6]">
                      Terms
                    </a>
                  </li>
                </ul>
              </div>
            </div>
          </footer>
        </section>
      </main>
    </div>
  );
}
