import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const shops = await prisma.shop.findMany({
    where: { isActive: true },
    select: {
      id: true,
      name: true,
      slug: true,
      address: true,
      currency: true,
      slowDayActive: true,
      slowDayLabel: true,
      level5DiscountPct: true,
    },
    orderBy: { createdAt: "asc" },
  });
  return NextResponse.json({ shops });
}
