"use client";

import { Copy, Download, ExternalLink, Nfc, Printer, QrCode } from "lucide-react";
import LunexLogo from "@/components/LunexLogo";
import { Button, IconButton, PageHeader, Section, Tile } from "@/components/dash/ui";
import type { DashboardData, ShopActions } from "./types";

export default function BoardView({
  data,
  actions,
  qr,
}: {
  data: DashboardData;
  actions: ShopActions;
  qr: { tapUrl: string; qrDataUrl: string } | null;
}) {
  const { shop } = data;
  const tapUrl = qr?.tapUrl ?? "";

  return (
    <>
      <PageHeader
        title="NFC board"
        subtitle="The link customers open when they tap your counter board. Write it to the NFC tag and print the QR for phones without NFC."
        actions={
          <Button variant="solid" icon={Printer} onClick={() => window.print()} disabled={!qr}>
            Print board
          </Button>
        }
      />

      <div className="mt-2 grid items-start gap-x-8 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div>
          <Section label="Tap link">
            <Tile>
              <div className="dx-row">
                <span className="flex h-[38px] w-[38px] flex-none items-center justify-center rounded-full bg-fill text-dim">
                  <Nfc className="h-[18px] w-[18px]" aria-hidden />
                </span>
                <span className="dx-row-text">
                  <b className="truncate !font-medium">{tapUrl || "Loading…"}</b>
                  <span>Same link for every customer. It opens your shop's check-in page.</span>
                </span>
                <IconButton label="Copy link" icon={Copy} disabled={!qr} onClick={() => actions.copy(tapUrl, "Tap link")} />
                <a
                  href={tapUrl || undefined}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="dx-ib"
                  aria-label="Open customer page"
                  title="Open customer page"
                >
                  <ExternalLink aria-hidden />
                </a>
              </div>
            </Tile>
          </Section>

          <Section label="Write the NFC tag">
            <Tile>
              {[
                ["Install an NFC writer app", "For example NFC Tools on iPhone or Android."],
                ["Add a URL record", "Paste the tap link above as the record."],
                ["Hold your phone on the board", "Write the tag, then tap it once to test."],
              ].map(([title, sub], i) => (
                <div key={title} className={`dx-row ${i > 0 ? "dx-rule" : ""}`}>
                  <span className="dx-num flex h-8 w-8 flex-none items-center justify-center rounded-full bg-fill text-[12.5px] font-semibold text-dim">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="dx-row-text">
                    <b className="!text-[14.5px]">{title}</b>
                    <span>{sub}</span>
                  </span>
                </div>
              ))}
            </Tile>
          </Section>

          <Section label="QR code">
            <Tile>
              <div className="dx-row">
                <span className="flex h-[38px] w-[38px] flex-none items-center justify-center rounded-full bg-fill text-dim">
                  <QrCode className="h-[18px] w-[18px]" aria-hidden />
                </span>
                <span className="dx-row-text">
                  <b className="!text-[14.5px]">Download the QR as an image</b>
                  <span>For flyers, receipts or your own board design.</span>
                </span>
                {qr ? (
                  <a href={qr.qrDataUrl} download={`${shop.slug}-qr.png`} className="dx-btn is-quiet is-sm">
                    <Download aria-hidden />
                    PNG
                  </a>
                ) : null}
              </div>
            </Tile>
          </Section>
        </div>

        {/* Printable standee */}
        <Section label="Print preview">
          <div
            className="print-area mx-auto w-full max-w-[360px] rounded-[24px] border border-line-hi bg-[#120b07] p-7 text-center text-ink"
            style={{ printColorAdjust: "exact", WebkitPrintColorAdjust: "exact" }}
          >
            <div className="flex justify-center text-ink">
              <LunexLogo height={22} />
            </div>
            <h3 className="mt-5 text-[24px] font-bold leading-tight tracking-[-0.03em]">{shop.name}</h3>
            <p className="mt-2 text-[13.5px] font-medium text-brand-soft">Tap or scan to check in</p>

            <div className="mx-auto mt-5 flex aspect-square w-full max-w-[220px] items-center justify-center rounded-[18px] bg-white p-3">
              {qr ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={qr.qrDataUrl} alt={`QR code for ${shop.name}`} className="h-full w-full" />
              ) : (
                <span className="dx-skel h-full w-full" />
              )}
            </div>

            <div className="mt-5 grid grid-cols-5 gap-1.5" aria-hidden>
              {[1, 2, 3, 4, 5].map((n) => (
                <span
                  key={n}
                  className={`dx-num rounded-full py-1 text-[11.5px] font-semibold ${
                    n === 5 ? "bg-brand text-white" : "bg-fill text-dim"
                  }`}
                >
                  0{n}
                </span>
              ))}
            </div>
            <p className="mt-4 text-[15px] font-semibold">
              5 services, then {shop.level5DiscountPct}% off
            </p>
            <p className="mt-1 text-[12.5px] leading-relaxed text-dim">
              Refer a friend to skip a level. Your service history stays on your phone.
            </p>
          </div>
        </Section>
      </div>
    </>
  );
}
