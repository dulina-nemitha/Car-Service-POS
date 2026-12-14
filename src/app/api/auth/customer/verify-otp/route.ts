import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  CUSTOMER_COOKIE,
  generateReferralCode,
  normalizePhone,
  signCustomerToken,
} from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const phone = normalizePhone(String(body.phone || ""));
    const code = String(body.code || "").trim();
    const nameInput = String(body.name || "").trim();
    const shopSlug = body.shopSlug ? String(body.shopSlug).trim() : null;
    const referralCode = body.referralCode ? String(body.referralCode).trim().toUpperCase() : null;

    const otp = await prisma.otpCode.findFirst({
      where: {
        phone,
        code,
        used: false,
        expiresAt: { gt: new Date() },
      },
      orderBy: { createdAt: "desc" },
    });

    if (!otp) {
      return NextResponse.json({ error: "Invalid or expired OTP code." }, { status: 400 });
    }

    await prisma.otpCode.update({ where: { id: otp.id }, data: { used: true } });

    let customer = await prisma.customer.findUnique({ where: { phone } });
    if (!customer) {
      if (!nameInput) {
        return NextResponse.json(
          { error: "Please enter your name to create your Lunex account." },
          { status: 400 }
        );
      }
      customer = await prisma.customer.create({
        data: { phone, name: nameInput },
      });
    } else if (nameInput && nameInput !== customer.name) {
      customer = await prisma.customer.update({
        where: { id: customer.id },
        data: { name: nameInput },
      });
    }

    // Ensure shop membership & attach referral if applicable
    if (shopSlug) {
      const shop = await prisma.shop.findUnique({ where: { slug: shopSlug } });
      if (shop) {
        let membership = await prisma.shopMembership.findUnique({
          where: { shopId_customerId: { shopId: shop.id, customerId: customer.id } },
        });

        if (!membership) {
          membership = await prisma.shopMembership.create({
            data: {
              shopId: shop.id,
              customerId: customer.id,
              referralCode: generateReferralCode(shop.slug),
            },
          });

          if (referralCode) {
            const referrer = await prisma.shopMembership.findUnique({
              where: { referralCode },
            });
            if (referrer && referrer.shopId === shop.id && referrer.id !== membership.id) {
              await prisma.referral.create({
                data: {
                  shopId: shop.id,
                  referrerMembershipId: referrer.id,
                  refereeMembershipId: membership.id,
                  status: "PENDING",
                },
              });
            }
          }
        }
      }
    }

    const token = await signCustomerToken({
      customerId: customer.id,
      phone: customer.phone,
      name: customer.name,
    });

    const res = NextResponse.json({ ok: true, customer });
    res.cookies.set(CUSTOMER_COOKIE, token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });
    return res;
  } catch (err) {
    console.error("verify-otp error:", err);
    return NextResponse.json({ error: "Verification failed." }, { status: 500 });
  }
}
