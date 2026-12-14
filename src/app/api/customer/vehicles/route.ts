import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCustomerSession } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const session = await getCustomerSession();
    if (!session) {
      return NextResponse.json({ error: "Please log in first." }, { status: 401 });
    }

    const body = await req.json();
    const plateNumber = String(body.plateNumber || "").trim().toUpperCase();
    const make = String(body.make || "").trim();
    const model = String(body.model || "").trim();
    const year = body.year ? Number(body.year) : null;
    const oilType = body.oilType ? String(body.oilType).trim() : null;
    const currentMileage = body.currentMileage ? Number(body.currentMileage) : 0;

    if (!plateNumber || !make || !model) {
      return NextResponse.json(
        { error: "License plate, make, and model are required." },
        { status: 400 }
      );
    }

    const vehicle = await prisma.vehicle.upsert({
      where: {
        customerId_plateNumber: {
          customerId: session.customerId,
          plateNumber,
        },
      },
      update: { make, model, year, oilType, currentMileage },
      create: {
        customerId: session.customerId,
        plateNumber,
        make,
        model,
        year,
        oilType,
        currentMileage,
      },
    });

    return NextResponse.json({ ok: true, vehicle });
  } catch (err) {
    console.error("add vehicle error:", err);
    return NextResponse.json({ error: "Failed to save vehicle." }, { status: 500 });
  }
}
