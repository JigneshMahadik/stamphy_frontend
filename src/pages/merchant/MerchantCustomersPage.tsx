import React, { useMemo, useState } from 'react';
import { Users, Eye } from 'lucide-react';
import { MerchantLayout } from '../../layouts/MerchantLayout';
import { SearchInput } from '../../components/ui/SearchInput';
import { FilterSelect } from '../../components/ui/FilterSelect';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { StampSlot } from '../../components/ui/StampSlot';
import { EmptyState } from '../../components/ui/EmptyState';
import { useStamphy } from '../../store/StamphyContext';
import { LoyaltyCard } from '../../types/stamphy';

export const MerchantCustomersPage: React.FC = () => {
  const { state, currentShop } = useStamphy();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedCard, setSelectedCard] = useState<LoyaltyCard | null>(null);

  if (!currentShop) return null;

  const shopCustomers = state.loyaltyCards.filter((c) => c.shopId === currentShop.id);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return shopCustomers.filter((c) => {
      if (statusFilter !== 'all' && c.customerStatus !== statusFilter) return false;
      if (q) {
        const hay = `${c.customerName} ${c.customerMobileMasked}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [shopCustomers, search, statusFilter]);

  const getAvailableRewardsCount = (customerId: string) =>
    state.rewards.filter(
      (r) =>
        r.shopId === currentShop.id &&
        r.customerId === customerId &&
        r.status === 'available'
    ).length;

  const selectedRequests = selectedCard
    ? state.stampRequests.filter(
        (r) =>
          r.shopId === currentShop.id && r.customerId === selectedCard.customerId
      )
    : [];

  const selectedRewards = selectedCard
    ? state.rewards.filter(
        (r) =>
          r.shopId === currentShop.id && r.customerId === selectedCard.customerId
      )
    : [];

  return (
    <MerchantLayout>
      <div className="space-y-5">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#171A18]">Customers</h1>
          <p className="text-sm text-[#777F79] mt-0.5">
            Directory of customers joined to {currentShop.name}&apos;s loyalty program.
          </p>
        </div>

        {/* Search & Status Filter */}
        <div className="bg-white border border-[#E1E5E2] rounded-xl p-4 flex flex-col sm:flex-row gap-3">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Search customer name or phone..."
            className="flex-1"
          />
          <FilterSelect
            value={statusFilter}
            onChange={setStatusFilter}
            options={[
              { label: 'All Customers', value: 'all' },
              { label: 'Active', value: 'active' },
              { label: 'Inactive', value: 'inactive' },
            ]}
            className="sm:w-44"
          />
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            icon={<Users size={22} />}
            title="No customers found"
            description="Customers who scan your shop QR or submit a stamp request appear in your shop directory."
          />
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden lg:block bg-white border border-[#E1E5E2] rounded-xl overflow-hidden shadow-xs">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E1E5E2] bg-[#F1F3F2]/60 text-[11px] uppercase tracking-wider text-[#777F79]">
                    <th className="py-3 px-4 font-semibold">Customer</th>
                    <th className="py-3 px-4 font-semibold">Registered</th>
                    <th className="py-3 px-4 font-semibold">Total Stamps</th>
                    <th className="py-3 px-4 font-semibold">Card Progress</th>
                    <th className="py-3 px-4 font-semibold">Avail. Rewards</th>
                    <th className="py-3 px-4 font-semibold">Last Stamp</th>
                    <th className="py-3 px-4 font-semibold">Status</th>
                    <th className="py-3 px-4 font-semibold text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E1E5E2] text-sm">
                  {filtered.map((cust) => {
                    const availRewards = getAvailableRewardsCount(cust.customerId);
                    return (
                      <tr key={cust.id} className="hover:bg-[#F1F3F2]/40 transition">
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-3">
                            <div className="h-9 w-9 rounded-lg bg-[#171A18] text-white text-xs font-semibold flex items-center justify-center shrink-0">
                              {cust.customerInitials}
                            </div>
                            <div>
                              <p className="font-semibold text-[#171A18]">
                                {cust.customerName}
                              </p>
                              <p className="text-xs text-[#777F79]">
                                {cust.customerMobileMasked}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-xs text-[#777F79]">
                          {cust.customerJoinedAt}
                        </td>
                        <td className="py-3.5 px-4 font-semibold text-[#171A18] tabular-nums">
                          {cust.totalLifetimeStamps}
                        </td>
                        <td className="py-3.5 px-4 text-xs font-semibold text-[#3F8F62] tabular-nums">
                          {cust.stampsEarned} / {cust.requiredStamps}
                        </td>
                        <td className="py-3.5 px-4 text-xs font-semibold text-[#171A18] tabular-nums">
                          {availRewards}
                        </td>
                        <td className="py-3.5 px-4 text-xs text-[#777F79]">
                          {cust.lastStampAt ?? '—'}
                        </td>
                        <td className="py-3.5 px-4">
                          <StatusBadge status={cust.customerStatus} />
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => setSelectedCard(cust)}
                          >
                            <Eye size={14} />
                            View Details
                          </Button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile & Tablet Cards */}
            <div className="lg:hidden grid sm:grid-cols-2 gap-3">
              {filtered.map((cust) => {
                const availRewards = getAvailableRewardsCount(cust.customerId);
                return (
                  <div
                    key={cust.id}
                    className="bg-white border border-[#E1E5E2] rounded-xl p-4 shadow-xs space-y-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <div className="h-9 w-9 rounded-lg bg-[#171A18] text-white text-xs font-semibold flex items-center justify-center">
                          {cust.customerInitials}
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-[#171A18]">
                            {cust.customerName}
                          </p>
                          <p className="text-xs text-[#777F79]">
                            {cust.customerMobileMasked}
                          </p>
                        </div>
                      </div>
                      <StatusBadge status={cust.customerStatus} />
                    </div>

                    <div className="grid grid-cols-3 gap-2 text-xs bg-[#F1F3F2]/70 p-2.5 rounded-lg">
                      <div>
                        <span className="text-[#777F79] block">Progress</span>
                        <span className="font-semibold text-[#3F8F62] tabular-nums">
                          {cust.stampsEarned}/{cust.requiredStamps}
                        </span>
                      </div>
                      <div>
                        <span className="text-[#777F79] block">Lifetime</span>
                        <span className="font-semibold text-[#171A18] tabular-nums">
                          {cust.totalLifetimeStamps}
                        </span>
                      </div>
                      <div>
                        <span className="text-[#777F79] block">Rewards</span>
                        <span className="font-semibold text-[#171A18] tabular-nums">
                          {availRewards}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-xs text-[#777F79]">
                      <span>Last stamp: {cust.lastStampAt ?? '—'}</span>
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => setSelectedCard(cust)}
                      >
                        View Details
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>

      {/* Customer Details Modal */}
      <Modal
        open={selectedCard !== null}
        onClose={() => setSelectedCard(null)}
        title={selectedCard ? `${selectedCard.customerName} — Customer Details` : ''}
        subtitle={selectedCard ? `${selectedCard.customerMobileMasked} · Joined ${selectedCard.customerJoinedAt}` : ''}
        maxWidthClass="max-w-2xl"
      >
        {selectedCard && (
          <div className="space-y-5">
            {/* Loyalty Card Progress */}
            <div className="p-4 rounded-xl bg-[#F1F3F2] border border-[#E1E5E2]">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold text-[#171A18]">
                  Current Loyalty Card ({selectedCard.stampsEarned}/{selectedCard.requiredStamps})
                </span>
                <span className="text-xs text-[#777F79]">
                  {selectedCard.totalLifetimeStamps} lifetime approved stamps
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {Array.from({ length: selectedCard.requiredStamps }).map((_, idx) => (
                  <StampSlot
                    key={idx}
                    index={idx}
                    filled={idx < selectedCard.stampsEarned}
                  />
                ))}
              </div>
            </div>

            {/* Stamp Request History */}
            <div>
              <h3 className="text-sm font-semibold text-[#171A18] mb-2">
                Stamp Request History ({selectedRequests.length})
              </h3>
              {selectedRequests.length === 0 ? (
                <p className="text-xs text-[#777F79]">No stamp requests recorded.</p>
              ) : (
                <div className="border border-[#E1E5E2] rounded-xl divide-y divide-[#E1E5E2]">
                  {selectedRequests.map((req) => (
                    <div
                      key={req.id}
                      className="px-3.5 py-2.5 flex items-center justify-between gap-3 text-xs"
                    >
                      <div>
                        <span className="font-mono font-semibold text-[#171A18]">
                          #{req.code}
                        </span>
                        <span className="text-[#777F79] ml-2">
                          {req.dateLabel} · {req.timeLabel}
                        </span>
                        {req.rejectionReason && (
                          <p className="text-[#D65B5B] mt-0.5">{req.rejectionReason}</p>
                        )}
                      </div>
                      <StatusBadge status={req.status} />
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Reward History */}
            <div>
              <h3 className="text-sm font-semibold text-[#171A18] mb-2">
                Reward History ({selectedRewards.length})
              </h3>
              {selectedRewards.length === 0 ? (
                <p className="text-xs text-[#777F79]">No rewards unlocked at this shop yet.</p>
              ) : (
                <div className="border border-[#E1E5E2] rounded-xl divide-y divide-[#E1E5E2]">
                  {selectedRewards.map((rw) => (
                    <div
                      key={rw.id}
                      className="px-3.5 py-2.5 flex items-center justify-between gap-3 text-xs"
                    >
                      <div>
                        <p className="font-semibold text-[#171A18]">{rw.title}</p>
                        <p className="text-[#777F79]">
                          Code <span className="font-mono">{rw.code}</span> · Unlocked {rw.unlockedAt}
                          {rw.redeemedAt ? ` · Redeemed ${rw.redeemedAt}` : ''}
                        </p>
                      </div>
                      <StatusBadge status={rw.status} />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>
    </MerchantLayout>
  );
};
