import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getStaffSession } from "@/lib/auth";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const session = await getStaffSession();
    if (!session || session.role !== "SUPER_ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await req.json();
    const shop = await prisma.shop.update({
      where: { id },
      data: {
        ...(body.isActive !== undefined ? { isActive: Boolean(body.isActive) } : {}),
        ...(body.currency ? { currency: String(body.currency).toUpperCase() } : {}),
      },
    });

    return NextResponse.json({ ok: true, shop });
  } catch (err) {
    console.error("admin shop PATCH error:", err);
    return NextResponse.json({ error: "Failed to update shop." }, { status: 500 });
  }
}
