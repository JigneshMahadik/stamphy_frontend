import React, { useState } from 'react';
import { Gift, CheckCircle2, Hourglass } from 'lucide-react';
import { CustomerLayout } from '../../layouts/CustomerLayout';
import { RewardVoucherCard } from '../../components/ui/RewardVoucherCard';
import { RewardCodeModal } from '../../components/ui/RewardCodeModal';
import { EmptyState } from '../../components/ui/EmptyState';
import { useStamphy } from '../../store/StamphyContext';
import { CustomerReward, RewardStatus } from '../../types/stamphy';
import { getEffectiveRewardStatus } from '../../utils/rewards';

const TABS: { key: RewardStatus; label: string }[] = [
  { key: 'available', label: 'Available' },
  { key: 'redeemed', label: 'Redeemed' },
  { key: 'expired', label: 'Expired' },
];

export const MyRewardsPage: React.FC = () => {
  const { state, currentUser } = useStamphy();
  const [activeTab, setActiveTab] = useState<RewardStatus>('available');
  const [selectedReward, setSelectedReward] = useState<CustomerReward | null>(null);

  if (!currentUser) return null;

  const myRewards = state.rewards.filter((r) => r.customerId === currentUser.id);
  const filtered = myRewards.filter(
    (r) => getEffectiveRewardStatus(r) === activeTab
  );

  const emptyMeta: Record<
    RewardStatus,
    { icon: React.ReactNode; title: string; desc: string }
  > = {
    available: {
      icon: <Gift size={22} />,
      title: 'No available rewards right now',
      desc: 'Fill up the stamp slots on any active loyalty card to unlock a one-time reward voucher.',
    },
    redeemed: {
      icon: <CheckCircle2 size={22} />,
      title: 'No redeemed rewards yet',
      desc: 'Rewards redeemed at shop counters will move here and their codes cannot be reused.',
    },
    expired: {
      icon: <Hourglass size={22} />,
      title: 'No expired rewards',
      desc: 'Rewards past their validity date appear here for your reference.',
    },
  };

  return (
    <CustomerLayout>
      <div className="space-y-5">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#171A18]">My Rewards</h1>
          <p className="text-sm text-[#777F79] mt-0.5">
            Show your one-time voucher code to the merchant at checkout to redeem your reward.
          </p>
        </div>

        {/* 3 Tabs */}
        <div className="bg-white border border-[#E1E5E2] rounded-xl p-1.5 inline-flex flex-wrap gap-1">
          {TABS.map((tab) => {
            const count = myRewards.filter(
              (r) => getEffectiveRewardStatus(r) === tab.key
            ).length;
            const active = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium transition flex items-center gap-2 ${
                  active
                    ? 'bg-[#171A18] text-white'
                    : 'text-[#777F79] hover:text-[#171A18] hover:bg-[#F1F3F2]'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`px-1.5 py-0.5 rounded-full text-[11px] tabular-nums ${
                    active
                      ? 'bg-white/20 text-white'
                      : 'bg-[#F1F3F2] text-[#777F79]'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            icon={emptyMeta[activeTab].icon}
            title={emptyMeta[activeTab].title}
            description={emptyMeta[activeTab].desc}
          />
        ) : (
          <div className="grid md:grid-cols-2 gap-4">
            {filtered.map((reward) => (
              <RewardVoucherCard
                key={reward.id}
                reward={reward}
                onViewCode={
                  getEffectiveRewardStatus(reward) === 'available'
                    ? setSelectedReward
                    : undefined
                }
              />
            ))}
          </div>
        )}
      </div>

      <RewardCodeModal
        reward={selectedReward}
        onClose={() => setSelectedReward(null)}
      />
    </CustomerLayout>
  );
};
