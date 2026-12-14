import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getStaffSession } from "@/lib/auth";
import { computeLevelAdvance } from "@/lib/loyalty";
import { dispatchNotification } from "@/lib/notifications";

export async function POST(
  req: Request,
  context: { params: Promise<{ slug: string; id: string }> }
) {
  try {
    const { slug, id } = await context.params;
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

    const checkIn = await prisma.serviceCheckIn.findFirst({
      where: { id, shopId: shop.id, status: "PENDING" },
      include: {
        membership: true,
        customer: true,
        vehicle: true,
      },
    });

    if (!checkIn) {
      return NextResponse.json({ error: "Pending check-in not found." }, { status: 404 });
    }

    const body = await req.json();
    const invoiceNumber = String(body.invoiceNumber || "").trim();
    const mileage = body.mileage ? Number(body.mileage) : checkIn.vehicle.currentMileage;
    const serviceSummary = String(body.serviceSummary || "").trim();
    const oilUsed = String(body.oilUsed || "").trim() || null;
    const partsReplaced = String(body.partsReplaced || "").trim() || null;
    const amountPaid = body.amountPaid !== undefined && body.amountPaid !== "" ? Number(body.amountPaid) : 0;
    const discountApplied = body.discountApplied ? Number(body.discountApplied) : 0;
    const redeemLevel5 = Boolean(body.redeemLevel5) && checkIn.membership.rewardUnlocked;
    const applySlowDayDouble = Boolean(body.applySlowDayDouble) && shop.slowDayActive && shop.slowDayDoubleProgress;
    const nextServiceMonths = body.nextServiceMonths ? Number(body.nextServiceMonths) : 4;
    const nextServiceDueAt = body.nextServiceDueAt
      ? new Date(body.nextServiceDueAt)
      : new Date(Date.now() + nextServiceMonths * 30 * 86400000);
    const nextServiceMileage = body.nextServiceMileage
      ? Number(body.nextServiceMileage)
      : mileage + 5000;

    if (!invoiceNumber || !serviceSummary) {
      return NextResponse.json(
        { error: "Invoice number and service summary are required." },
        { status: 400 }
      );
    }

    const levelsAwarded = redeemLevel5 ? 0 : applySlowDayDouble ? 2 : 1;
    const nextMembershipState = computeLevelAdvance(
      checkIn.membership,
      levelsAwarded,
      redeemLevel5
    );

    const isFirstApprovedVisit = checkIn.membership.totalVisits === 0;

    // Update Check-In, Vehicle, and Membership
    const [updatedCheckIn, updatedMembership] = await prisma.$transaction([
      prisma.serviceCheckIn.update({
        where: { id: checkIn.id },
        data: {
          status: "APPROVED",
          invoiceNumber,
          mileage,
          serviceSummary,
          oilUsed,
          partsReplaced,
          amountPaid,
          discountApplied,
          redeemedLevel5Reward: redeemLevel5,
          levelsAwarded,
          nextServiceDueAt,
          nextServiceMileage,
          approvedById: session.staffId,
          approvedAt: new Date(),
        },
      }),
      prisma.shopMembership.update({
        where: { id: checkIn.membershipId },
        data: {
          ...nextMembershipState,
          totalVisits: { increment: 1 },
          lastVisitAt: new Date(),
        },
      }),
      prisma.vehicle.update({
        where: { id: checkIn.vehicleId },
        data: {
          currentMileage: Math.max(checkIn.vehicle.currentMileage, mileage),
          ...(oilUsed ? { oilType: oilUsed } : {}),
        },
      }),
    ]);

    // Dispatch level-up / VIP notification to customer
    const levelMessage = redeemLevel5
      ? `Congrats ${checkIn.customer.name}! You redeemed your Level 05 ${shop.level5DiscountPct}% OFF reward at ${shop.name} and unlocked VIP Cycle #${updatedMembership.cycleCount}!`
      : updatedMembership.rewardUnlocked
      ? `Congrats ${checkIn.customer.name}! You reached Level 05 at ${shop.name} — your ${shop.level5DiscountPct}% OFF reward is now UNLOCKED for your next service!`
      : `Service logged at ${shop.name} (${invoiceNumber})! You are now at Level 0${updatedMembership.currentLevel} (${5 - updatedMembership.currentLevel} more to unlock ${shop.level5DiscountPct}% OFF).`;

    await dispatchNotification({
      shopId: shop.id,
      customerId: checkIn.customerId,
      customerPhone: checkIn.customer.phone,
      type: "LEVEL_UP",
      title: redeemLevel5
        ? `VIP Cycle #${updatedMembership.cycleCount} Unlocked!`
        : `Reached Level 0${updatedMembership.currentLevel}!`,
      message: levelMessage,
    });

    // Referral Verification: if this is the referee's 1st approved service, reward the referrer!
    let referralResult: string | null = null;
    if (isFirstApprovedVisit) {
      const pendingReferral = await prisma.referral.findFirst({
        where: {
          refereeMembershipId: checkIn.membershipId,
          status: "PENDING",
        },
        include: {
          referrerMembership: {
            include: { customer: true },
          },
        },
      });

      if (pendingReferral) {
        const refMem = pendingReferral.referrerMembership;
        if (refMem.referralSkipsUsed < shop.maxReferralSkips && !refMem.rewardUnlocked) {
          const nextRefState = computeLevelAdvance(refMem, 1, false);
          await prisma.$transaction([
            prisma.shopMembership.update({
              where: { id: refMem.id },
              data: {
                ...nextRefState,
                referralSkipsUsed: { increment: 1 },
              },
            }),
            prisma.referral.update({
              where: { id: pendingReferral.id },
              data: { status: "REWARDED", rewardedAt: new Date() },
            }),
          ]);

          await dispatchNotification({
            shopId: shop.id,
            customerId: refMem.customerId,
            customerPhone: refMem.customer.phone,
            type: "REFERRAL_SKIP",
            title: "Friend Completed 1st Service — Skipped 1 Level!",
            message: `${checkIn.customer.name} just completed their 1st service at ${shop.name}! You skipped ahead to Level 0${nextRefState.currentLevel}.`,
          });
          referralResult = `Referrer ${refMem.customer.name} skipped to Level 0${nextRefState.currentLevel}!`;
        } else {
          await prisma.referral.update({
            where: { id: pendingReferral.id },
            data: { status: "CAPPED", rewardedAt: new Date() },
          });
          referralResult = `Referral verified, but referrer reached the max ${shop.maxReferralSkips} skips for this cycle.`;
        }
      }
    }

    return NextResponse.json({
      ok: true,
      checkIn: updatedCheckIn,
      membership: updatedMembership,
      referralResult,
    });
  } catch (err) {
    console.error("approve check-in error:", err);
    return NextResponse.json({ error: "Failed to approve check-in." }, { status: 500 });
  }
}
