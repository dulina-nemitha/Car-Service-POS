import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getStaffSession } from "@/lib/auth";
import { getShopLevels } from "@/lib/loyalty";

export async function GET(
  _req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const session = await getStaffSession();
    if (!session) {
      return NextResponse.json({ error: "Staff authentication required." }, { status: 401 });
    }

    const shop = await prisma.shop.findUnique({ where: { slug } });
    if (!shop) {
      return NextResponse.json({ error: "Shop not found." }, { status: 404 });
    }

    if (session.role !== "SUPER_ADMIN" && session.shopId !== shop.id) {
      return NextResponse.json({ error: "Access denied for this shop." }, { status: 403 });
    }

    const [pendingCheckIns, recentApproved, memberships, reviews, notifications] =
      await Promise.all([
        prisma.serviceCheckIn.findMany({
          where: { shopId: shop.id, status: "PENDING" },
          include: {
            customer: true,
            vehicle: true,
            membership: true,
          },
          orderBy: { createdAt: "asc" },
        }),
        prisma.serviceCheckIn.findMany({
          where: { shopId: shop.id, status: "APPROVED" },
          include: {
            customer: true,
            vehicle: true,
            membership: true,
            approvedBy: { select: { name: true, role: true } },
          },
          orderBy: { approvedAt: "desc" },
          take: 30,
        }),
        prisma.shopMembership.findMany({
          where: { shopId: shop.id },
          include: {
            customer: {
              include: {
                vehicles: true,
                checkIns: {
                  where: { shopId: shop.id, status: "APPROVED" },
                  orderBy: { approvedAt: "desc" },
                  take: 1,
                  include: { vehicle: true },
                },
              },
            },
            referralsSent: true,
          },
          orderBy: { updatedAt: "desc" },
        }),
        prisma.review.findMany({
          where: { shopId: shop.id },
          include: {
            customer: { select: { name: true, phone: true } },
            checkIn: { include: { vehicle: true } },
          },
          orderBy: { createdAt: "desc" },
          take: 30,
        }),
        prisma.notificationLog.findMany({
          where: { shopId: shop.id },
          include: { customer: { select: { name: true, phone: true } } },
          orderBy: { createdAt: "desc" },
          take: 40,
        }),
      ]);

    const now = Date.now();
    const lostCutoff = now - shop.lostCustomerDays * 86400000;
    const reminderHorizon = now + 30 * 86400000;

    const lostCustomers = memberships
      .filter((m) => m.lastVisitAt && m.lastVisitAt.getTime() < lostCutoff)
      .map((m) => ({
        membershipId: m.id,
        customerId: m.customerId,
        name: m.customer.name,
        phone: m.customer.phone,
        currentLevel: m.currentLevel,
        lastVisitAt: m.lastVisitAt,
        daysSinceVisit: Math.floor((now - (m.lastVisitAt?.getTime() ?? now)) / 86400000),
      }));

    const upcomingReminders = memberships
      .map((m) => {
        const latest = m.customer.checkIns[0];
        if (!latest?.nextServiceDueAt) return null;
        const dueMs = latest.nextServiceDueAt.getTime();
        if (dueMs > reminderHorizon) return null;
        return {
          membershipId: m.id,
          customerId: m.customerId,
          name: m.customer.name,
          phone: m.customer.phone,
          currentLevel: m.currentLevel,
          vehicleLabel: `${latest.vehicle.make} ${latest.vehicle.model} (${latest.vehicle.plateNumber})`,
          nextServiceDueAt: latest.nextServiceDueAt,
          nextServiceMileage: latest.nextServiceMileage,
          isOverdue: dueMs < now,
        };
      })
      .filter(Boolean);

    const totalRevenue = recentApproved.reduce((sum, c) => sum + (c.amountPaid || 0), 0);
    const vipCount = memberships.filter((m) => m.isVip).length;
    const rewardReadyCount = memberships.filter((m) => m.rewardUnlocked).length;
    const referralConversions = memberships.reduce(
      (sum, m) => sum + m.referralsSent.filter((r) => r.status === "REWARDED").length,
      0
    );
    const avgRating =
      reviews.length > 0
        ? Number((reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1))
        : null;

    return NextResponse.json({
      staff: session,
      shop: { ...shop, levels: getShopLevels(shop) },
      stats: {
        totalMembers: memberships.length,
        pendingCount: pendingCheckIns.length,
        vipCount,
        rewardReadyCount,
        totalRevenue,
        referralConversions,
        avgRating,
        unresolvedFeedbackCount: reviews.filter((r) => !r.routedToGoogle && !r.resolved).length,
        lostCustomerCount: lostCustomers.length,
        dueReminderCount: upcomingReminders.length,
      },
      pendingCheckIns,
      recentApproved,
      memberships,
      lostCustomers,
      upcomingReminders,
      reviews,
      notifications,
    });
  } catch (err) {
    console.error("shop dashboard GET error:", err);
    return NextResponse.json({ error: "Failed to load dashboard." }, { status: 500 });
  }
}
