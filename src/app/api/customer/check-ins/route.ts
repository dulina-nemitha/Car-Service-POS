import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCustomerSession } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const session = await getCustomerSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const shopSlug = String(body.shopSlug || "");
    const vehicleId = String(body.vehicleId || "");
    const requestedNote = String(body.requestedNote || "").trim();

    const shop = await prisma.shop.findUnique({ where: { slug: shopSlug } });
    if (!shop) {
      return NextResponse.json({ error: "Shop not found." }, { status: 404 });
    }

    const membership = await prisma.shopMembership.findUnique({
      where: { shopId_customerId: { shopId: shop.id, customerId: session.customerId } },
    });
    if (!membership) {
      return NextResponse.json({ error: "Membership not found." }, { status: 404 });
    }

    const vehicle = await prisma.vehicle.findFirst({
      where: { id: vehicleId, customerId: session.customerId },
    });
    if (!vehicle) {
      return NextResponse.json({ error: "Please select a valid vehicle." }, { status: 400 });
    }

    // Prevent spam: block duplicate pending check-in for the same vehicle at this shop
    const existingPending = await prisma.serviceCheckIn.findFirst({
      where: {
        shopId: shop.id,
        customerId: session.customerId,
        vehicleId: vehicle.id,
        status: "PENDING",
      },
    });

    if (existingPending) {
      return NextResponse.json(
        { error: "This vehicle already has a pending check-in waiting at the cashier." },
        { status: 409 }
      );
    }

    const checkIn = await prisma.serviceCheckIn.create({
      data: {
        shopId: shop.id,
        membershipId: membership.id,
        customerId: session.customerId,
        vehicleId: vehicle.id,
        status: "PENDING",
        requestedNote: requestedNote || "Standard service check-in",
      },
      include: { vehicle: true },
    });

    return NextResponse.json({ ok: true, checkIn });
  } catch (err) {
    console.error("create check-in error:", err);
    return NextResponse.json({ error: "Failed to submit check-in." }, { status: 500 });
  }
}
