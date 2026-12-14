/**
 * Seeded demo logins (see prisma/seed.ts). Shared by the landing page's demo
 * hub and the login page's one-click sign-in (`/login?demo=<key>`).
 */
export const DEMO_ACCOUNTS = {
  owner: {
    label: "Apex shop owner",
    who: "Apex Auto Care · Owner",
    email: "owner@apexauto.lk",
    password: "shop123",
    role: "owner",
    shopSlug: "apex-auto",
  },
  cashier: {
    label: "Apex cashier",
    who: "Apex Auto Care · Cashier",
    email: "cashier@apexauto.lk",
    password: "cashier123",
    role: "cashier",
    shopSlug: "apex-auto",
  },
  admin: {
    label: "Platform admin",
    who: "Lunex · Super-admin",
    email: "admin@lunex.auto",
    password: "lunex123",
    role: "admin",
    shopSlug: null,
  },
  kandy: {
    label: "Kandy Motors owner",
    who: "Kandy Motors · Owner",
    email: "owner@kandymotors.lk",
    password: "shop123",
    role: "owner",
    shopSlug: "kandy-motors",
  },
} as const;

export type DemoKey = keyof typeof DEMO_ACCOUNTS;

export function isDemoKey(v: string | null | undefined): v is DemoKey {
  return !!v && Object.prototype.hasOwnProperty.call(DEMO_ACCOUNTS, v);
}
