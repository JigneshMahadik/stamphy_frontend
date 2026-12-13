import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CreditCard, QrCode } from 'lucide-react';
import { CustomerLayout } from '../../layouts/CustomerLayout';
import { LoyaltyCardView } from '../../components/ui/LoyaltyCardView';
import { RewardCodeModal } from '../../components/ui/RewardCodeModal';
import { EmptyState } from '../../components/ui/EmptyState';
import { Button } from '../../components/ui/Button';
import { useStamphy } from '../../store/StamphyContext';
import { CustomerReward } from '../../types/stamphy';

export const MyLoyaltyCardsPage: React.FC = () => {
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

  const activeCards = myCards.filter(
    (c) => c.status === 'active' && c.stampsEarned < c.requiredStamps
  );
  const completedCards = myCards.filter(
    (c) => c.status === 'completed' || c.stampsEarned >= c.requiredStamps
  );

  return (
    <CustomerLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-[#171A18]">
              My Loyalty Cards
            </h1>
            <p className="text-sm text-[#777F79] mt-0.5">
              Stamps become filled only after the merchant approves your stamp request.
            </p>
          </div>
          <Button variant="primary" size="sm" onClick={() => navigate('/scan')}>
            <QrCode size={15} />
            Scan Shop QR
          </Button>
        </div>

        {/* Active Cards */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-[#777F79]">
              Active Cards ({activeCards.length})
            </h2>
          </div>

          {activeCards.length === 0 ? (
            <EmptyState
              icon={<CreditCard size={22} />}
              title="No active loyalty cards"
              description="Visit a participating shop or scan its QR sticker to start a new digital loyalty card."
              action={
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => navigate('/customer/explore-shops')}
                >
                  Explore Shops
                </Button>
              }
            />
          ) : (
            <div className="grid md:grid-cols-2 gap-4">
              {activeCards.map((card) => {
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
                    onViewDetails={() => navigate(`/customer/loyalty-cards/${card.id}`)}
                  />
                );
              })}
            </div>
          )}
        </section>

        {/* Completed Cards */}
        <section className="space-y-3">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-[#777F79]">
            Completed Cards ({completedCards.length})
          </h2>

          {completedCards.length === 0 ? (
            <div className="bg-white border border-[#E1E5E2] rounded-xl p-6 text-center text-sm text-[#777F79]">
              Completed cards will appear here once you collect all required stamps at a shop.
            </div>
          ) : (
            <div className="grid md:grid-cols-2 gap-4">
              {completedCards.map((card) => {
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
      </div>

      <RewardCodeModal
        reward={selectedReward}
        onClose={() => setSelectedReward(null)}
      />
    </CustomerLayout>
  );
};
