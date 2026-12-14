import type { Metadata } from "next";
import { Inter } from "next/font/google";
import BackdropGate from "@/components/BackdropGate";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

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
    <html lang="en" className={`dark ${inter.variable}`}>
      <body className="relative min-h-screen overflow-x-clip bg-[#050302] text-[#FBF1E6] antialiased selection:bg-[#E26A18]/35 selection:text-white">
        <BackdropGate />
        <div className="relative z-10">{children}</div>
      </body>
    </html>
  );
}
