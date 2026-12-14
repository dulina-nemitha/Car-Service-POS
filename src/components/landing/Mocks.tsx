import { BellRing, Check, MessageCircle, Send, Wifi } from "lucide-react";
import { cn } from "@/lib/format";

/* Small static product fragments for the "How it works" and retention sections. */

export function OtpMock() {
  return (
    <div className="rounded-2xl border border-line bg-bg p-4">
      <div className="flex items-center gap-2 text-[12px] text-faint">
        <Wifi className="h-3.5 w-3.5 rotate-90 text-brand-soft" aria-hidden /> Tapped the counter board
      </div>
      <p className="mt-3 text-[13px] font-semibold">Enter the code sent to +94 77 ••• 4567</p>
      <div className="mt-3 grid grid-cols-6 gap-1.5">
        {["4", "8", "1", "9", "", ""].map((d, i) => (
          <span
            key={i}
            className={cn(
              "grid h-10 place-items-center rounded-lg border text-[16px] font-semibold tabular-nums",
              i === 4 ? "border-ink" : "border-line",
              d ? "bg-fill" : "bg-transparent"
            )}
          >
            {d}
          </span>
        ))}
      </div>
    </div>
  );
}

export function ApproveMock() {
  return (
    <div className="rounded-2xl border border-line bg-bg p-4">
      <div className="flex items-center justify-between">
        <p className="text-[13px] font-semibold">Approve visit · Kasun</p>
        <span className="dx-badge">CAB-4821</span>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2">
        {[
          ["Invoice", "INV-0142"],
          ["Amount", "LKR 18,500"],
          ["Mileage", "63,000 km"],
          ["Next service", "In 4 months"],
        ].map(([k, v]) => (
          <div key={k} className="rounded-lg border border-line px-2.5 py-1.5">
            <p className="text-[10.5px] text-faint">{k}</p>
            <p className="text-[12.5px] font-medium">{v}</p>
          </div>
        ))}
      </div>
      <div className="mt-3 flex items-center justify-between rounded-lg bg-fill px-2.5 py-2 text-[12px]">
        <span className="text-dim">Level 03 → 04</span>
        <span className="inline-flex items-center gap-1 rounded-full bg-solid px-2.5 py-0.5 text-[11.5px] font-semibold text-on-solid">
          <Check className="h-3 w-3" aria-hidden /> Approve
        </span>
      </div>
    </div>
  );
}

export function WhatsAppMock() {
  return (
    <div className="rounded-2xl border border-line bg-bg p-4">
      <div className="flex items-center gap-2 text-[12px] text-faint">
        <MessageCircle className="h-3.5 w-3.5 text-ok" aria-hidden /> WhatsApp · 4 months later
      </div>
      <div className="mt-3 max-w-[92%] rounded-2xl rounded-tl-md bg-[#1d2b22] px-3 py-2.5 text-[12.5px] leading-snug text-[#e6f4ea]">
        Hi Kasun, your Toyota Axio is due for its next service at Apex Auto. You're one visit from Level 05:
        50% off. Book a slot?
      </div>
      <p className="mt-2 text-[11px] text-faint">Written for you; send in one tap</p>
    </div>
  );
}

const ROWS = [
  { name: "Kasun Perera", car: "Toyota Axio", tag: "Due in 3 days", tone: "warn" },
  { name: "Rohan Silva", car: "Honda Fit", tag: "Overdue 9 days", tone: "bad" },
  { name: "Dilshan Jayawardena", car: "Suzuki Swift", tag: "Away 214 days", tone: "" },
  { name: "Nimali Fernando", car: "Honda Vezel", tag: "Reward ready", tone: "brand" },
];

export function RemindersMock() {
  return (
    <div className="p-4 sm:p-5">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-[16px] font-semibold tracking-[-0.02em]">Reminders</p>
          <p className="text-[11.5px] text-faint">4 drivers to contact this week</p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-solid px-3 py-1 text-[12px] font-semibold text-on-solid">
          <BellRing className="h-3.5 w-3.5" aria-hidden /> Send all
        </span>
      </div>
      <ul className="mt-4 overflow-hidden rounded-xl border border-line bg-tile">
        {ROWS.map((r, i) => (
          <li key={r.name} className={cn("flex items-center gap-3 px-3.5 py-3", i > 0 && "border-t border-line")}>
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-fill-hi text-[11px] font-semibold">
              {r.name
                .split(" ")
                .map((w) => w[0])
                .join("")}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-semibold">{r.name}</p>
              <p className="truncate text-[11.5px] text-faint">{r.car}</p>
            </div>
            <span className={cn("dx-badge hidden sm:inline-flex", r.tone && `is-${r.tone}`)}>{r.tag}</span>
            <span className="grid h-8 w-8 place-items-center rounded-full border border-line text-dim">
              <Send className="h-3.5 w-3.5" aria-hidden />
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
