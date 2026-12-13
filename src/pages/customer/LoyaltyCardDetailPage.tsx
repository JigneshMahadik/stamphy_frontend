import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, MapPin, Clock, Gift, QrCode, Ticket } from 'lucide-react';
import { CustomerLayout } from '../../layouts/CustomerLayout';
import { ShopAvatar } from '../../components/ui/ShopAvatar';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { StampSlot } from '../../components/ui/StampSlot';
import { Button } from '../../components/ui/Button';
import { RewardCodeModal } from '../../components/ui/RewardCodeModal';
import { useStamphy } from '../../store/StamphyContext';
import { CustomerReward } from '../../types/stamphy';
import {
  formatRewardDateLabel,
  getEffectiveRewardStatus,
  isRewardExpired,
} from '../../utils/rewards';

export const LoyaltyCardDetailPage: React.FC = () => {
  const { cardId } = useParams();
  const navigate = useNavigate();
  const {
    state,
    currentUser,
    getActiveProgramForShop,
    submitStampRequest,
    ensureCompletedCardReward,
  } = useStamphy();

  const [selectedReward, setSelectedReward] = useState<CustomerReward | null>(null);

  if (!currentUser) return null;

  const card = state.loyaltyCards.find(
    (c) => c.id === cardId && c.customerId === currentUser.id
  );
  const shop = card ? state.shops.find((s) => s.id === card.shopId) : undefined;

  if (!card || !shop) {
    return (
      <CustomerLayout>
        <div className="bg-white border border-[#E1E5E2] rounded-xl p-8 text-center">
          <p className="text-base font-semibold text-[#171A18]">Loyalty card not found</p>
          <Button
            className="mt-4"
            variant="secondary"
            onClick={() => navigate('/customer/loyalty-cards')}
          >
            Back to My Loyalty Cards
          </Button>
        </div>
      </CustomerLayout>
    );
  }

  const program =
    state.rewardPrograms.find((p) => p.id === card.programId) ??
    getActiveProgramForShop(shop.id);

  const shopRequests = state.stampRequests.filter(
    (r) => r.customerId === currentUser.id && r.shopId === shop.id
  );
  const hasPending = shopRequests.some((r) => r.status === 'pending');

  const shopRewards = state.rewards.filter(
    (r) => r.customerId === currentUser.id && r.shopId === shop.id
  );
  const availableReward = shopRewards.find(
    (r) => getEffectiveRewardStatus(r) === 'available'
  );
  const remaining = Math.max(0, card.requiredStamps - card.stampsEarned);
  const isCompleted = card.status === 'completed' || remaining === 0;

  return (
    <CustomerLayout>
      <div className="max-w-3xl space-y-5">
        <button
          type="button"
          onClick={() => navigate('/customer/loyalty-cards')}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#777F79] hover:text-[#171A18]"
        >
          <ArrowLeft size={14} />
          Back to My Loyalty Cards
        </button>

        {/* Shop Info & Card Progress */}
        <div className="bg-white border border-[#E1E5E2] rounded-xl p-5 sm:p-6 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <ShopAvatar code={shop.logoCode} size="lg" tone={isCompleted ? 'green' : 'dark'} />
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-xl font-bold text-[#171A18]">{shop.name}</h1>
                  <StatusBadge status={isCompleted ? 'completed' : 'active'} />
                </div>
                <p className="text-xs sm:text-sm text-[#777F79] mt-1 flex items-center gap-1.5">
                  <MapPin size={13} />
                  {shop.address}
                </p>
                <p className="text-xs text-[#777F79] mt-0.5 flex items-center gap-1.5">
                  <Clock size={13} />
                  {shop.hours}
                </p>
              </div>
            </div>

            {isCompleted ? (
              <Button
                variant="primary"
                onClick={async () => {
                  const reward = availableReward ?? (await ensureCompletedCardReward(card.id));
                  if (reward) {
                    setSelectedReward(reward);
                  } else {
                    navigate('/customer/rewards');
                  }
                }}
              >
                <Ticket size={15} />
                Redeem the Reward
              </Button>
            ) : (
              <Button
                variant={hasPending ? 'secondary' : 'primary'}
                disabled={hasPending || shop.qrStatus === 'revoked'}
                onClick={async () => {
                  const res = await submitStampRequest(shop.id);
                  if (res.ok) navigate('/customer/stamp-requests');
                }}
              >
                <QrCode size={15} />
                {hasPending
                  ? 'Request Pending'
                  : shop.qrStatus === 'revoked'
                  ? 'QR Paused'
                  : 'Request Stamp'}
              </Button>
            )}
          </div>

          {/* Stamp Progress Grid */}
          <div className="mt-6 p-4 sm:p-5 rounded-xl bg-[#F1F3F2]/70 border border-[#E1E5E2]">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-semibold text-[#171A18]">
                Stamp Card Progress
              </span>
              <span className="text-sm font-bold text-[#171A18] tabular-nums">
                {card.stampsEarned} / {card.requiredStamps} stamps
              </span>
            </div>
            <div className="flex flex-wrap gap-2.5">
              {Array.from({ length: card.requiredStamps }).map((_, idx) => (
                <StampSlot
                  key={idx}
                  index={idx}
                  filled={idx < card.stampsEarned}
                  size="lg"
                />
              ))}
            </div>
            <p className="mt-3 text-xs text-[#777F79]">
              {isCompleted
                ? 'Reward unlocked! Present your one-time voucher code at the counter.'
                : `${remaining} more approved ${remaining === 1 ? 'stamp' : 'stamps'} needed to unlock your reward.`}
            </p>
          </div>

          {/* Reward Conditions */}
          {program && (
            <div className="mt-5 p-4 rounded-xl border border-[#E1E5E2] bg-white">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#171A18]">
                <Gift size={16} className="text-[#3F8F62]" />
                <span>
                  {program.offerHeadline} — {program.name}
                </span>
              </div>
              <p className="mt-1 text-xs text-[#777F79] leading-relaxed">
                {program.description}
              </p>
              <p className="mt-2 text-[11px] text-[#777F79]">
                Conditions: {program.terms} · Validity: {program.validityDays} days after unlock.
              </p>
            </div>
          )}
        </div>

        {/* Available Reward Unlocked Banner */}
        {availableReward && (
          <div className="bg-[#E8F2EB] border border-[#C9E2D2] rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="h-10 w-10 rounded-lg bg-[#3F8F62] text-white flex items-center justify-center shrink-0">
                <Ticket size={19} />
              </div>
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#3F8F62]">
                  Reward Unlocked
                </span>
                <h2 className="text-base font-semibold text-[#171A18]">
                  {availableReward.title}
                </h2>
                <p className="text-xs text-[#777F79] mt-0.5">
                  One-time code:{' '}
                  <strong className="font-mono text-[#171A18]">
                    {availableReward.code}
                  </strong>{' '}
                  · {isRewardExpired(availableReward) ? 'Expired' : 'Expires'} {availableReward.expiresAt}
                </p>
              </div>
            </div>
            <Button variant="primary" size="sm" onClick={() => setSelectedReward(availableReward)}>
              Redeem the Reward
            </Button>
          </div>
        )}

        {/* Reward Redemption History at this shop */}
        {shopRewards.length > 0 && (
          <div className="bg-white border border-[#E1E5E2] rounded-xl p-5 shadow-xs">
            <h2 className="text-sm font-semibold text-[#171A18] mb-3">
              Reward Status at {shop.name}
            </h2>
            <div className="divide-y divide-[#E1E5E2]">
              {shopRewards.map((rw) => (
                <div
                  key={rw.id}
                  className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                >
                  <div>
                    <p className="text-sm font-medium text-[#171A18]">{rw.title}</p>
                    <p className="text-xs text-[#777F79]">
                      Unlocked {rw.unlockedAt} · {formatRewardDateLabel(rw, ' ')}
                    </p>
                  </div>
                  <StatusBadge status={getEffectiveRewardStatus(rw)} />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Request History for this Shop */}
        <div className="bg-white border border-[#E1E5E2] rounded-xl p-5 shadow-xs">
          <h2 className="text-sm font-semibold text-[#171A18] mb-3">
            Stamp Request History ({shopRequests.length})
          </h2>
          {shopRequests.length === 0 ? (
            <p className="text-xs text-[#777F79] py-4">
              No stamp requests recorded for {shop.name} yet.
            </p>
          ) : (
            <div className="divide-y divide-[#E1E5E2]">
              {shopRequests.map((req) => (
                <div
                  key={req.id}
                  className="py-3 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                >
                  <div>
                    <p className="text-sm font-medium text-[#171A18]">
                      Request <span className="font-mono">#{req.code}</span>
                    </p>
                    <p className="text-xs text-[#777F79]">
                      {req.dateLabel} at {req.timeLabel}
                    </p>
                    {req.status === 'pending' && (
                      <p className="text-xs text-[#171A18] mt-1">
                        Your stamp request is waiting for merchant approval.
                      </p>
                    )}
                    {req.status === 'rejected' && req.rejectionReason && (
                      <p className="text-xs text-[#D65B5B] mt-1">
                        Reason: {req.rejectionReason}
                      </p>
                    )}
                  </div>
                  <StatusBadge status={req.status} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <RewardCodeModal
        reward={selectedReward}
        onClose={() => setSelectedReward(null)}
      />
    </CustomerLayout>
  );
};
