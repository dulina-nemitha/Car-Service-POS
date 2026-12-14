import { NextResponse } from "next/server";
import { STAFF_COOKIE, getStaffSession } from "@/lib/auth";

export async function GET() {
  const session = await getStaffSession();
  return NextResponse.json({ session });
}

export async function POST() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set(STAFF_COOKIE, "", { path: "/", maxAge: 0 });
  return res;
}
