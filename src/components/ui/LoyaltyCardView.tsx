import React from 'react';
import { MapPin, QrCode, ChevronRight, Gift, Ticket } from 'lucide-react';
import { LoyaltyCard, RewardProgram, Shop } from '../../types/stamphy';
import { ShopAvatar } from './ShopAvatar';
import { StatusBadge } from './StatusBadge';
import { StampSlot } from './StampSlot';
import { Button } from './Button';

interface LoyaltyCardViewProps {
  card: LoyaltyCard;
  shop: Shop;
  program?: RewardProgram;
  hasPendingRequest?: boolean;
  onRequestStamp?: () => void;
  onRedeemReward?: () => void;
  onViewDetails?: () => void;
  compact?: boolean;
}

export const LoyaltyCardView: React.FC<LoyaltyCardViewProps> = ({
  card,
  shop,
  program,
  hasPendingRequest = false,
  onRequestStamp,
  onRedeemReward,
  onViewDetails,
  compact = false,
}) => {
  const remaining = Math.max(0, card.requiredStamps - card.stampsEarned);
  const isCompleted = card.status === 'completed' || remaining === 0;

  return (
    <div className="bg-white border border-[#E1E5E2] rounded-xl shadow-xs overflow-hidden flex flex-col justify-between">
      {/* Top section */}
      <div className="p-4 sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <ShopAvatar code={shop.logoCode} size="md" tone={isCompleted ? 'green' : 'dark'} />
            <div className="min-w-0">
              <h3 className="text-base font-semibold text-[#171A18] truncate">
                {shop.name}
              </h3>
              <p className="text-xs text-[#777F79] flex items-center gap-1 mt-0.5 truncate">
                <MapPin size={12} className="shrink-0" />
                <span className="truncate">{shop.area}</span>
              </p>
            </div>
          </div>
          <StatusBadge status={isCompleted ? 'completed' : 'active'} />
        </div>

        {/* Offer banner */}
        <div className="mt-4 px-3 py-2 rounded-lg bg-[#F1F3F2] border border-[#E1E5E2] flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <Gift size={15} className="text-[#3F8F62] shrink-0" />
            <span className="text-xs sm:text-sm font-medium text-[#171A18] truncate">
              {program?.offerHeadline ?? program?.name ?? 'Loyalty Reward'}
            </span>
          </div>
          <span className="text-xs font-semibold text-[#171A18] tabular-nums shrink-0">
            {card.stampsEarned}/{card.requiredStamps}
          </span>
        </div>

        {/* Stamp grid */}
        <div className="mt-4 flex flex-wrap gap-2">
          {Array.from({ length: card.requiredStamps }).map((_, idx) => (
            <StampSlot
              key={idx}
              index={idx}
              filled={idx < card.stampsEarned}
              size={compact ? 'sm' : 'md'}
            />
          ))}
        </div>

        <div className="mt-3 flex items-center justify-between text-xs text-[#777F79]">
          {isCompleted ? (
            <span className="text-[#3F8F62] font-medium">
              Card completed — reward unlocked!
            </span>
          ) : (
            <span>
              <strong className="text-[#171A18] tabular-nums">{remaining}</strong>{' '}
              {remaining === 1 ? 'stamp' : 'stamps'} remaining
            </span>
          )}
          {hasPendingRequest && (
            <span className="text-[#171A18] font-medium">1 request pending</span>
          )}
        </div>
      </div>

      {/* Perforated divider + footer actions */}
      {(onRequestStamp || onRedeemReward || onViewDetails) && (
        <div className="px-4 sm:px-5 py-3 border-t border-dashed border-[#E1E5E2] bg-[#F1F3F2]/40 flex flex-wrap items-center gap-2 justify-between">
          {isCompleted ? (
            onRedeemReward && (
              <Button size="sm" variant="primary" onClick={onRedeemReward}>
                <Ticket size={14} />
                Redeem the Reward
              </Button>
            )
          ) : (
            onRequestStamp && (
              <Button
                size="sm"
                variant={hasPendingRequest ? 'secondary' : 'primary'}
                disabled={hasPendingRequest || shop.qrStatus === 'revoked'}
                onClick={onRequestStamp}
              >
                <QrCode size={14} />
                {hasPendingRequest
                  ? 'Pending Approval'
                  : shop.qrStatus === 'revoked'
                  ? 'QR Paused'
                  : 'Request Stamp'}
              </Button>
            )
          )}
          {onViewDetails && (
            <Button size="sm" variant="ghost" onClick={onViewDetails} className="ml-auto">
              View Details
              <ChevronRight size={14} />
            </Button>
          )}
        </div>
      )}
    </div>
  );
};
