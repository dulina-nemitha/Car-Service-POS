import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getStaffSession } from "@/lib/auth";
import { dispatchNotification } from "@/lib/notifications";

export async function POST(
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

    if (session.role !== "SUPER_ADMIN" && session.shopId !== shop.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await req.json();
    const type = String(body.type || "SERVICE_REMINDER") as
      | "SERVICE_REMINDER"
      | "LOST_CUSTOMER"
      | "SLOW_DAY_PROMO";
    const customerIds: string[] = Array.isArray(body.customerIds) ? body.customerIds : [];
    const customMessage = String(body.customMessage || "").trim();

    let targets = await prisma.shopMembership.findMany({
      where: {
        shopId: shop.id,
        ...(customerIds.length > 0 ? { customerId: { in: customerIds } } : {}),
      },
      include: { customer: true },
    });

    if (customerIds.length === 0 && type === "LOST_CUSTOMER") {
      const cutoff = Date.now() - shop.lostCustomerDays * 86400000;
      targets = targets.filter((m) => m.lastVisitAt && m.lastVisitAt.getTime() < cutoff);
    }

    const sent = [];
    for (const m of targets) {
      const remaining = Math.max(0, 5 - m.currentLevel);
      let title = "Service Reminder";
      let message = customMessage;

      if (!message) {
        if (type === "SERVICE_REMINDER") {
          title = "Vehicle Service Due Soon";
          message = `Hi ${m.customer.name}! Your vehicle is due for its next service at ${shop.name}. You're currently at Level 0${m.currentLevel} (${remaining} visits away from ${shop.level5DiscountPct}% OFF)!`;
        } else if (type === "LOST_CUSTOMER") {
          title = "We Miss You — Welcome Back Offer!";
          message = `Hi ${m.customer.name}, it's been a while since your last visit to ${shop.name}! Come in this week for a complimentary 15-point check + keep progressing from Level 0${m.currentLevel} toward ${shop.level5DiscountPct}% OFF.`;
        } else {
          title = shop.slowDayLabel || "Slow-Day Special Promo";
          message = `Hi ${m.customer.name}! ${shop.name} is running "${shop.slowDayLabel}"${
            shop.slowDayDoubleProgress ? " (2x Level Progress!)" : ""
          }${shop.slowDayDiscountPct ? ` + ${shop.slowDayDiscountPct}% OFF` : ""}. Tap our NFC board at the counter to claim!`;
        }
      } else {
        title =
          type === "LOST_CUSTOMER"
            ? "Win-Back Offer"
            : type === "SLOW_DAY_PROMO"
            ? shop.slowDayLabel
            : "Service Reminder";
      }

      const log = await dispatchNotification({
        shopId: shop.id,
        customerId: m.customerId,
        customerPhone: m.customer.phone,
        type,
        title,
        message,
      });
      sent.push(log);
    }

    return NextResponse.json({ ok: true, count: sent.length, notifications: sent });
  } catch (err) {
    console.error("campaign send error:", err);
    return NextResponse.json({ error: "Failed to send campaign." }, { status: 500 });
  }
}
