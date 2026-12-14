import Link from "next/link";
import { ArrowRight, Check, ShieldCheck } from "lucide-react";
import { prisma } from "@/lib/prisma";
import LunexLogo from "@/components/LunexLogo";
import HalftoneDotField from "@/components/HalftoneDotField";
import LandingNav from "@/components/landing/LandingNav";
import HeroDemo from "@/components/landing/HeroDemo";
import LadderKeys from "@/components/landing/LadderKeys";
import FeatureGrid from "@/components/landing/FeatureGrid";
import ReviewRouter from "@/components/landing/ReviewRouter";
import DemoHub, { type DemoShop } from "@/components/landing/DemoHub";
import Faq from "@/components/landing/Faq";
import { MotionRoot, Reveal, SectionHead, WindowFrame } from "@/components/landing/kit";
import { ApproveMock, OtpMock, RemindersMock, WhatsAppMock } from "@/components/landing/Mocks";

export const dynamic = "force-dynamic";

async function loadDemo() {
  const [shops, drivers, visits, pending] = await Promise.all([
    prisma.shop.findMany({
      where: { isActive: true },
      orderBy: { createdAt: "asc" },
      include: {
        _count: {
          select: { memberships: true, checkIns: { where: { status: "PENDING" } } },
        },
      },
    }),
    prisma.customer.count(),
    prisma.serviceCheckIn.count({ where: { status: "APPROVED" } }),
    prisma.serviceCheckIn.count({ where: { status: "PENDING" } }),
  ]);

  const list: DemoShop[] = shops.map((s) => ({
    name: s.name,
    slug: s.slug,
    address: s.address,
    currency: s.currency,
    slowDayActive: s.slowDayActive,
    members: s._count.memberships,
    pending: s._count.checkIns,
  }));

  return { shops: list, drivers, visits, pending };
}

const STEPS = [
  {
    n: "01",
    title: "Tap the board",
    body: "The driver taps the NFC board or scans the QR, signs in with a one-time code and picks their car.",
    mock: <OtpMock />,
  },
  {
    n: "02",
    title: "Cashier approves",
    body: "The check-in pops up on the counter screen. Invoice, amount and mileage go in one sheet.",
    mock: <ApproveMock />,
  },
  {
    n: "03",
    title: "They come back",
    body: "The visit lands in their service book, they move up a level, and a reminder goes out when it's due.",
    mock: <WhatsAppMock />,
  },
];

