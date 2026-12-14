export type StaffRole = "SUPER_ADMIN" | "SHOP_OWNER" | "CASHIER";

export interface ShopInfo {
  id: string;
  name: string;
  slug: string;
  phone: string | null;
  address: string | null;
  currency: string;
  googleReviewUrl: string | null;
  level1Perk: string;
  level2Perk: string;
  level3Perk: string;
  level4Perk: string;
  level5DiscountPct: number;
  level5MaxDiscount: number | null;
  level5Scope: string;
  maxReferralSkips: number;
  lostCustomerDays: number;
  slowDayActive: boolean;
  slowDayLabel: string;
  slowDayDoubleProgress: boolean;
  slowDayDiscountPct: number;
  levels: Array<{ level: number; title: string; perk: string; isFinal: boolean }>;
}

export interface Vehicle {
  id: string;
  plateNumber: string;
  make: string;
  model: string;
  year?: number | null;
  currentMileage: number;
  oilType: string | null;
}

export interface MembershipLite {
  id: string;
  currentLevel: number;
  cycleCount: number;
  isVip: boolean;
  rewardUnlocked: boolean;
  totalVisits: number;
}

export interface PendingCheckIn {
  id: string;
  requestedNote: string | null;
  createdAt: string;
  customer: { id: string; name: string; phone: string };
  vehicle: Vehicle;
  membership: MembershipLite;
}

export interface ApprovedService {
  id: string;
  invoiceNumber: string | null;
  mileage: number | null;
  serviceSummary: string | null;
  amountPaid: number | null;
  discountApplied: number;
  redeemedLevel5Reward: boolean;
  levelsAwarded: number;
  approvedAt: string | null;
  customer: { name: string; phone: string };
  vehicle: { plateNumber: string; make: string; model: string };
  approvedBy?: { name: string } | null;
}

export interface Membership extends MembershipLite {
  customerId: string;
  referralCode: string;
  referralSkipsUsed: number;
  lastVisitAt: string | null;
  createdAt: string;
  customer: {
    id: string;
    name: string;
    phone: string;
    vehicles: Vehicle[];
    checkIns: Array<{
      id: string;
      serviceSummary: string | null;
      approvedAt: string | null;
      nextServiceDueAt: string | null;
      nextServiceMileage: number | null;
      vehicle: Vehicle;
    }>;
  };
  referralsSent: Array<{ id: string; status: string }>;
}

export interface Reminder {
  membershipId: string;
  customerId: string;
  name: string;
  phone: string;
  currentLevel: number;
  vehicleLabel: string;
  nextServiceDueAt: string;
  nextServiceMileage: number | null;
  isOverdue: boolean;
}

export interface LostCustomer {
  membershipId: string;
  customerId: string;
  name: string;
  phone: string;
  currentLevel: number;
  daysSinceVisit: number;
}

export interface ReviewItem {
  id: string;
  rating: number;
  comment: string | null;
  routedToGoogle: boolean;
  resolved: boolean;
  createdAt: string;
  customer: { name: string; phone: string };
  checkIn: { vehicle: { plateNumber: string; make: string; model: string } };
}

export interface NotificationItem {
  id: string;
  type: string;
  title: string;
  message: string;
  whatsappUrl: string | null;
  createdAt: string;
  customer: { name: string; phone: string };
}

export interface DashboardData {
  staff: { staffId: string; name: string; email: string; role: StaffRole };
  shop: ShopInfo;
  stats: {
    totalMembers: number;
    pendingCount: number;
    vipCount: number;
    rewardReadyCount: number;
    totalRevenue: number;
    referralConversions: number;
    avgRating: number | null;
    unresolvedFeedbackCount: number;
    lostCustomerCount: number;
    dueReminderCount: number;
  };
  pendingCheckIns: PendingCheckIn[];
  recentApproved: ApprovedService[];
  memberships: Membership[];
  lostCustomers: LostCustomer[];
  upcomingReminders: Reminder[];
  reviews: ReviewItem[];
  notifications: NotificationItem[];
}

export type CampaignType = "SERVICE_REMINDER" | "LOST_CUSTOMER" | "SLOW_DAY_PROMO";

/** Actions the views can call; the page owns the data and the API calls. */
export interface ShopActions {
  approve: (item: PendingCheckIn) => void;
  reject: (item: PendingCheckIn) => void;
  openCustomer: (customerId: string) => void;
  sendCampaign: (type: CampaignType, customerIds?: string[]) => Promise<boolean>;
  resolveReview: (id: string) => Promise<void>;
  copy: (text: string, what: string) => void;
}
