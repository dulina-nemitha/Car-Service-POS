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
    const checkInId = String(body.checkInId || "");
    const rating = Number(body.rating);
    const comment = String(body.comment || "").trim();

    if (!checkInId || rating < 1 || rating > 5) {
      return NextResponse.json({ error: "Please select a rating from 1 to 5 stars." }, { status: 400 });
    }

    const checkIn = await prisma.serviceCheckIn.findFirst({
      where: { id: checkInId, customerId: session.customerId, status: "APPROVED" },
      include: { shop: true },
    });

    if (!checkIn) {
      return NextResponse.json({ error: "Approved service visit not found." }, { status: 404 });
    }

    const routedToGoogle = rating >= 4;

    const review = await prisma.review.upsert({
      where: { checkInId: checkIn.id },
      update: { rating, comment, routedToGoogle },
      create: {
        shopId: checkIn.shopId,
        customerId: session.customerId,
        checkInId: checkIn.id,
        rating,
        comment,
        routedToGoogle,
        resolved: routedToGoogle,
      },
    });

    return NextResponse.json({
      ok: true,
      review,
      routedToGoogle,
      googleReviewUrl: routedToGoogle ? checkIn.shop.googleReviewUrl : null,
    });
  } catch (err) {
    console.error("submit review error:", err);
    return NextResponse.json({ error: "Failed to submit review." }, { status: 500 });
  }
}
