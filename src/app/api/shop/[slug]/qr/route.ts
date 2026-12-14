import { NextResponse } from "next/server";
import QRCode from "qrcode";

export async function GET(
  req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const url = new URL(req.url);
    const ref = url.searchParams.get("ref");
    const origin = url.origin || process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    const tapUrl = `${origin}/tap/${slug}${ref ? `?ref=${encodeURIComponent(ref)}` : ""}`;

    const qrDataUrl = await QRCode.toDataURL(tapUrl, {
      width: 420,
      margin: 2,
      color: {
        dark: "#09090b",
        light: "#ffffff",
      },
    });

    return NextResponse.json({ tapUrl, qrDataUrl });
  } catch (err) {
    console.error("QR generation error:", err);
    return NextResponse.json({ error: "Failed to generate QR code." }, { status: 500 });
  }
}
