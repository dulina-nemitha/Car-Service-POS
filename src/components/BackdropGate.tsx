"use client";

import { usePathname } from "next/navigation";
import HalftoneDotField from "@/components/HalftoneDotField";

/** App screens are flat working surfaces; the landing hero draws its own dot band. */
const FLAT_ROUTES = ["/shop", "/admin", "/login", "/tap"];

export default function BackdropGate() {
  const pathname = usePathname() || "/";
  // The landing page draws its own dot band inside the hero.
  if (pathname === "/") return null;
  if (FLAT_ROUTES.some((p) => pathname === p || pathname.startsWith(`${p}/`))) return null;

  return (
    <>
      <HalftoneDotField fixed bandTop={0.03} bandFull={0.35} />
      {/* Contrast veil so foreground type stays crisp against bright dots */}
      <div
        aria-hidden="true"
        className="no-print pointer-events-none fixed inset-0 z-[1] bg-gradient-to-b from-black/55 via-black/30 to-black/35"
      />
    </>
  );
}
