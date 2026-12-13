import { CustomerReward, RewardStatus } from '../types/stamphy';

export function getTodayISODate(): string {
  return new Date().toISOString().slice(0, 10);
}

/**
 * Determines whether a reward voucher is already expired by status or date.
 */
export function isRewardExpired(
  reward: Pick<CustomerReward, 'status' | 'expiresAt'>,
  todayISO: string = getTodayISODate()
): boolean {
  return reward.status === 'expired' || (reward.status !== 'redeemed' && reward.expiresAt < todayISO);
}

/**
 * Returns the effective status of a reward voucher, accounting for elapsed expiry dates.
 */
export function getEffectiveRewardStatus(
  reward: Pick<CustomerReward, 'status' | 'expiresAt'>,
  todayISO: string = getTodayISODate()
): RewardStatus {
  if (reward.status === 'redeemed') return 'redeemed';
  if (isRewardExpired(reward, todayISO)) return 'expired';
  return 'available';
}

/**
 * Formats the redeemed/expired/expires date label consistently across customer and merchant views.
 */
export function formatRewardDateLabel(
  reward: Pick<CustomerReward, 'status' | 'expiresAt' | 'redeemedAt'>,
  separator: string = ': '
): string {
  if (reward.status === 'redeemed' && reward.redeemedAt) {
    return `Redeemed${separator}${reward.redeemedAt}`;
  }
  if (isRewardExpired(reward)) {
    return `Expired${separator}${reward.expiresAt}`;
  }
  return `Expires${separator}${reward.expiresAt}`;
}
