import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

const secret = new TextEncoder().encode(
  process.env.JWT_SECRET || "lunex-auto-dev-secret-change-in-production-2026"
);

export const CUSTOMER_COOKIE = "lunex_customer_session";
export const STAFF_COOKIE = "lunex_staff_session";

export interface CustomerSession {
  customerId: string;
  phone: string;
  name: string;
}

export interface StaffSession {
  staffId: string;
  email: string;
  name: string;
  role: "SUPER_ADMIN" | "SHOP_OWNER" | "CASHIER";
  shopId: string | null;
}

export async function signCustomerToken(payload: CustomerSession): Promise<string> {
  return new SignJWT({ ...payload, kind: "customer" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("30d")
    .sign(secret);
}

export async function signStaffToken(payload: StaffSession): Promise<string> {
  return new SignJWT({ ...payload, kind: "staff" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(secret);
}

export async function getCustomerSession(): Promise<CustomerSession | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(CUSTOMER_COOKIE)?.value;
    if (!token) return null;
    const { payload } = await jwtVerify(token, secret);
    if (payload.kind !== "customer") return null;
    return {
      customerId: String(payload.customerId),
      phone: String(payload.phone),
      name: String(payload.name),
    };
  } catch {
    return null;
  }
}

export async function getStaffSession(): Promise<StaffSession | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(STAFF_COOKIE)?.value;
    if (!token) return null;
    const { payload } = await jwtVerify(token, secret);
    if (payload.kind !== "staff") return null;
    return {
      staffId: String(payload.staffId),
      email: String(payload.email),
      name: String(payload.name),
      role: payload.role as StaffSession["role"],
      shopId: payload.shopId ? String(payload.shopId) : null,
    };
  } catch {
    return null;
  }
}

export function normalizePhone(raw: string): string {
  const cleaned = raw.replace(/[^\d+]/g, "");
  if (cleaned.startsWith("+")) return cleaned;
  if (cleaned.startsWith("0") && cleaned.length === 10) {
    return `+94${cleaned.slice(1)}`;
  }
  return cleaned.startsWith("94") ? `+${cleaned}` : `+${cleaned}`;
}

export function generateReferralCode(shopSlug: string): string {
  const prefix = shopSlug.replace(/[^a-zA-Z0-9]/g, "").slice(0, 4).toUpperCase() || "LNX";
  const rand = Math.random().toString(36).substring(2, 7).toUpperCase();
  return `${prefix}-${rand}`;
}
