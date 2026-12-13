import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  MapPin,
  Clock,
  Gift,
  QrCode,
  CheckCircle2,
  AlertTriangle,
  ArrowLeft,
  Store,
  ShieldCheck,
  Ticket,
} from 'lucide-react';
import { PublicLayout } from '../../layouts/PublicLayout';
import { ShopAvatar } from '../../components/ui/ShopAvatar';
import { Button } from '../../components/ui/Button';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { StampSlot } from '../../components/ui/StampSlot';
import { RewardCodeModal } from '../../components/ui/RewardCodeModal';
import { useStamphy } from '../../store/StamphyContext';
import { CustomerReward, StampRequest } from '../../types/stamphy';

export const PublicShopPage: React.FC = () => {
  const { shopSlug = '' } = useParams();
  const navigate = useNavigate();
  const {
    state,
    currentUser,
    getShopBySlug,
    getActiveProgramForShop,
    submitStampRequest,
    ensureCompletedCardReward,
  } = useStamphy();

  const [submittedRequest, setSubmittedRequest] = useState<StampRequest | null>(null);
  const [submitError, setSubmitError] = useState('');
  const [selectedReward, setSelectedReward] = useState<CustomerReward | null>(null);

  const shop = getShopBySlug(shopSlug);

  if (!shop) {
    return (
      <PublicLayout>
        <div className="max-w-lg mx-auto px-4 py-16 text-center">
          <div className="bg-white border border-[#E1E5E2] rounded-xl p-8">
            <Store size={32} className="mx-auto text-[#777F79]" />
            <h1 className="mt-4 text-lg font-bold text-[#171A18]">Shop not found</h1>
            <p className="mt-1.5 text-sm text-[#777F79]">
              We couldn&apos;t locate a loyalty card for <span className="font-mono">/s/{shopSlug}</span>.
            </p>
            <div className="mt-6 flex justify-center gap-3">
              <Button variant="secondary" onClick={() => navigate('/scan')}>
                Open QR Scanner
              </Button>
              <Button variant="primary" onClick={() => navigate('/')}>
                Go Home
              </Button>
            </div>
          </div>
        </div>
      </PublicLayout>
    );
  }

  const program = getActiveProgramForShop(shop.id);
  const isCustomer = currentUser?.role === 'customer';
  const isMerchant = currentUser?.role === 'merchant';

  const customerCard = isCustomer
    ? state.loyaltyCards.find(
        (c) => c.customerId === currentUser.id && c.shopId === shop.id
      )
    : undefined;

  const existingPending = isCustomer
    ? state.stampRequests.find(
        (r) =>
          r.customerId === currentUser.id &&
          r.shopId === shop.id &&
          r.status === 'pending'
      )
    : undefined;

  const activePending = submittedRequest ?? existingPending ?? null;
  const requiredStamps = customerCard?.requiredStamps ?? program?.requiredStamps ?? 5;
  const earnedStamps = customerCard?.stampsEarned ?? 0;
  const isCardCompleted = Boolean(
    customerCard && (customerCard.status === 'completed' || earnedStamps >= requiredStamps)
  );

  const handleRequestStamp = async () => {
    setSubmitError('');
    if (!currentUser) {
      navigate(`/login?returnTo=${encodeURIComponent(`/s/${shop.slug}`)}`);
      return;
    }
    if (!isCustomer) {
      setSubmitError('Switch to a Customer account to request stamps.');
      return;
    }

    const res = await submitStampRequest(shop.id);
    if (!res.ok) {
      setSubmitError(res.error || 'Could not submit request.');
      return;
    }
    if (res.request) {
      setSubmittedRequest(res.request);
    }
  };

  return (
    <PublicLayout>
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-5">
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() =>
              isCustomer ? navigate('/customer/explore-shops') : navigate(-1)
            }
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#777F79] hover:text-[#171A18]"
          >
            <ArrowLeft size={14} />
            Back
          </button>
          <span className="text-xs font-mono text-[#777F79]">
            yourapp.com/s/{shop.slug}
          </span>
        </div>

        {/* Shop Header Card */}
        <div className="bg-white border border-[#E1E5E2] rounded-xl p-5 sm:p-6 shadow-xs">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-3.5 min-w-0">
              <ShopAvatar code={shop.logoCode} size="lg" />
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-xl font-bold text-[#171A18]">{shop.name}</h1>
                  <span className="text-xs px-2 py-0.5 rounded-md bg-[#F1F3F2] text-[#777F79] font-medium">
                    {shop.category}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-[#777F79] mt-1 flex items-start gap-1.5">
                  <MapPin size={14} className="shrink-0 mt-0.5" />
                  <span>{shop.address}</span>
                </p>
                <p className="text-xs text-[#777F79] mt-1 flex items-center gap-1.5">
                  <Clock size={13} className="shrink-0" />
                  <span>{shop.hours}</span>
                </p>
              </div>
            </div>
            <StatusBadge
              status={shop.qrStatus === 'active' ? 'active' : 'revoked'}
              label={shop.qrStatus === 'active' ? 'QR Active' : 'QR Revoked'}
            />
          </div>

          <p className="mt-4 text-sm text-[#777F79] leading-relaxed">
            {shop.description}
          </p>

          {program && (
            <div className="mt-5 p-4 rounded-xl bg-[#E8F2EB]/60 border border-[#C9E2D2]">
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
                Terms: {program.terms} · Reward valid {program.validityDays} days after unlock.
              </p>
            </div>
          )}
        </div>

        {/* Revoked QR Notice */}
        {shop.qrStatus === 'revoked' && (
          <div className="bg-[#F9EAEA] border border-[#EFCFCF] rounded-xl p-4 flex items-start gap-3">
            <AlertTriangle size={18} className="text-[#D65B5B] shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-[#171A18]">
                This shop&apos;s QR code is currently paused
              </p>
              <p className="text-xs text-[#777F79] mt-0.5">
                New stamp requests cannot be submitted right now. Your existing stamps and rewards remain safely saved.
              </p>
            </div>
          </div>
        )}

        {/* Customer Loyalty Card / Request Action */}
        <div className="bg-white border border-[#E1E5E2] rounded-xl p-5 sm:p-6 shadow-xs">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold text-[#171A18]">
                {customerCard ? 'Your Loyalty Card' : 'Digital Stamp Card Preview'}
              </h2>
              <p className="text-xs text-[#777F79] mt-0.5">
                {customerCard
                  ? `${earnedStamps} of ${requiredStamps} stamps earned`
                  : `Collect ${requiredStamps} approved stamps to unlock this reward`}
              </p>
            </div>
            <span className="text-sm font-bold text-[#171A18] tabular-nums">
              {earnedStamps}/{requiredStamps}
            </span>
          </div>

          <div className="mt-4 flex flex-wrap gap-2.5">
            {Array.from({ length: requiredStamps }).map((_, idx) => (
              <StampSlot key={idx} index={idx} filled={idx < earnedStamps} size="lg" />
            ))}
          </div>

          {/* Post-Request Pending Confirmation */}
          {activePending ? (
            <div className="mt-6 p-4 sm:p-5 rounded-xl bg-[#F1F3F2] border border-[#E1E5E2]">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 size={20} className="text-[#3F8F62] shrink-0" />
                  <div>
                    <p className="text-sm font-semibold text-[#171A18]">
                      Stamp Request Submitted
                    </p>
                    <p className="text-xs text-[#777F79] mt-0.5">
                      Your stamp request is waiting for merchant approval.
                    </p>
                  </div>
                </div>
                <StatusBadge status="pending" />
              </div>

              <div className="mt-4 bg-white border border-[#E1E5E2] rounded-lg px-4 py-3 flex items-center justify-between">
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-[#777F79] font-medium">
                    Request Code
                  </p>
                  <p className="text-lg font-bold font-mono text-[#171A18] tabular-nums">
                    #{activePending.code}
                  </p>
                </div>
                <div className="text-right text-xs text-[#777F79]">
                  <p>{activePending.dateLabel}</p>
                  <p>{activePending.timeLabel}</p>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2.5">
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => navigate('/customer/stamp-requests')}
                >
                  View My Requests
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => navigate('/customer/loyalty-cards')}
                >
                  My Loyalty Cards
                </Button>
              </div>
            </div>
          ) : isMerchant ? (
            <div className="mt-6 p-4 rounded-xl bg-[#F1F3F2] border border-[#E1E5E2] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <ShieldCheck size={18} className="text-[#3F8F62] shrink-0 mt-0.5" />
                <p className="text-xs text-[#777F79]">
                  You are signed in as a Merchant. Customers see the Request Stamp action here when scanning your QR.
                </p>
              </div>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => navigate('/merchant/analytics')}
              >
                Merchant Panel
              </Button>
            </div>
          ) : (
            <div className="mt-6 space-y-3">
              {submitError && (
                <p className="text-xs text-[#D65B5B] bg-[#F9EAEA] border border-[#EFCFCF] rounded-lg px-3 py-2">
                  {submitError}
                </p>
              )}

              {!currentUser ? (
                <div className="space-y-2.5">
                  <Button
                    variant="primary"
                    size="lg"
                    fullWidth
                    disabled={shop.qrStatus === 'revoked'}
                    onClick={handleRequestStamp}
                  >
                    <QrCode size={17} />
                    Request Stamp
                  </Button>
                  <p className="text-xs text-center text-[#777F79]">
                    New customer?{' '}
                    <button
                      type="button"
                      onClick={() =>
                        navigate(
                          `/register?role=customer&returnTo=${encodeURIComponent(
                            `/s/${shop.slug}`
                          )}`
                        )
                      }
                      className="font-semibold text-[#3F8F62] hover:underline"
                    >
                      Register in 10 seconds
                    </button>{' '}
                    and return directly to this shop card.
                  </p>
                </div>
              ) : isCardCompleted && customerCard ? (
                <Button
                  variant="primary"
                  size="lg"
                  fullWidth
                  onClick={async () => {
                    const reward = await ensureCompletedCardReward(customerCard.id);
                    if (reward) {
                      setSelectedReward(reward);
                    } else {
                      navigate('/customer/rewards');
                    }
                  }}
                >
                  <Ticket size={17} />
                  Redeem the Reward
                </Button>
              ) : (
                <Button
                  variant="primary"
                  size="lg"
                  fullWidth
                  disabled={shop.qrStatus === 'revoked'}
                  onClick={handleRequestStamp}
                >
                  <QrCode size={17} />
                  Request Stamp at {shop.name}
                </Button>
              )}
            </div>
          )}
        </div>
      </div>

      <RewardCodeModal
        reward={selectedReward}
        onClose={() => setSelectedReward(null)}
      />
    </PublicLayout>
  );
};
