import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { generateReferralCode, getCustomerSession } from "@/lib/auth";
import { getShopLevels } from "@/lib/loyalty";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const shopSlug = searchParams.get("shopSlug");
    const referralCodeParam = searchParams.get("ref")?.trim().toUpperCase() || null;

    if (!shopSlug) {
      return NextResponse.json({ error: "Missing shopSlug" }, { status: 400 });
    }

    const shop = await prisma.shop.findUnique({ where: { slug: shopSlug } });
    if (!shop || !shop.isActive) {
      return NextResponse.json({ error: "Shop not found or inactive" }, { status: 404 });
    }

    const session = await getCustomerSession();
    if (!session) {
      return NextResponse.json({
        authenticated: false,
        shop: {
          id: shop.id,
          name: shop.name,
          slug: shop.slug,
          phone: shop.phone,
          address: shop.address,
          currency: shop.currency,
          accentColor: shop.accentColor,
          slowDayActive: shop.slowDayActive,
          slowDayLabel: shop.slowDayLabel,
          slowDayDoubleProgress: shop.slowDayDoubleProgress,
          slowDayDiscountPct: shop.slowDayDiscountPct,
          levels: getShopLevels(shop),
        },
      });
    }

    const customer = await prisma.customer.findUnique({
      where: { id: session.customerId },
      include: {
        vehicles: { orderBy: { createdAt: "desc" } },
      },
    });

    if (!customer) {
      return NextResponse.json({ authenticated: false, shop });
    }

    let membership = await prisma.shopMembership.findUnique({
      where: { shopId_customerId: { shopId: shop.id, customerId: customer.id } },
      include: {
        referralsSent: {
          include: {
            refereeMembership: {
              include: { customer: { select: { name: true, phone: true } } },
            },
          },
          orderBy: { createdAt: "desc" },
        },
      },
    });

    if (!membership) {
      membership = await prisma.shopMembership.create({
        data: {
          shopId: shop.id,
          customerId: customer.id,
          referralCode: generateReferralCode(shop.slug),
        },
        include: {
          referralsSent: {
            include: {
              refereeMembership: {
                include: { customer: { select: { name: true, phone: true } } },
              },
            },
          },
        },
      });

      if (referralCodeParam) {
        const referrer = await prisma.shopMembership.findUnique({
          where: { referralCode: referralCodeParam },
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

    const checkIns = await prisma.serviceCheckIn.findMany({
      where: { shopId: shop.id, customerId: customer.id },
      include: {
        vehicle: true,
        review: true,
      },
      orderBy: { createdAt: "desc" },
    });

    const notifications = await prisma.notificationLog.findMany({
      where: { shopId: shop.id, customerId: customer.id },
      orderBy: { createdAt: "desc" },
      take: 20,
    });

    const pendingCheckIns = checkIns.filter((c) => c.status === "PENDING");
    const serviceHistory = checkIns.filter((c) => c.status === "APPROVED");
    const unreviewedCheckIn = serviceHistory.find((c) => !c.review) ?? null;

    return NextResponse.json({
      authenticated: true,
      shop: {
        ...shop,
        levels: getShopLevels(shop),
      },
      customer: {
        id: customer.id,
        name: customer.name,
        phone: customer.phone,
        vehicles: customer.vehicles,
      },
      membership,
      pendingCheckIns,
      serviceHistory,
      unreviewedCheckIn,
      notifications,
    });
  } catch (err) {
    console.error("customer portal GET error:", err);
    return NextResponse.json({ error: "Failed to load portal" }, { status: 500 });
  }
}
