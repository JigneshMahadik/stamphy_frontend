import React, { useMemo, useState } from 'react';
import { Inbox, CheckCircle2, XCircle, Hourglass, Check, X } from 'lucide-react';
import { MerchantLayout } from '../../layouts/MerchantLayout';
import { SearchInput } from '../../components/ui/SearchInput';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { Button } from '../../components/ui/Button';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { EmptyState } from '../../components/ui/EmptyState';
import { useStamphy } from '../../store/StamphyContext';
import { RequestStatus, StampRequest } from '../../types/stamphy';

const TABS: { key: RequestStatus; label: string }[] = [
  { key: 'pending', label: 'Pending' },
  { key: 'approved', label: 'Approved' },
  { key: 'rejected', label: 'Rejected' },
  { key: 'expired', label: 'Expired' },
];

export const MerchantRequestsPage: React.FC = () => {
  const { state, currentShop, approveStampRequest, rejectStampRequest } =
    useStamphy();

  const [activeTab, setActiveTab] = useState<RequestStatus>('pending');
  const [search, setSearch] = useState('');
  const [approveTarget, setApproveTarget] = useState<StampRequest | null>(null);
  const [rejectTarget, setRejectTarget] = useState<StampRequest | null>(null);

  if (!currentShop) return null;

  const shopRequests = state.stampRequests.filter((r) => r.shopId === currentShop.id);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return shopRequests.filter((req) => {
      if (req.status !== activeTab) return false;
      if (q) {
        const hay = `${req.customerName} ${req.code} ${req.customerMobileMasked}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [shopRequests, activeTab, search]);

  const emptyMeta: Record<
    RequestStatus,
    { icon: React.ReactNode; title: string; desc: string }
  > = {
    pending: {
      icon: <Inbox size={22} />,
      title: 'No pending stamp requests',
      desc: 'When customers scan your counter QR sticker and request a stamp, they will appear here for approval.',
    },
    approved: {
      icon: <CheckCircle2 size={22} />,
      title: 'No approved requests yet',
      desc: 'Requests you approve will be logged here with their verification timestamp.',
    },
    rejected: {
      icon: <XCircle size={22} />,
      title: 'No rejected requests',
      desc: 'Declined stamp requests and any notes you enter will show up here.',
    },
    expired: {
      icon: <Hourglass size={22} />,
      title: 'No expired requests',
      desc: 'Requests that timed out before verification appear here.',
    },
  };

  return (
    <MerchantLayout>
      <div className="space-y-5">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#171A18]">
            Stamp Requests
          </h1>
          <p className="text-sm text-[#777F79] mt-0.5">
            Verify customer purchases directly from this queue—no scanning of customer phones required.
          </p>
        </div>

        {/* Tabs + Search */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="bg-white border border-[#E1E5E2] rounded-xl p-1.5 inline-flex flex-wrap gap-1">
            {TABS.map((tab) => {
              const count = shopRequests.filter((r) => r.status === tab.key).length;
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

          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Search customer name or request code..."
            className="lg:w-80"
          />
        </div>

        {/* Request Cards */}
        {filtered.length === 0 ? (
          <EmptyState
            icon={emptyMeta[activeTab].icon}
            title={emptyMeta[activeTab].title}
            description={emptyMeta[activeTab].desc}
          />
        ) : (
          <div className="grid md:grid-cols-2 gap-4">
            {filtered.map((req) => {
              const card = state.loyaltyCards.find((c) => c.id === req.cardId);

              return (
                <div
                  key={req.id}
                  className="bg-white border border-[#E1E5E2] rounded-xl p-4 sm:p-5 shadow-xs flex flex-col justify-between gap-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="h-10 w-10 rounded-xl bg-[#171A18] text-white text-xs font-semibold flex items-center justify-center shrink-0">
                        {req.customerInitials}
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-sm sm:text-base font-semibold text-[#171A18] truncate">
                          {req.customerName}
                        </h3>
                        <p className="text-xs text-[#777F79]">
                          {req.customerMobileMasked}
                        </p>
                      </div>
                    </div>
                    <StatusBadge status={req.status} />
                  </div>

                  <div className="grid grid-cols-3 gap-2 p-3 rounded-lg bg-[#F1F3F2]/70 border border-[#E1E5E2] text-xs">
                    <div>
                      <span className="text-[#777F79] block">Request Code</span>
                      <span className="font-mono font-bold text-sm text-[#171A18] tabular-nums">
                        #{req.code}
                      </span>
                    </div>
                    <div>
                      <span className="text-[#777F79] block">Date</span>
                      <span className="font-medium text-[#171A18]">
                        {req.dateLabel}
                      </span>
                    </div>
                    <div>
                      <span className="text-[#777F79] block">Time</span>
                      <span className="font-medium text-[#171A18]">
                        {req.timeLabel}
                      </span>
                    </div>
                  </div>

                  {card && (
                    <p className="text-xs text-[#777F79]">
                      Current loyalty progress:{' '}
                      <strong className="text-[#171A18] tabular-nums">
                        {card.stampsEarned}/{card.requiredStamps}
                      </strong>{' '}
                      stamps
                    </p>
                  )}

                  {req.status === 'rejected' && req.rejectionReason && (
                    <p className="text-xs text-[#D65B5B] bg-[#F9EAEA] border border-[#EFCFCF] rounded-lg px-3 py-2">
                      Rejection note: {req.rejectionReason}
                    </p>
                  )}

                  {req.status === 'pending' && (
                    <div className="flex items-center gap-2.5 pt-2 border-t border-[#E1E5E2]">
                      <Button
                        variant="primary"
                        className="flex-1"
                        onClick={() => setApproveTarget(req)}
                      >
                        <Check size={15} />
                        Approve
                      </Button>
                      <Button
                        variant="secondary"
                        className="flex-1 text-[#D65B5B] hover:bg-[#F9EAEA] border-[#EFCFCF]"
                        onClick={() => setRejectTarget(req)}
                      >
                        <X size={15} />
                        Reject
                      </Button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Approve Confirmation Dialog */}
      <ConfirmDialog
        open={approveTarget !== null}
        onClose={() => setApproveTarget(null)}
        onConfirm={() => {
          if (approveTarget) approveStampRequest(approveTarget.id);
        }}
        title="Approve Stamp Request?"
        description={
          approveTarget
            ? `Confirming request #${approveTarget.code} will add exactly 1 stamp to ${approveTarget.customerName}'s loyalty card. If they reach the required stamp count, a reward voucher will unlock automatically.`
            : ''
        }
        confirmLabel="Approve & Add +1 Stamp"
        variant="primary"
      />

      {/* Reject Confirmation Dialog */}
      <ConfirmDialog
        open={rejectTarget !== null}
        onClose={() => setRejectTarget(null)}
        onConfirm={(reason) => {
          if (rejectTarget) rejectStampRequest(rejectTarget.id, reason);
        }}
        title="Reject Stamp Request?"
        description={
          rejectTarget
            ? `Rejecting request #${rejectTarget.code} from ${rejectTarget.customerName} will leave their stamp count unchanged.`
            : ''
        }
        confirmLabel="Reject Request"
        variant="danger"
        showReasonInput
        reasonLabel="Rejection reason (optional)"
        reasonPlaceholder="e.g. Purchase receipt not verified or duplicate scan"
      />
    </MerchantLayout>
  );
};
