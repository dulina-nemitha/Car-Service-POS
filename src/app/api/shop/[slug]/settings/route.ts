import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getStaffSession } from "@/lib/auth";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const session = await getStaffSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const shop = await prisma.shop.findUnique({ where: { slug } });
    if (!shop) {
      return NextResponse.json({ error: "Shop not found." }, { status: 404 });
    }

    if (
      session.role !== "SUPER_ADMIN" &&
      !(session.role === "SHOP_OWNER" && session.shopId === shop.id)
    ) {
      return NextResponse.json(
        { error: "Only Shop Owners or Lunex Super-Admins can update shop settings." },
        { status: 403 }
      );
    }

    const body = await req.json();
    const updated = await prisma.shop.update({
      where: { id: shop.id },
      data: {
        name: body.name ?? shop.name,
        phone: body.phone ?? shop.phone,
        address: body.address ?? shop.address,
        currency: body.currency ?? shop.currency,
        googleReviewUrl: body.googleReviewUrl ?? shop.googleReviewUrl,
        level1Perk: body.level1Perk ?? shop.level1Perk,
        level2Perk: body.level2Perk ?? shop.level2Perk,
        level3Perk: body.level3Perk ?? shop.level3Perk,
        level4Perk: body.level4Perk ?? shop.level4Perk,
        level5DiscountPct:
          body.level5DiscountPct !== undefined ? Number(body.level5DiscountPct) : shop.level5DiscountPct,
        level5MaxDiscount:
          body.level5MaxDiscount !== undefined
            ? body.level5MaxDiscount === "" || body.level5MaxDiscount === null
              ? null
              : Number(body.level5MaxDiscount)
            : shop.level5MaxDiscount,
        level5Scope: body.level5Scope ?? shop.level5Scope,
        maxReferralSkips:
          body.maxReferralSkips !== undefined ? Number(body.maxReferralSkips) : shop.maxReferralSkips,
        lostCustomerDays:
          body.lostCustomerDays !== undefined ? Number(body.lostCustomerDays) : shop.lostCustomerDays,
        slowDayActive:
          body.slowDayActive !== undefined ? Boolean(body.slowDayActive) : shop.slowDayActive,
        slowDayLabel: body.slowDayLabel ?? shop.slowDayLabel,
        slowDayDoubleProgress:
          body.slowDayDoubleProgress !== undefined
            ? Boolean(body.slowDayDoubleProgress)
            : shop.slowDayDoubleProgress,
        slowDayDiscountPct:
          body.slowDayDiscountPct !== undefined
            ? Number(body.slowDayDiscountPct)
            : shop.slowDayDiscountPct,
      },
    });

    return NextResponse.json({ ok: true, shop: updated });
  } catch (err) {
    console.error("update settings error:", err);
    return NextResponse.json({ error: "Failed to save settings." }, { status: 500 });
  }
}
