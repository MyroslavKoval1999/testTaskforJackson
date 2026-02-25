import type { Fan, RawFan } from "../../types";
import { normaliseTimestamp } from "./timestamps";

function generateInitialsAvatar(name: string): string {
  const seed = name.toLowerCase().replace(/\s+/g, "");
  return `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(seed)}`;
}

export function normaliseFan(raw: RawFan): Fan {
  return {
    id: raw.fanId,
    name: raw.Name,
    avatar: raw.avatar ?? generateInitialsAvatar(raw.Name),
    totalSpent: raw.TotalSpent ?? raw.total_spent ?? 0,
    subscriptionTier: raw.subscription_tier as Fan["subscriptionTier"],
    memberSince: normaliseTimestamp(raw.member_since),
    tags: raw.tags ?? [],
    isOnline: raw.is_online ?? false,
  };
}
