import React from 'react';
import { Ticket, Calendar } from 'lucide-react';
import { CustomerReward } from '../../types/stamphy';
import { StatusBadge } from './StatusBadge';
import { Button } from './Button';
import { formatRewardDateLabel, getEffectiveRewardStatus } from '../../utils/rewards';

interface RewardVoucherCardProps {
  reward: CustomerReward;
  onViewCode?: (reward: CustomerReward) => void;
}

export const RewardVoucherCard: React.FC<RewardVoucherCardProps> = ({
  reward,
  onViewCode,
}) => {
  const effectiveStatus = getEffectiveRewardStatus(reward);
  const isAvailable = effectiveStatus === 'available';

  return (
    <div className="bg-white border border-[#E1E5E2] rounded-xl shadow-xs overflow-hidden flex flex-col justify-between">
      <div className="p-4 sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div
              className={`h-9 w-9 rounded-lg flex items-center justify-center shrink-0 ${
                isAvailable
                  ? 'bg-[#E8F2EB] text-[#3F8F62]'
                  : 'bg-[#F1F3F2] text-[#777F79]'
              }`}
            >
              <Ticket size={18} />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium text-[#777F79] truncate">
                {reward.shopName}
              </p>
              <h3 className="text-sm sm:text-base font-semibold text-[#171A18] truncate">
                {reward.title}
              </h3>
            </div>
          </div>
          <StatusBadge status={effectiveStatus} />
        </div>

        <p className="mt-3 text-xs sm:text-sm text-[#777F79] leading-relaxed">
          {reward.description}
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[#777F79]">
          <span className="inline-flex items-center gap-1">
            <Calendar size={12} />
            Unlocked: <strong className="text-[#171A18] font-medium">{reward.unlockedAt}</strong>
          </span>
          <span>{formatRewardDateLabel(reward, ': ')}</span>
        </div>
      </div>

      <div className="px-4 sm:px-5 py-3 border-t border-dashed border-[#E1E5E2] bg-[#F1F3F2]/40 flex items-center justify-between gap-3">
        {isAvailable ? (
          <>
            <span className="text-xs font-mono font-semibold text-[#171A18] bg-white border border-[#E1E5E2] px-2.5 py-1 rounded-md">
              {reward.code}
            </span>
            {onViewCode && (
              <Button size="sm" variant="primary" onClick={() => onViewCode(reward)}>
                Redeem the Reward
              </Button>
            )}
          </>
        ) : (
          <div className="w-full flex items-center justify-between text-xs text-[#777F79]">
            <span>
              {effectiveStatus === 'redeemed'
                ? 'Voucher already redeemed'
                : 'Voucher validity expired'}
            </span>
            <span className="font-mono text-[#777F79] line-through">
              {reward.code}
            </span>
          </div>
        )}
      </div>
    </div>
  );
};
