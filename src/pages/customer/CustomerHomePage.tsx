import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  QrCode,
  Compass,
  Store,
  Stamp,
  Gift,
  ArrowRight,
  Clock,
} from 'lucide-react';
import { CustomerLayout } from '../../layouts/CustomerLayout';
import { Button } from '../../components/ui/Button';
import { LoyaltyCardView } from '../../components/ui/LoyaltyCardView';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { ShopAvatar } from '../../components/ui/ShopAvatar';
import { RewardVoucherCard } from '../../components/ui/RewardVoucherCard';
import { RewardCodeModal } from '../../components/ui/RewardCodeModal';
import { EmptyState } from '../../components/ui/EmptyState';
import { useStamphy } from '../../store/StamphyContext';
import { CustomerReward } from '../../types/stamphy';

export const CustomerHomePage: React.FC = () => {
  const {
    state,
    currentUser,
    getActiveProgramForShop,
    submitStampRequest,
    ensureCompletedCardReward,
  } = useStamphy();
  const navigate = useNavigate();
  const [selectedReward, setSelectedReward] = useState<CustomerReward | null>(null);

  if (!currentUser) return null;

  const myCards = state.loyaltyCards.filter((c) => c.customerId === currentUser.id);
  const myRequests = state.stampRequests.filter((r) => r.customerId === currentUser.id);
  const myRewards = state.rewards.filter((r) => r.customerId === currentUser.id);
  const availableRewards = myRewards.filter((r) => r.status === 'available');

  const totalApprovedStamps = myCards.reduce(
    (sum, c) => sum + c.totalLifetimeStamps,
    0
  );

  return (
    <CustomerLayout>
      <div className="space-y-6">
        {/* Hero Action Card */}
        <section className="bg-white border border-[#E1E5E2] rounded-xl p-5 sm:p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#3F8F62]">
              <QrCode size={14} />
              Ready at the counter?
            </span>
            <h1 className="mt-1 text-xl sm:text-2xl font-bold text-[#171A18]">
              Scan a shop QR to earn your next stamp
            </h1>
            <p className="mt-1 text-sm text-[#777F79] max-w-xl">
              Scan the merchant&apos;s permanent Stamphy QR sticker or browse participating neighborhood shops to track your loyalty progress.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 shrink-0">
            <Button variant="primary" size="lg" onClick={() => navigate('/scan')}>
              <QrCode size={17} />
              Scan Shop QR
            </Button>
            <Button
              variant="secondary"
              size="lg"
              onClick={() => navigate('/customer/explore-shops')}
            >
              <Compass size={17} />
              Explore Shops
            </Button>
          </div>
        </section>

        {/* Summary Metrics */}
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white border border-[#E1E5E2] rounded-xl p-4 sm:p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-[#777F79]">Shops Joined</p>
              <p className="mt-1 text-2xl font-bold text-[#171A18] tabular-nums">
                {myCards.length}
              </p>
            </div>
            <div className="h-10 w-10 rounded-lg bg-[#F1F3F2] text-[#171A18] flex items-center justify-center">
              <Store size={19} />
            </div>
          </div>

          <div className="bg-white border border-[#E1E5E2] rounded-xl p-4 sm:p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-[#777F79]">Total Approved Stamps</p>
              <p className="mt-1 text-2xl font-bold text-[#3F8F62] tabular-nums">
                {totalApprovedStamps}
              </p>
            </div>
            <div className="h-10 w-10 rounded-lg bg-[#E8F2EB] text-[#3F8F62] flex items-center justify-center">
              <Stamp size={19} />
            </div>
          </div>

          <div className="bg-white border border-[#E1E5E2] rounded-xl p-4 sm:p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-[#777F79]">Available Rewards</p>
              <p className="mt-1 text-2xl font-bold text-[#171A18] tabular-nums">
                {availableRewards.length}
              </p>
            </div>
            <div className="h-10 w-10 rounded-lg bg-[#E8F2EB] text-[#3F8F62] flex items-center justify-center">
              <Gift size={19} />
            </div>
          </div>
        </section>

        {/* Recently Visited Shops */}
        <section>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-semibold text-[#171A18]">
              Recently Visited Shops
            </h2>
            <button
              type="button"
              onClick={() => navigate('/customer/loyalty-cards')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#3F8F62] hover:text-[#32764F]"
            >
              View all cards
              <ArrowRight size={13} />
            </button>
          </div>

          {myCards.length === 0 ? (
            <EmptyState
              icon={<Store size={22} />}
              title="No loyalty cards yet"
              description="Scan a shop's QR code or explore nearby businesses to start collecting your first stamp."
              action={
                <Button variant="primary" size="sm" onClick={() => navigate('/customer/explore-shops')}>
                  Explore Shops
                </Button>
              }
            />
          ) : (
            <div className="grid md:grid-cols-2 gap-4">
              {myCards.slice(0, 2).map((card) => {
                const shop = state.shops.find((s) => s.id === card.shopId);
                if (!shop) return null;
                const program = getActiveProgramForShop(shop.id);
                const hasPending = myRequests.some(
                  (r) => r.shopId === shop.id && r.status === 'pending'
                );

                return (
                  <LoyaltyCardView
                    key={card.id}
                    card={card}
                    shop={shop}
                    program={program}
                    hasPendingRequest={hasPending}
                    onRequestStamp={async () => {
                      const res = await submitStampRequest(shop.id);
                      if (res.ok) navigate('/customer/stamp-requests');
                    }}
                    onRedeemReward={async () => {
                      const reward = await ensureCompletedCardReward(card.id);
                      if (reward) {
                        setSelectedReward(reward);
                      } else {
                        navigate('/customer/rewards');
                      }
                    }}
                    onViewDetails={() => navigate(`/customer/loyalty-cards/${card.id}`)}
                  />
                );
              })}
            </div>
          )}
        </section>

        {/* Two-column lower preview: Recent Stamp Requests + Available Rewards */}
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Recent Stamp Request Activity */}
          <section className="bg-white border border-[#E1E5E2] rounded-xl p-5 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-semibold text-[#171A18]">
                Recent Stamp Requests
              </h2>
              <button
                type="button"
                onClick={() => navigate('/customer/stamp-requests')}
                className="text-xs font-semibold text-[#3F8F62] hover:text-[#32764F]"
              >
                See all
              </button>
            </div>

            {myRequests.length === 0 ? (
              <div className="py-8 text-center text-xs text-[#777F79]">
                <Clock size={22} className="mx-auto mb-2 text-[#777F79]/70" />
                No stamp requests submitted yet.
              </div>
            ) : (
              <div className="divide-y divide-[#E1E5E2]">
                {myRequests.slice(0, 4).map((req) => (
                  <div
                    key={req.id}
                    className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <ShopAvatar code={req.shopLogoCode} size="sm" tone="neutral" />
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-[#171A18] truncate">
                          {req.shopName}
                        </p>
                        <p className="text-xs text-[#777F79]">
                          Code <span className="font-mono text-[#171A18]">#{req.code}</span> · {req.dateLabel}, {req.timeLabel}
                        </p>
                      </div>
                    </div>
                    <StatusBadge status={req.status} />
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Available Rewards Preview */}
          <section>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-base font-semibold text-[#171A18]">
                Available Rewards
              </h2>
              <button
                type="button"
                onClick={() => navigate('/customer/rewards')}
                className="text-xs font-semibold text-[#3F8F62] hover:text-[#32764F]"
              >
                All rewards
              </button>
            </div>

            {availableRewards.length === 0 ? (
              <EmptyState
                icon={<Gift size={22} />}
                title="No available rewards yet"
                description="Complete the required stamps on any loyalty card to unlock your reward voucher."
              />
            ) : (
              <div className="space-y-3">
                {availableRewards.slice(0, 2).map((reward) => (
                  <RewardVoucherCard
                    key={reward.id}
                    reward={reward}
                    onViewCode={setSelectedReward}
                  />
                ))}
              </div>
            )}
          </section>
        </div>
      </div>

      <RewardCodeModal
        reward={selectedReward}
        onClose={() => setSelectedReward(null)}
      />
    </CustomerLayout>
  );
};
