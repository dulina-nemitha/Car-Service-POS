# Lunex Auto — Multi-Tenant NFC Car Service Loyalty & Digital Service Book

A full-stack multi-tenant SaaS platform built with **Next.js (App Router, TypeScript, Tailwind CSS)** and **Prisma + SQLite** (ready to switch to PostgreSQL for production).

## Quick Start

```bash
npm install
npm run db:push
npm run db:seed
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Demo Credentials

### Staff & Admin (`/login`)
| Role | Email | Password | Portal |
|---|---|---|---|
| **Lunex Super-Admin** | `admin@lunex.auto` | `lunex123` | `/admin` |
| **Apex Auto Care Owner** | `owner@apexauto.lk` | `shop123` | `/shop/apex-auto` |
| **Apex Auto Care Cashier** | `cashier@apexauto.lk` | `cashier123` | `/shop/apex-auto` |
| **Kandy Motors Owner** | `owner@kandymotors.lk` | `shop123` | `/shop/kandy-motors` |

### Customer NFC/QR Portal (`/tap/apex-auto`)
Use **Phone + 6-Digit OTP** (the dev OTP is shown on screen for instant testing):
- **Kasun Perera (`+94771234567`)** — Level 04 (1 visit away from 50% OFF), 2 vehicles, 1 pending check-in
- **Nimali Fernando (`+94772345678`)** — Level 05 **Reward Unlocked (50% OFF ready)**, 1 pending check-in
- **Rohan Silva (`+94773456789`)** — Level 02, service due in 5 days
- **Dilshan Jayawardena (`+94774567890`)** — Level 01, Lost Customer (210 days inactive)

## Features Included
- **NFC / QR Cashier Board Generator**: Printable standee card + copyable NDEF NFC URL per shop.
- **5-Level Loyalty Ladder + VIP Loop**: Customizable Level 1–4 perks, Level 5 50% OFF (with max cap & scope), and VIP Cycle reset.
- **Verified Referral Level-Skip**: Referrer skips 1 level only after the referred friend completes their 1st approved service (capped per cycle).
- **Cashier Approval Queue**: Anti-spam check-in verification with invoice #, mileage, oil/parts logging, and slow-day 2× level boost.
- **Digital Vehicle Service Book**: Multi-vehicle garage and full service history.
- **Automated Reminders, Lost-Customer Alerts & Slow-Day Promos**: Built-in Notification Center + WhatsApp click-to-send links + WhatsApp Cloud API adapter in `src/lib/notifications.ts`.
- **Smart Google Review Router**: 4–5★ ratings route to Google Reviews; 1–3★ ratings go to the shop's Private Feedback Inbox.
