import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { STAFF_COOKIE, signStaffToken } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");

    const staff = await prisma.staffUser.findUnique({
      where: { email },
      include: { shop: { select: { id: true, slug: true, name: true } } },
    });

    if (!staff) {
      return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
    }

    const valid = await bcrypt.compare(password, staff.passwordHash);
    if (!valid) {
      return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
    }

    const token = await signStaffToken({
      staffId: staff.id,
      email: staff.email,
      name: staff.name,
      role: staff.role as "SUPER_ADMIN" | "SHOP_OWNER" | "CASHIER",
      shopId: staff.shopId,
    });

    const res = NextResponse.json({
      ok: true,
      staff: {
        id: staff.id,
        email: staff.email,
        name: staff.name,
        role: staff.role,
        shopSlug: staff.shop?.slug ?? null,
        shopName: staff.shop?.name ?? null,
      },
    });
    res.cookies.set(STAFF_COOKIE, token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return res;
  } catch (err) {
    console.error("staff login error:", err);
    return NextResponse.json({ error: "Login failed." }, { status: 500 });
  }
}
