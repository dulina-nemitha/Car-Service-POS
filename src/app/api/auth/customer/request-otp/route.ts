import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { normalizePhone } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const rawPhone = String(body.phone || "").trim();
    if (!rawPhone || rawPhone.replace(/\D/g, "").length < 7) {
      return NextResponse.json({ error: "Please enter a valid mobile number." }, { status: 400 });
    }

    const phone = normalizePhone(rawPhone);
    const code = String(Math.floor(100000 + Math.random() * 900000));
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

    await prisma.otpCode.create({
      data: { phone, code, expiresAt },
    });

    const existingCustomer = await prisma.customer.findUnique({ where: { phone } });

    return NextResponse.json({
      ok: true,
      phone,
      isExistingCustomer: Boolean(existingCustomer),
      existingName: existingCustomer?.name ?? null,
      // Returned in dev/demo mode so OTP login works smoothly without paid SMS keys
      devOtp: code,
    });
  } catch (err) {
    console.error("request-otp error:", err);
    return NextResponse.json({ error: "Failed to generate OTP." }, { status: 500 });
  }
}
