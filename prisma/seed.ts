import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding Lunex Auto database...");

  const superAdminHash = await bcrypt.hash("lunex123", 10);
  const ownerHash = await bcrypt.hash("shop123", 10);
  const cashierHash = await bcrypt.hash("cashier123", 10);

  // 1. Lunex Super-Admin
  await prisma.staffUser.upsert({
    where: { email: "admin@lunex.auto" },
    update: {},
    create: {
      email: "admin@lunex.auto",
      name: "Lunex Platform Admin",
      passwordHash: superAdminHash,
      role: "SUPER_ADMIN",
    },
  });

  // 2. Demo Shops
  const apexShop = await prisma.shop.upsert({
    where: { slug: "apex-auto" },
    update: {},
    create: {
      name: "Apex Auto Care Colombo",
      slug: "apex-auto",
      phone: "+94112554433",
      address: "248 Galle Road, Colombo 03",
      currency: "LKR",
      googleReviewUrl: "https://g.page/r/apex-auto-colombo/review",
      accentColor: "#f59e0b",
      level1Perk: "Free windshield washer fluid top-up & premium cabin freshener",
      level2Perk: "Free tire pressure calibration & battery health diagnostic",
      level3Perk: "Free interior vacuum & exterior snow-foam wash",
      level4Perk: "Priority bay booking & skip-the-queue express lane",
      level5DiscountPct: 50,
      level5MaxDiscount: 20000,
      level5Scope: "Full Service & Labor",
      maxReferralSkips: 2,
      lostCustomerDays: 180,
      slowDayActive: true,
      slowDayLabel: "Tuesday Morning 2x Level Boost",
      slowDayDoubleProgress: true,
      slowDayDiscountPct: 10,
    },
  });

  const kandyShop = await prisma.shop.upsert({
    where: { slug: "kandy-motors" },
    update: {},
    create: {
      name: "Kandy Motors & Lube Express",
      slug: "kandy-motors",
      phone: "+94812233445",
      address: "88 Peradeniya Road, Kandy",
      currency: "LKR",
      googleReviewUrl: "https://g.page/r/kandy-motors-express/review",
      accentColor: "#fb923c",
      level1Perk: "Free wiper blade inspection & fluid top-up",
      level2Perk: "Free wheel alignment check & battery test",
      level3Perk: "Free express exterior wash & tire shine",
      level4Perk: "Free AC cabin filter check & priority bay",
      level5DiscountPct: 50,
      level5MaxDiscount: 15000,
      level5Scope: "Standard Oil Service & Labor",
      maxReferralSkips: 2,
      lostCustomerDays: 180,
      slowDayActive: false,
      slowDayLabel: "Midweek Pit-Stop Promo",
      slowDayDoubleProgress: false,
      slowDayDiscountPct: 15,
    },
  });

  // 3. Shop Staff
  const apexOwner = await prisma.staffUser.upsert({
    where: { email: "owner@apexauto.lk" },
    update: {},
    create: {
      email: "owner@apexauto.lk",
      name: "Suresh Rajapaksa",
      passwordHash: ownerHash,
      role: "SHOP_OWNER",
      shopId: apexShop.id,
    },
  });

  const apexCashier = await prisma.staffUser.upsert({
    where: { email: "cashier@apexauto.lk" },
    update: {},
    create: {
      email: "cashier@apexauto.lk",
      name: "Tharindu Bandara",
      passwordHash: cashierHash,
      role: "CASHIER",
      shopId: apexShop.id,
    },
  });

  await prisma.staffUser.upsert({
    where: { email: "owner@kandymotors.lk" },
    update: {},
    create: {
      email: "owner@kandymotors.lk",
      name: "Chathura Wijesinghe",
      passwordHash: ownerHash,
      role: "SHOP_OWNER",
      shopId: kandyShop.id,
    },
  });

  // 4. Demo Customers
  const kasun = await prisma.customer.upsert({
    where: { phone: "+94771234567" },
    update: {},
    create: { phone: "+94771234567", name: "Kasun Perera" },
  });

  const nimali = await prisma.customer.upsert({
    where: { phone: "+94772345678" },
    update: {},
    create: { phone: "+94772345678", name: "Nimali Fernando" },
  });

  const rohan = await prisma.customer.upsert({
    where: { phone: "+94773456789" },
    update: {},
    create: { phone: "+94773456789", name: "Rohan Silva" },
  });

  const dilshan = await prisma.customer.upsert({
    where: { phone: "+94774567890" },
    update: {},
    create: { phone: "+94774567890", name: "Dilshan Jayawardena" },
  });

  // 5. Vehicles
  const kasunCorolla = await prisma.vehicle.upsert({
    where: { customerId_plateNumber: { customerId: kasun.id, plateNumber: "CAB-4821" } },
    update: {},
    create: {
      customerId: kasun.id,
      plateNumber: "CAB-4821",
      make: "Toyota",
      model: "Corolla Axio",
      year: 2018,
      oilType: "0W-20 Full Synthetic",
      currentMileage: 68500,
    },
  });

  const kasunVezel = await prisma.vehicle.upsert({
    where: { customerId_plateNumber: { customerId: kasun.id, plateNumber: "CAE-9102" } },
    update: {},
    create: {
      customerId: kasun.id,
      plateNumber: "CAE-9102",
      make: "Honda",
      model: "Vezel Hybrid",
      year: 2019,
      oilType: "0W-20 Hybrid Synthetic",
      currentMileage: 54200,
    },
  });

  const nimaliSwift = await prisma.vehicle.upsert({
    where: { customerId_plateNumber: { customerId: nimali.id, plateNumber: "CBB-3310" } },
    update: {},
    create: {
      customerId: nimali.id,
      plateNumber: "CBB-3310",
      make: "Suzuki",
      model: "Swift RS",
      year: 2020,
      oilType: "5W-30 Synthetic",
      currentMileage: 41200,
    },
  });

  const rohanCivic = await prisma.vehicle.upsert({
    where: { customerId_plateNumber: { customerId: rohan.id, plateNumber: "CBH-7745" } },
    update: {},
    create: {
      customerId: rohan.id,
      plateNumber: "CBH-7745",
      make: "Honda",
      model: "Civic Turbo",
      year: 2021,
      oilType: "0W-20 Full Synthetic",
      currentMileage: 32900,
    },
  });

  const dilshanPrius = await prisma.vehicle.upsert({
    where: { customerId_plateNumber: { customerId: dilshan.id, plateNumber: "CAA-1904" } },
    update: {},
    create: {
      customerId: dilshan.id,
      plateNumber: "CAA-1904",
      make: "Toyota",
      model: "Prius S",
      year: 2016,
      oilType: "0W-20 Synthetic",
      currentMileage: 94100,
    },
  });

  const daysAgo = (d: number) => new Date(Date.now() - d * 86400000);
  const daysFromNow = (d: number) => new Date(Date.now() + d * 86400000);

  // 6. Memberships at Apex Auto Care
  const kasunMem = await prisma.shopMembership.upsert({
    where: { shopId_customerId: { shopId: apexShop.id, customerId: kasun.id } },
    update: {},
    create: {
      shopId: apexShop.id,
      customerId: kasun.id,
      currentLevel: 4,
      cycleCount: 1,
      isVip: false,
      rewardUnlocked: false,
      referralSkipsUsed: 1,
      referralCode: "APEX-KASUN",
      totalVisits: 3,
      lastVisitAt: daysAgo(45),
    },
  });

  const nimaliMem = await prisma.shopMembership.upsert({
    where: { shopId_customerId: { shopId: apexShop.id, customerId: nimali.id } },
    update: {},
    create: {
      shopId: apexShop.id,
      customerId: nimali.id,
      currentLevel: 5,
      cycleCount: 1,
      isVip: false,
      rewardUnlocked: true,
      referralSkipsUsed: 0,
      referralCode: "APEX-NIMAL",
      totalVisits: 5,
      lastVisitAt: daysAgo(60),
    },
  });

  const rohanMem = await prisma.shopMembership.upsert({
    where: { shopId_customerId: { shopId: apexShop.id, customerId: rohan.id } },
    update: {},
    create: {
      shopId: apexShop.id,
      customerId: rohan.id,
      currentLevel: 2,
      cycleCount: 1,
      isVip: false,
      rewardUnlocked: false,
      referralSkipsUsed: 0,
      referralCode: "APEX-ROHAN",
      totalVisits: 2,
      lastVisitAt: daysAgo(85),
    },
  });

  const dilshanMem = await prisma.shopMembership.upsert({
    where: { shopId_customerId: { shopId: apexShop.id, customerId: dilshan.id } },
    update: {},
    create: {
      shopId: apexShop.id,
      customerId: dilshan.id,
      currentLevel: 1,
      cycleCount: 1,
      isVip: false,
      rewardUnlocked: false,
      referralSkipsUsed: 0,
      referralCode: "APEX-DILSH",
      totalVisits: 1,
      lastVisitAt: daysAgo(210), // Lost customer (>180 days)
    },
  });

  // 7. Referral (Kasun referred Rohan -> Rewarded)
  await prisma.referral.upsert({
    where: { refereeMembershipId: rohanMem.id },
    update: {},
    create: {
      shopId: apexShop.id,
      referrerMembershipId: kasunMem.id,
      refereeMembershipId: rohanMem.id,
      status: "REWARDED",
      rewardedAt: daysAgo(85),
    },
  });

  // 8. Historical & Pending Service Check-Ins (only seed if none exist)
  const existingCheckIns = await prisma.serviceCheckIn.count({ where: { shopId: apexShop.id } });
  if (existingCheckIns === 0) {
    const past1 = await prisma.serviceCheckIn.create({
      data: {
        shopId: apexShop.id,
        membershipId: kasunMem.id,
        customerId: kasun.id,
        vehicleId: kasunCorolla.id,
        status: "APPROVED",
        invoiceNumber: "INV-2026-0142",
        mileage: 63000,
        serviceSummary: "Full synthetic oil change, oil filter, brake pad inspection & cabin air filter",
        oilUsed: "Mobil 1 0W-20 Full Synthetic",
        partsReplaced: "Toyota Genuine Oil Filter, Cabin Filter",
        amountPaid: 28500,
        discountApplied: 0,
        levelsAwarded: 1,
        nextServiceDueAt: daysFromNow(12),
        nextServiceMileage: 68000,
        approvedById: apexCashier.id,
        approvedAt: daysAgo(45),
        createdAt: daysAgo(45),
      },
    });

    await prisma.serviceCheckIn.create({
      data: {
        shopId: apexShop.id,
        membershipId: kasunMem.id,
        customerId: kasun.id,
        vehicleId: kasunVezel.id,
        status: "APPROVED",
        invoiceNumber: "INV-2026-0098",
        mileage: 54200,
        serviceSummary: "Hybrid transmission fluid flush, engine oil & battery cooling vent clean",
        oilUsed: "Honda Ultra LEO 0W-20",
        partsReplaced: "Honda Oil Filter, Drain Crush Washer",
        amountPaid: 34000,
        discountApplied: 0,
        levelsAwarded: 1,
        nextServiceDueAt: daysFromNow(40),
        nextServiceMileage: 59200,
        approvedById: apexOwner.id,
        approvedAt: daysAgo(90),
        createdAt: daysAgo(90),
      },
    });

    const rohanPast = await prisma.serviceCheckIn.create({
      data: {
        shopId: apexShop.id,
        membershipId: rohanMem.id,
        customerId: rohan.id,
        vehicleId: rohanCivic.id,
        status: "APPROVED",
        invoiceNumber: "INV-2026-0115",
        mileage: 32900,
        serviceSummary: "10,000km scheduled service, tire rotation & wiper blades",
        oilUsed: "Idemitsu 0W-20 Synthetic",
        partsReplaced: "Oil Filter, Air Filter",
        amountPaid: 26000,
        discountApplied: 0,
        levelsAwarded: 1,
        nextServiceDueAt: daysFromNow(5), // Due very soon!
        nextServiceMileage: 37900,
        approvedById: apexCashier.id,
        approvedAt: daysAgo(85),
        createdAt: daysAgo(85),
      },
    });

    await prisma.serviceCheckIn.create({
      data: {
        shopId: apexShop.id,
        membershipId: dilshanMem.id,
        customerId: dilshan.id,
        vehicleId: dilshanPrius.id,
        status: "APPROVED",
        invoiceNumber: "INV-2025-0881",
        mileage: 94100,
        serviceSummary: "Standard oil change & hybrid battery health scan",
        oilUsed: "Toyota 0W-20",
        partsReplaced: "Oil Filter",
        amountPaid: 19500,
        discountApplied: 0,
        levelsAwarded: 1,
        nextServiceDueAt: daysAgo(30), // Overdue!
        nextServiceMileage: 99100,
        approvedById: apexCashier.id,
        approvedAt: daysAgo(210),
        createdAt: daysAgo(210),
      },
    });

    // Pending Check-Ins waiting at the Cashier Queue!
    await prisma.serviceCheckIn.create({
      data: {
        shopId: apexShop.id,
        membershipId: kasunMem.id,
        customerId: kasun.id,
        vehicleId: kasunCorolla.id,
        status: "PENDING",
        requestedNote: "68,500km oil service + front brake check",
      },
    });

    await prisma.serviceCheckIn.create({
      data: {
        shopId: apexShop.id,
        membershipId: nimaliMem.id,
        customerId: nimali.id,
        vehicleId: nimaliSwift.id,
        status: "PENDING",
        requestedNote: "Full service — redeeming my Level 5 50% OFF reward!",
      },
    });

    // Sample Reviews
    await prisma.review.create({
      data: {
        shopId: apexShop.id,
        customerId: kasun.id,
        checkInId: past1.id,
        rating: 5,
        comment: "Super fast service and loved the digital service record!",
        routedToGoogle: true,
        resolved: true,
      },
    });

    await prisma.review.create({
      data: {
        shopId: apexShop.id,
        customerId: rohan.id,
        checkInId: rohanPast.id,
        rating: 2,
        comment: "Waiting lounge AC was warm and took 25 mins longer than quoted.",
        routedToGoogle: false,
        resolved: false,
      },
    });

    // Sample Notifications
    await prisma.notificationLog.createMany({
      data: [
        {
          shopId: apexShop.id,
          customerId: kasun.id,
          channel: "WHATSAPP",
          type: "REFERRAL_SKIP",
          title: "Friend Joined — Skipped 1 Level!",
          message:
            "Rohan Silva completed their 1st service at Apex Auto Care Colombo! You skipped to Level 04 — just 1 more visit for 50% OFF.",
          whatsappUrl:
            "https://wa.me/94771234567?text=Rohan%20Silva%20completed%20their%201st%20service%20at%20Apex%20Auto%20Care%20Colombo!",
          status: "SENT",
        },
        {
          shopId: apexShop.id,
          customerId: rohan.id,
          channel: "WHATSAPP",
          type: "SERVICE_REMINDER",
          title: "Service Due in 5 Days",
          message:
            "Hi Rohan! Your Honda Civic Turbo (CBH-7745) is due for service soon. You're at Level 02 — visit Apex Auto Care Colombo to unlock Level 03!",
          whatsappUrl:
            "https://wa.me/94773456789?text=Hi%20Rohan!%20Your%20Honda%20Civic%20Turbo%20is%20due%20for%20service%20soon.",
          status: "SENT",
        },
      ],
    });
  }

  console.log("Seed completed successfully!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
