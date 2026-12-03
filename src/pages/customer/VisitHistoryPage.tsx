import React, { useMemo, useState } from 'react';
import { History, Stamp, Gift, CheckCircle2 } from 'lucide-react';
import { CustomerLayout } from '../../layouts/CustomerLayout';
import { SearchInput } from '../../components/ui/SearchInput';
import { FilterSelect } from '../../components/ui/FilterSelect';
import { ShopAvatar } from '../../components/ui/ShopAvatar';
import { EmptyState } from '../../components/ui/EmptyState';
import { useStamphy } from '../../store/StamphyContext';

export const VisitHistoryPage: React.FC = () => {
  const { state, currentUser } = useStamphy();
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('all');

  if (!currentUser) return null;

  const myHistory = state.visitHistory.filter((v) => v.customerId === currentUser.id);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return myHistory.filter((item) => {
      if (typeFilter !== 'all' && item.type !== typeFilter) return false;
      if (dateFilter === 'last_7') {
        const diffDays = (Date.now() - new Date(item.dateISO).getTime()) / 86400000;
        if (diffDays > 7) return false;
      } else if (dateFilter === 'last_30') {
        const diffDays = (Date.now() - new Date(item.dateISO).getTime()) / 86400000;
        if (diffDays > 30) return false;
      }
      if (q) {
        const hay = `${item.shopName} ${item.title} ${item.summary}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [myHistory, search, typeFilter, dateFilter]);

  return (
    <CustomerLayout>
      <div className="space-y-5">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#171A18]">
            Visit History
          </h1>
          <p className="text-sm text-[#777F79] mt-0.5">
            Confirmed stamps, unlocked rewards, and counter redemptions. Unapproved scans are never counted as visits.
          </p>
        </div>

        {/* Search & Filters */}
        <div className="bg-white border border-[#E1E5E2] rounded-xl p-4 flex flex-col sm:flex-row gap-3">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Search by shop name or activity..."
            className="flex-1"
          />
          <FilterSelect
            value={typeFilter}
            onChange={setTypeFilter}
            options={[
              { label: 'All Activities', value: 'all' },
              { label: 'Approved Stamps', value: 'stamp_approved' },
              { label: 'Rewards Unlocked', value: 'reward_unlocked' },
              { label: 'Rewards Redeemed', value: 'reward_redeemed' },
            ]}
            className="sm:w-48"
          />
          <FilterSelect
            value={dateFilter}
            onChange={setDateFilter}
            options={[
              { label: 'All Dates', value: 'all' },
              { label: 'Last 7 Days', value: 'last_7' },
              { label: 'Last 30 Days', value: 'last_30' },
            ]}
            className="sm:w-40"
          />
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            icon={<History size={22} />}
            title="No matching confirmed visits"
            description="Only merchant-approved stamps and reward activities appear in your confirmed visit timeline."
          />
        ) : (
          <div className="bg-white border border-[#E1E5E2] rounded-xl divide-y divide-[#E1E5E2] shadow-xs">
            {filtered.map((item) => {
              const badgeIcon =
                item.type === 'stamp_approved' ? (
                  <Stamp size={14} className="text-[#3F8F62]" />
                ) : item.type === 'reward_unlocked' ? (
                  <Gift size={14} className="text-[#3F8F62]" />
                ) : (
                  <CheckCircle2 size={14} className="text-[#171A18]" />
                );

              const typeLabel =
                item.type === 'stamp_approved'
                  ? 'Stamp Approved'
                  : item.type === 'reward_unlocked'
                  ? 'Reward Unlocked'
                  : 'Reward Redeemed';

              return (
                <div
                  key={item.id}
                  className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    <ShopAvatar code={item.shopLogoCode} size="md" tone="neutral" />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-semibold text-[#171A18]">
                          {item.shopName}
                        </span>
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-[#E8F2EB] text-[#3F8F62]">
                          {badgeIcon}
                          {typeLabel}
                        </span>
                      </div>
                      <p className="text-sm text-[#171A18] mt-1">{item.title}</p>
                      <p className="text-xs text-[#777F79] mt-0.5">{item.summary}</p>
                    </div>
                  </div>
                  <span className="text-xs text-[#777F79] shrink-0 sm:text-right">
                    {item.timestamp}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </CustomerLayout>
  );
};