export default async function HomePage() {
  const demo = await loadDemo();
  const tapSlug = demo.shops[0]?.slug ?? "apex-auto";

  return (
    <MotionRoot>
      <div className="dx min-h-screen">
        <LandingNav />

        <main>
          {/* ------------------------------------------------------------ Hero */}
          <section className="relative overflow-hidden">
            <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 top-[46%] opacity-70">
              <HalftoneDotField bandTop={0.02} bandFull={0.6} />
              <div className="absolute inset-0 bg-gradient-to-b from-bg via-bg/40 to-bg" />
            </div>

            <div className="relative mx-auto max-w-[1200px] px-5 pb-28 pt-16 sm:px-8 sm:pt-24">
              <Reveal className="flex justify-center">
                <a
                  href="#demo"
                  className="group inline-flex items-center gap-2 rounded-full border border-line-hi bg-tile py-1 pl-1 pr-3 text-[13px] text-dim transition-colors hover:text-ink"
                >
                  <span className="rounded-full bg-brand px-2 py-0.5 text-[11.5px] font-semibold text-on-solid">Live</span>
                  The new shop dashboard is in the demo
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden />
                </a>
              </Reveal>

              <Reveal delay={0.05} className="mx-auto mt-8 max-w-[900px] text-center">
                <h1 className="lx-h1">
                  Tap in. Level up.
                  <br />
                  <span className="text-brand-soft">Come back.</span>
                </h1>
                <p className="lx-lead mx-auto mt-6 max-w-[620px]">
                  Lunex Auto puts an NFC board on your service counter. Drivers tap to check in, your
                  cashier approves in one click, and every visit moves them a level closer to 50% off.
                </p>
              </Reveal>

              <Reveal delay={0.12} className="mt-9 flex flex-col items-center gap-4">
                <div className="flex flex-wrap justify-center gap-3">
                  <a href="#demo" className="dx-btn is-solid h-12 px-6 text-[15px]">
                    Try the live demo <ArrowRight aria-hidden />
                  </a>
                  <Link href={`/tap/${tapSlug}`} className="dx-btn is-ghost h-12 px-6 text-[15px]">
                    Tap as a driver
                  </Link>
                </div>
                <p className="flex flex-wrap justify-center gap-x-5 gap-y-1 text-[13px] text-faint">
                  {["No app for drivers", "Cashier-verified visits", "Runs many garages"].map((t) => (
                    <span key={t} className="inline-flex items-center gap-1.5">
                      <Check className="h-3.5 w-3.5 text-brand-soft" aria-hidden /> {t}
                    </span>
                  ))}
                </p>
              </Reveal>

              <Reveal delay={0.2} y={40} className="mx-auto mt-16 max-w-[1040px]">
                <HeroDemo />
              </Reveal>
            </div>
          </section>

          {/* ------------------------------------------------------- Live stats */}
          <section aria-label="Demo numbers" className="border-y border-line">
            <div className="mx-auto grid max-w-[1200px] grid-cols-2 sm:grid-cols-4">
              {[
                { v: demo.shops.length, k: "garages live in the demo" },
                { v: demo.drivers, k: "drivers with a service book" },
                { v: demo.visits, k: "visits approved" },
                { v: demo.pending, k: "waiting at a counter now" },
              ].map((s, i) => (
                <div
                  key={s.k}
                  className={`px-5 py-7 sm:px-8 ${i % 2 ? "border-l border-line" : ""} ${i === 2 ? "border-t border-line sm:border-l sm:border-t-0" : ""} ${i === 3 ? "border-t border-line sm:border-t-0" : ""}`}
                >
                  <p className="text-[34px] font-semibold tracking-[-0.04em] tabular-nums">{s.v}</p>
                  <p className="mt-1 text-[13px] text-faint">{s.k}</p>
                </div>
              ))}
            </div>
          </section>

          {/* ------------------------------------------------------ Ladder keys */}
          <section id="ladder" className="scroll-mt-16 px-5 py-28 sm:px-8 sm:py-36">
            <SectionHead eyebrow="The reward ladder" title="Five visits." sub="One reason to come back." />
            <Reveal delay={0.1} className="mt-16">
              <LadderKeys />
            </Reveal>
          </section>

          {/* ----------------------------------------------------- How it works */}
          <section id="how" className="scroll-mt-16 border-t border-line px-5 py-28 sm:px-8">
            <div className="mx-auto max-w-[1200px]">
              <SectionHead eyebrow="How it works" title="Counter to comeback." sub="In three steps, no app." />
              <ol className="mt-16 grid gap-3 lg:grid-cols-3">
                {STEPS.map((s, i) => (
                  <Reveal as="li" key={s.n} delay={i * 0.08} className="dx-tile flex h-full flex-col p-5 sm:p-6">
                      <span className="font-mono text-[13px] font-semibold text-brand-soft">{s.n}</span>
                      <h3 className="lx-h3 mt-3 text-[20px]">{s.title}</h3>
                      <p className="mt-1.5 text-[14.5px] leading-[1.55] text-dim">{s.body}</p>
                      <div className="mt-auto pt-6">{s.mock}</div>
                  </Reveal>
                ))}
              </ol>
            </div>
          </section>

          {/* --------------------------------------------------------- Features */}
          <section id="features" className="scroll-mt-16 border-t border-line px-5 py-28 sm:px-8">
            <div className="mx-auto max-w-[1200px]">
              <SectionHead eyebrow="Features" title="Everything the counter needs." sub="Nothing it doesn't." />
              <Reveal delay={0.1} className="mt-12">
                <FeatureGrid />
              </Reveal>
            </div>
          </section>

          {/* -------------------------------------------------------- Retention */}
          <section id="retention" className="scroll-mt-16 border-t border-line px-5 py-28 sm:px-8">
            <div className="mx-auto grid max-w-[1200px] items-center gap-14 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
              <div>
                <SectionHead
                  align="left"
                  eyebrow="Retention"
                  title="Bring them back."
                  sub="Before they find another garage."
                />
                <Reveal delay={0.1}>
                  <p className="lx-lead mt-6">
                    Lunex keeps track of every car's next service, so you know who to call this week,
                    who has drifted away, and who to invite on a quiet Tuesday.
                  </p>
                  <ul className="mt-8 grid gap-5">
                    {[
                      ["Service due", "Drivers whose next service is coming up, with a reminder ready to send."],
                      ["Lost customers", "Anyone who hasn't been back in 180 days, or a limit you choose."],
                      ["Slow-day 2×", "Double progress on quiet days, plus an invite to your regulars."],
                    ].map(([t, d]) => (
                      <li key={t} className="flex gap-3.5">
                        <span className="mt-1 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-brand/15 text-brand-soft">
                          <Check className="h-3 w-3" aria-hidden />
                        </span>
                        <div>
                          <p className="text-[15px] font-semibold">{t}</p>
                          <p className="mt-0.5 text-[14px] text-dim">{d}</p>
                        </div>
                      </li>
                    ))}
                  </ul>
                </Reveal>
              </div>
              <Reveal delay={0.15}>
                <WindowFrame title="Reminders">
                  <RemindersMock />
                </WindowFrame>
              </Reveal>
            </div>

            <div className="mx-auto mt-24 grid max-w-[1200px] gap-3 lg:grid-cols-2">
              <Reveal>
                <div className="flex h-full flex-col">
                  <h3 className="lx-h3 mb-1 text-[22px]">Reviews go to the right place.</h3>
                  <p className="mb-5 text-[15px] text-dim">Pick a rating to see where it goes.</p>
                  <ReviewRouter />
                </div>
              </Reveal>
              <Reveal delay={0.08}>
                <div className="flex h-full flex-col">
                  <h3 className="lx-h3 mb-1 text-[22px]">Rewards that protect your margin.</h3>
                  <p className="mb-5 text-[15px] text-dim">Generous for drivers, hard to abuse.</p>
                  <div className="dx-tile flex-1">
                    {[
                      ["Cashier-verified", "A visit only counts once staff approve it with an invoice number."],
                      ["One check-in at a time", "Drivers can't tap twice while a visit is still waiting."],
                      ["Capped discount", "Level 05 is a percentage with a currency cap and a scope you set."],
                      ["Earned referrals", "Skips unlock after the friend's first paid visit, and are capped per cycle."],
                    ].map(([t, d], i) => (
                      <div key={t} className={`flex gap-3.5 px-5 py-4 sm:px-6 ${i ? "border-t border-line" : ""}`}>
                        <ShieldCheck className="mt-0.5 h-[18px] w-[18px] shrink-0 text-brand-soft" aria-hidden />
                        <div>
                          <p className="text-[14.5px] font-semibold">{t}</p>
                          <p className="mt-0.5 text-[13.5px] text-dim">{d}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </Reveal>
            </div>
          </section>

          {/* ------------------------------------------------------------- Demo */}
          <section id="demo" className="scroll-mt-16 border-t border-line px-5 py-28 sm:px-8">
            <div className="mx-auto max-w-[1200px]">
              <SectionHead
                eyebrow="Live demo"
                title="Take it for a spin."
                sub="Every screen, one click away."
              />
              <Reveal delay={0.05}>
                <p className="mx-auto mt-6 max-w-[560px] text-center text-[15px] text-dim">
                  The demo runs on seeded garages, drivers and visits. Open any role with one click, or
                  copy the login to try it yourself.
                </p>
              </Reveal>
              <div className="mt-14">
                <DemoHub shops={demo.shops} />
              </div>
            </div>
          </section>

          {/* -------------------------------------------------------------- FAQ */}
          <section id="faq" className="scroll-mt-16 border-t border-line px-5 py-28 sm:px-8">
            <div className="mx-auto grid max-w-[1200px] gap-12 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)]">
              <div>
                <SectionHead align="left" eyebrow="FAQ" title="Questions," sub="answered." />
                <Reveal delay={0.1}>
                  <p className="mt-6 text-[15px] text-dim">
                    Anything else? The fastest answer is to{" "}
                    <a href="#demo" className="font-semibold text-ink underline decoration-line-hi underline-offset-4 hover:decoration-ink">
                      open the demo
                    </a>
                    .
                  </p>
                </Reveal>
              </div>
              <Reveal delay={0.1}>
                <Faq />
              </Reveal>
            </div>
          </section>

          {/* -------------------------------------------------------- Final CTA */}
          <section className="relative overflow-hidden border-t border-line px-5 py-32 sm:px-8">
            <div aria-hidden className="lx-grid-bg pointer-events-none absolute inset-0" />
            <Reveal className="relative mx-auto flex max-w-[720px] flex-col items-center text-center">
              <div className="lx-key is-reward pointer-events-none h-24 w-24 p-3" aria-hidden>
                <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#1a0d05]/70">Reward</span>
                <span className="text-[40px] font-semibold leading-none tracking-[-0.04em]">05</span>
              </div>
              <h2 className="lx-h2 mt-10">
                Make the fifth visit
                <br />
                <span className="text-faint">the one they come back for.</span>
              </h2>
              <div className="mt-9 flex flex-wrap justify-center gap-3">
                <Link href="/login?demo=owner" className="dx-btn is-solid h-12 px-6 text-[15px]">
                  Open the shop dashboard <ArrowRight aria-hidden />
                </Link>
                <Link href={`/tap/${tapSlug}`} className="dx-btn is-ghost h-12 px-6 text-[15px]">
                  Tap as a driver
                </Link>
              </div>
            </Reveal>
          </section>
        </main>

        {/* ------------------------------------------------------------- Footer */}
        <footer className="border-t border-line px-5 pb-10 pt-16 sm:px-8">
          <div className="mx-auto grid max-w-[1200px] gap-12 md:grid-cols-[minmax(0,2fr)_repeat(3,minmax(0,1fr))]">
            <div>
              <LunexLogo height={28} />
              <p className="mt-4 max-w-[320px] text-[14px] leading-[1.6] text-dim">
                The NFC loyalty ladder, digital service book and retention tools for car service garages.
              </p>
            </div>
            {[
              {
                h: "Product",
                links: [
                  ["Reward ladder", "#ladder"],
                  ["How it works", "#how"],
                  ["Features", "#features"],
                  ["Retention", "#retention"],
                ],
              },
              {
                h: "Demo",
                links: [
                  ["Shop dashboard", "/login?demo=owner"],
                  ["Cashier counter", "/login?demo=cashier"],
                  ["Platform console", "/login?demo=admin"],
                  ["Driver tap page", `/tap/${tapSlug}`],
                ],
              },
              {
                h: "Staff",
                links: [
                  ["Sign in", "/login"],
                  ["FAQ", "#faq"],
                ],
              },
            ].map((col) => (
              <nav key={col.h} aria-label={col.h}>
                <p className="text-[13px] font-semibold">{col.h}</p>
                <ul className="mt-4 grid gap-2.5 text-[14px]">
                  {col.links.map(([label, href]) => (
                    <li key={label}>
                      {href.startsWith("#") ? (
                        <a href={href} className="lx-link">{label}</a>
                      ) : (
                        <Link href={href} className="lx-link">{label}</Link>
                      )}
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
          <div className="mx-auto mt-16 flex max-w-[1200px] flex-wrap items-center justify-between gap-3 border-t border-line pt-6 text-[12.5px] text-faint">
            <p>© {new Date().getFullYear()} Lunex Auto</p>
            <p>Demo data only. Nothing here is a real customer.</p>
          </div>
        </footer>
      </div>
    </MotionRoot>
  );
}
