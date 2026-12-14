import { Shop, ShopMembership } from "@prisma/client";

export interface LevelInfo {
  level: number;
  title: string;
  perk: string;
  isFinal: boolean;
}

export function getShopLevels(shop: Shop): LevelInfo[] {
  const capText = shop.level5MaxDiscount
    ? ` (up to ${shop.currency} ${shop.level5MaxDiscount.toLocaleString()})`
    : "";
  return [
    { level: 1, title: "Level 01", perk: shop.level1Perk, isFinal: false },
    { level: 2, title: "Level 02", perk: shop.level2Perk, isFinal: false },
    { level: 3, title: "Level 03", perk: shop.level3Perk, isFinal: false },
    { level: 4, title: "Level 04", perk: shop.level4Perk, isFinal: false },
    {
      level: 5,
      title: "Level 05",
      perk: `${shop.level5DiscountPct}% OFF ${shop.level5Scope}${capText}`,
      isFinal: true,
    },
  ];
}

export function computeLevelAdvance(
  membership: Pick<ShopMembership, "currentLevel" | "cycleCount" | "isVip" | "rewardUnlocked" | "referralSkipsUsed">,
  levelsToAdd: number,
  redeemReward: boolean
) {
  if (redeemReward && membership.rewardUnlocked) {
    // Redeeming Level 5 reward resets ladder to Cycle N+1 (VIP) and counts this service as Level 0 (fresh cycle)
    return {
      currentLevel: 0,
      cycleCount: membership.cycleCount + 1,
      isVip: true,
      rewardUnlocked: false,
      referralSkipsUsed: 0,
    };
  }

  const nextLevel = Math.min(5, membership.currentLevel + levelsToAdd);
  const rewardUnlocked = membership.rewardUnlocked || nextLevel >= 5;

  return {
    currentLevel: nextLevel,
    cycleCount: membership.cycleCount,
    isVip: membership.isVip,
    rewardUnlocked,
    referralSkipsUsed: membership.referralSkipsUsed,
  };
}

export function formatCurrency(amount: number, currency: string = "LKR"): string {
  return `${currency} ${Math.round(amount).toLocaleString()}`;
}
