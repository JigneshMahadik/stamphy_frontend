import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Clock, CheckCircle2, XCircle, Hourglass, QrCode } from 'lucide-react';
import { CustomerLayout } from '../../layouts/CustomerLayout';
import { ShopAvatar } from '../../components/ui/ShopAvatar';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { EmptyState } from '../../components/ui/EmptyState';
import { Button } from '../../components/ui/Button';
import { useStamphy } from '../../store/StamphyContext';
import { RequestStatus } from '../../types/stamphy';

const TABS: { key: RequestStatus; label: string }[] = [
  { key: 'pending', label: 'Pending' },
  { key: 'approved', label: 'Approved' },
  { key: 'rejected', label: 'Rejected' },
  { key: 'expired', label: 'Expired' },
];

export const CustomerRequestsPage: React.FC = () => {
  const { state, currentUser } = useStamphy();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<RequestStatus>('pending');

  if (!currentUser) return null;

  const myRequests = state.stampRequests.filter((r) => r.customerId === currentUser.id);
  const filtered = myRequests.filter((r) => r.status === activeTab);

  const emptyMeta: Record<
    RequestStatus,
    { icon: React.ReactNode; title: string; desc: string }
  > = {
    pending: {
      icon: <Clock size={22} />,
      title: 'No pending stamp requests',
      desc: 'Scan a shop QR code after making a purchase to submit a new stamp request.',
    },
    approved: {
      icon: <CheckCircle2 size={22} />,
      title: 'No approved requests yet',
      desc: 'Approved requests automatically add a green stamp to your shop loyalty card.',
    },
    rejected: {
      icon: <XCircle size={22} />,
      title: 'No rejected requests',
      desc: 'Declined stamp requests and any merchant notes appear here.',
    },
    expired: {
      icon: <Hourglass size={22} />,
      title: 'No expired requests',
      desc: 'Requests that timed out before merchant verification are listed here.',
    },
  };

  return (
    <CustomerLayout>
      <div className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-[#171A18]">
              Stamp Requests
            </h1>
            <p className="text-sm text-[#777F79] mt-0.5">
              Track every QR stamp request waiting for or decided by merchants.
            </p>
          </div>
          <Button variant="primary" size="sm" onClick={() => navigate('/scan')}>
            <QrCode size={15} />
            Scan Shop QR
          </Button>
        </div>

        {/* 4 Status Tabs */}
        <div className="bg-white border border-[#E1E5E2] rounded-xl p-1.5 inline-flex flex-wrap gap-1">
          {TABS.map((tab) => {
            const count = myRequests.filter((r) => r.status === tab.key).length;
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

        {/* List / Empty State */}
        {filtered.length === 0 ? (
          <EmptyState
            icon={emptyMeta[activeTab].icon}
            title={emptyMeta[activeTab].title}
            description={emptyMeta[activeTab].desc}
            action={
              activeTab === 'pending' ? (
                <Button variant="primary" size="sm" onClick={() => navigate('/scan')}>
                  Scan Shop QR
                </Button>
              ) : undefined
            }
          />
        ) : (
          <div className="space-y-3">
            {filtered.map((req) => (
              <div
                key={req.id}
                className="bg-white border border-[#E1E5E2] rounded-xl p-4 sm:p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-3.5 min-w-0">
                  <ShopAvatar
                    code={req.shopLogoCode}
                    size="md"
                    tone={
                      req.status === 'approved'
                        ? 'green'
                        : req.status === 'rejected'
                        ? 'neutral'
                        : 'dark'
                    }
                  />
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm sm:text-base font-semibold text-[#171A18]">
                        {req.shopName}
                      </h3>
                      <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded bg-[#F1F3F2] text-[#171A18]">
                        Code #{req.code}
                      </span>
                    </div>
                    <p className="text-xs text-[#777F79] mt-1">
                      {req.dateLabel} · {req.timeLabel}
                    </p>

                    {req.status === 'pending' && (
                      <p className="mt-2 text-xs font-medium text-[#171A18] bg-[#F1F3F2] border border-[#E1E5E2] rounded-lg px-3 py-1.5 inline-block">
                        Your stamp request is waiting for merchant approval.
                      </p>
                    )}

                    {req.status === 'approved' && (
                      <p className="mt-2 text-xs text-[#3F8F62] font-medium">
                        Approved by merchant · +1 stamp added to your card
                      </p>
                    )}

                    {req.status === 'rejected' && (
                      <p className="mt-2 text-xs text-[#D65B5B]">
                        {req.rejectionReason || 'Declined by merchant.'}
                      </p>
                    )}

                    {req.status === 'expired' && (
                      <p className="mt-2 text-xs text-[#777F79]">
                        Request expired without merchant confirmation.
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between sm:flex-col sm:items-end gap-2 shrink-0">
                  <StatusBadge status={req.status} />
                  <button
                    type="button"
                    onClick={() => {
                      const card = state.loyaltyCards.find((c) => c.id === req.cardId);
                      if (card) navigate(`/customer/loyalty-cards/${card.id}`);
                    }}
                    className="text-xs font-medium text-[#3F8F62] hover:underline"
                  >
                    View Card
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </CustomerLayout>
  );
};
