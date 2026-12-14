import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { getStaffSession } from "@/lib/auth";

export async function GET() {
  try {
    const session = await getStaffSession();
    if (!session || session.role !== "SUPER_ADMIN") {
      return NextResponse.json({ error: "Lunex Super-Admin access required." }, { status: 403 });
    }

    const shops = await prisma.shop.findMany({
      include: {
        staff: { select: { id: true, name: true, email: true, role: true } },
        _count: {
          select: {
            memberships: true,
            checkIns: true,
            referrals: true,
            reviews: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    const totalRevenueAgg = await prisma.serviceCheckIn.aggregate({
      where: { status: "APPROVED" },
      _sum: { amountPaid: true },
      _count: true,
    });

    const totalCustomers = await prisma.customer.count();

    return NextResponse.json({
      staff: session,
      platformStats: {
        totalShops: shops.length,
        activeShops: shops.filter((s) => s.isActive).length,
        totalCustomers,
        totalApprovedServices: totalRevenueAgg._count,
        totalPlatformRevenue: totalRevenueAgg._sum.amountPaid || 0,
      },
      shops,
    });
  } catch (err) {
    console.error("admin shops GET error:", err);
    return NextResponse.json({ error: "Failed to load shops." }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await getStaffSession();
    if (!session || session.role !== "SUPER_ADMIN") {
      return NextResponse.json({ error: "Lunex Super-Admin access required." }, { status: 403 });
    }

    const body = await req.json();
    const name = String(body.name || "").trim();
    const rawSlug = String(body.slug || name)
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    const phone = String(body.phone || "").trim() || null;
    const address = String(body.address || "").trim() || null;
    const currency = String(body.currency || "LKR").trim().toUpperCase();
    const googleReviewUrl = String(body.googleReviewUrl || "").trim() || null;
    const ownerName = String(body.ownerName || "").trim();
    const ownerEmail = String(body.ownerEmail || "").trim().toLowerCase();
    const ownerPassword = String(body.ownerPassword || "").trim() || "shop123";

    if (!name || !rawSlug || !ownerName || !ownerEmail) {
      return NextResponse.json(
        { error: "Shop name, slug, owner name, and owner email are required." },
        { status: 400 }
      );
    }

    const existingShop = await prisma.shop.findUnique({ where: { slug: rawSlug } });
    if (existingShop) {
      return NextResponse.json({ error: "A shop with that slug already exists." }, { status: 409 });
    }

    const existingEmail = await prisma.staffUser.findUnique({ where: { email: ownerEmail } });
    if (existingEmail) {
      return NextResponse.json({ error: "Owner email is already registered." }, { status: 409 });
    }

    const passwordHash = await bcrypt.hash(ownerPassword, 10);

    const shop = await prisma.shop.create({
      data: {
        name,
        slug: rawSlug,
        phone,
        address,
        currency,
        googleReviewUrl,
        staff: {
          create: {
            name: ownerName,
            email: ownerEmail,
            passwordHash,
            role: "SHOP_OWNER",
          },
        },
      },
      include: {
        staff: { select: { id: true, name: true, email: true, role: true } },
      },
    });

    return NextResponse.json({ ok: true, shop });
  } catch (err) {
    console.error("admin shops POST error:", err);
    return NextResponse.json({ error: "Failed to onboard shop." }, { status: 500 });
  }
}
