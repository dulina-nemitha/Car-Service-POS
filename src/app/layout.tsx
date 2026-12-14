import type { Metadata } from "next";
import HalftoneDotField from "@/components/HalftoneDotField";
import "./globals.css";

export const metadata: Metadata = {
  title: "Lunex Auto — NFC Car Service Loyalty & Digital Service Book",
  description:
    "Questions, answered. Lunex Auto is the NFC & QR loyalty ladder, digital service book, and cashier retention platform built for modern car service businesses.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="relative min-h-screen overflow-x-clip bg-[#050302] text-[#FBF1E6] antialiased selection:bg-[#E26A18]/35 selection:text-white">
        {/* Global interactive orange halftone dot field */}
        <HalftoneDotField fixed bandTop={0.03} bandFull={0.35} />
        {/* Subtle contrast veil so foreground typography stays crisp against bright dots */}
        <div
          aria-hidden="true"
          className="no-print pointer-events-none fixed inset-0 z-[1] bg-gradient-to-b from-black/55 via-black/30 to-black/35"
        />
        <div className="relative z-10">{children}</div>
      </body>
    </html>
  );
}
