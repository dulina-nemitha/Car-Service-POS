import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getStaffSession } from "@/lib/auth";

export async function POST(
  _req: Request,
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

    await prisma.serviceCheckIn.updateMany({
      where: { id, shopId: shop.id, status: "PENDING" },
      data: { status: "REJECTED", approvedById: session.staffId, approvedAt: new Date() },
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("reject check-in error:", err);
    return NextResponse.json({ error: "Failed to reject check-in." }, { status: 500 });
  }
}
