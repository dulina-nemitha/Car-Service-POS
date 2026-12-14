import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getStaffSession } from "@/lib/auth";

export async function PATCH(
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

    const body = await req.json();
    const resolved = body.resolved !== undefined ? Boolean(body.resolved) : true;

    const updated = await prisma.review.updateMany({
      where: { id, shopId: shop.id },
      data: { resolved },
    });

    return NextResponse.json({ ok: true, updated: updated.count });
  } catch (err) {
    console.error("resolve review error:", err);
    return NextResponse.json({ error: "Failed to update review." }, { status: 500 });
  }
}
