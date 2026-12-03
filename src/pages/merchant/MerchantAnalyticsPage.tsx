import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Users,
  Stamp,
  Inbox,
  Gift,
  CheckCircle2,
  ArrowRight,
  TrendingUp,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { MerchantLayout } from '../../layouts/MerchantLayout';
import { ANALYTICS_SERIES } from '../../data/mockSeed';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { Button } from '../../components/ui/Button';
import { useStamphy } from '../../store/StamphyContext';

export const MerchantAnalyticsPage: React.FC = () => {
  const { state, currentShop } = useStamphy();
  const navigate = useNavigate();

  if (!currentShop) return null;

  const shopCards = state.loyaltyCards.filter((c) => c.shopId === currentShop.id);
  const shopRequests = state.stampRequests.filter((r) => r.shopId === currentShop.id);
  const shopRewards = state.rewards.filter((r) => r.shopId === currentShop.id);

  const totalCustomers = shopCards.length;
  const totalStampsIssued = shopCards.reduce((sum, c) => sum + c.totalLifetimeStamps, 0);
  const pendingRequests = shopRequests.filter((r) => r.status === 'pending').length;
  const rewardsUnlocked = shopRewards.length;
  const rewardsRedeemed = shopRewards.filter((r) => r.status === 'redeemed').length;
  const redemptionRate =
    rewardsUnlocked > 0 ? Math.round((rewardsRedeemed / rewardsUnlocked) * 100) : 0;

  const topCustomers = [...shopCards]
    .sort((a, b) => b.totalLifetimeStamps - a.totalLifetimeStamps)
    .slice(0, 4);

  const kpis = [
    {
      label: 'Total Customers',
      value: totalCustomers,
      icon: Users,
      tone: 'bg-[#F1F3F2] text-[#171A18]',
    },
    {
      label: 'Total Stamps Issued',
      value: totalStampsIssued,
      icon: Stamp,
      tone: 'bg-[#E8F2EB] text-[#3F8F62]',
    },
    {
      label: 'Pending Requests',
      value: pendingRequests,
      icon: Inbox,
      tone: pendingRequests > 0 ? 'bg-[#171A18] text-white' : 'bg-[#F1F3F2] text-[#171A18]',
    },
    {
      label: 'Rewards Unlocked',
      value: rewardsUnlocked,
      icon: Gift,
      tone: 'bg-[#E8F2EB] text-[#3F8F62]',
    },
    {
      label: 'Rewards Redeemed',
      value: rewardsRedeemed,
      icon: CheckCircle2,
      tone: 'bg-[#F1F3F2] text-[#171A18]',
    },
  ];

  return (
    <MerchantLayout>
      <div className="space-y-6">
        {/* Page Heading */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-[#171A18]">
              Shop Analytics
            </h1>
            <p className="text-sm text-[#777F79] mt-0.5">
              Live loyalty overview for {currentShop.name}.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => navigate('/merchant/rewards')}
            >
              Redeem Reward
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => navigate('/merchant/requests')}
            >
              Review Requests ({pendingRequests})
              <ArrowRight size={14} />
            </Button>
          </div>
        </div>

        {/* 5 KPI Summary Cards */}
        <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
          {kpis.map((kpi) => {
            const Icon = kpi.icon;
            return (
              <div
                key={kpi.label}
                className="bg-white border border-[#E1E5E2] rounded-xl p-4 shadow-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-[#777F79]">
                    {kpi.label}
                  </span>
                  <div
                    className={`h-8 w-8 rounded-lg flex items-center justify-center shrink-0 ${kpi.tone}`}
                  >
                    <Icon size={16} />
                  </div>
                </div>
                <p className="mt-2.5 text-2xl font-bold text-[#171A18] tabular-nums">
                  {kpi.value}
                </p>
              </div>
            );
          })}
        </section>

        {/* Charts Row 1: Customer Growth & Stamp Activity */}
        <section className="grid lg:grid-cols-2 gap-5">
          <div className="bg-white border border-[#E1E5E2] rounded-xl p-5 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-sm font-semibold text-[#171A18]">
                  Customer Growth
                </h2>
                <p className="text-xs text-[#777F79]">
                  Total registered vs active returning customers
                </p>
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#3F8F62]">
                <TrendingUp size={14} />
                +18% MoM
              </span>
            </div>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={ANALYTICS_SERIES.customerGrowth}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E1E5E2" />
                  <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#777F79' }} />
                  <YAxis tick={{ fontSize: 12, fill: '#777F79' }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      borderColor: '#E1E5E2',
                      borderRadius: '8px',
                      fontSize: '12px',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Area
                    type="monotone"
                    dataKey="customers"
                    name="Total Customers"
                    stroke="#171A18"
                    fill="#F1F3F2"
                    strokeWidth={2}
                  />
                  <Area
                    type="monotone"
                    dataKey="active"
                    name="Active Returning"
                    stroke="#3F8F62"
                    fill="#E8F2EB"
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white border border-[#E1E5E2] rounded-xl p-5 shadow-xs">
            <div className="mb-4">
              <h2 className="text-sm font-semibold text-[#171A18]">
                Weekly Stamp Activity
              </h2>
              <p className="text-xs text-[#777F79]">
                Approved stamps issued per day across this week
              </p>
            </div>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={ANALYTICS_SERIES.stampActivity}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E1E5E2" />
                  <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#777F79' }} />
                  <YAxis tick={{ fontSize: 12, fill: '#777F79' }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      borderColor: '#E1E5E2',
                      borderRadius: '8px',
                      fontSize: '12px',
                    }}
                  />
                  <Bar
                    dataKey="stamps"
                    name="Stamps Issued"
                    fill="#3F8F62"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </section>

        {/* Charts Row 2: Approved vs Rejected & Reward Redemption Stats */}
        <section className="grid lg:grid-cols-3 gap-5">
          <div className="lg:col-span-2 bg-white border border-[#E1E5E2] rounded-xl p-5 shadow-xs">
            <div className="mb-4">
              <h2 className="text-sm font-semibold text-[#171A18]">
                Approved vs Rejected Requests
              </h2>
              <p className="text-xs text-[#777F79]">
                Weekly merchant verification decisions
              </p>
            </div>
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={ANALYTICS_SERIES.approvalBreakdown}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E1E5E2" />
                  <XAxis dataKey="week" tick={{ fontSize: 12, fill: '#777F79' }} />
                  <YAxis tick={{ fontSize: 12, fill: '#777F79' }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      borderColor: '#E1E5E2',
                      borderRadius: '8px',
                      fontSize: '12px',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Bar
                    dataKey="approved"
                    name="Approved"
                    fill="#3F8F62"
                    radius={[5, 5, 0, 0]}
                  />
                  <Bar
                    dataKey="rejected"
                    name="Rejected"
                    fill="#D65B5B"
                    radius={[5, 5, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Reward Redemption Statistics */}
          <div className="bg-white border border-[#E1E5E2] rounded-xl p-5 shadow-xs flex flex-col justify-between">
            <div>
              <h2 className="text-sm font-semibold text-[#171A18]">
                Reward Redemption Stats
              </h2>
              <p className="text-xs text-[#777F79] mt-0.5">
                How unlocked vouchers convert to counter visits
              </p>

              <div className="mt-5 space-y-4">
                <div>
                  <div className="flex justify-between text-xs mb-1.5">
                    <span className="text-[#777F79]">Redemption Rate</span>
                    <span className="font-semibold text-[#171A18] tabular-nums">
                      {redemptionRate}%
                    </span>
                  </div>
                  <div className="h-2.5 rounded-full bg-[#F1F3F2] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#3F8F62]"
                      style={{ width: `${redemptionRate}%` }}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 pt-2">
                  <div className="p-3 rounded-lg bg-[#E8F2EB]/60 border border-[#C9E2D2]">
                    <p className="text-[11px] text-[#777F79]">Available</p>
                    <p className="text-lg font-bold text-[#3F8F62] tabular-nums">
                      {shopRewards.filter((r) => r.status === 'available').length}
                    </p>
                  </div>
                  <div className="p-3 rounded-lg bg-[#F1F3F2] border border-[#E1E5E2]">
                    <p className="text-[11px] text-[#777F79]">Redeemed</p>
                    <p className="text-lg font-bold text-[#171A18] tabular-nums">
                      {rewardsRedeemed}
                    </p>
                  </div>
                  <div className="p-3 rounded-lg bg-[#F9EAEA]/70 border border-[#EFCFCF]">
                    <p className="text-[11px] text-[#777F79]">Expired</p>
                    <p className="text-lg font-bold text-[#D65B5B] tabular-nums">
                      {shopRewards.filter((r) => r.status === 'expired').length}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <Button
              variant="secondary"
              size="sm"
              fullWidth
              className="mt-5"
              onClick={() => navigate('/merchant/rewards')}
            >
              Manage Rewards
            </Button>
          </div>
        </section>

        {/* Bottom Tables: Most Active Customers & Recent Request Activity */}
        <section className="grid lg:grid-cols-2 gap-5">
          <div className="bg-white border border-[#E1E5E2] rounded-xl p-5 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold text-[#171A18]">
                Most Active Customers
              </h2>
              <button
                type="button"
                onClick={() => navigate('/merchant/customers')}
                className="text-xs font-semibold text-[#3F8F62] hover:underline"
              >
                View directory
              </button>
            </div>
            <div className="divide-y divide-[#E1E5E2]">
              {topCustomers.map((cust) => (
                <div
                  key={cust.id}
                  className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="h-8 w-8 rounded-lg bg-[#171A18] text-white text-xs font-semibold flex items-center justify-center shrink-0">
                      {cust.customerInitials}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[#171A18] truncate">
                        {cust.customerName}
                      </p>
                      <p className="text-xs text-[#777F79]">
                        {cust.customerMobileMasked}
                      </p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-xs font-semibold text-[#3F8F62] tabular-nums">
                      {cust.totalLifetimeStamps} lifetime stamps
                    </p>
                    <p className="text-[11px] text-[#777F79] tabular-nums">
                      Card: {cust.stampsEarned}/{cust.requiredStamps}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white border border-[#E1E5E2] rounded-xl p-5 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold text-[#171A18]">
                Recent Request Activity
              </h2>
              <button
                type="button"
                onClick={() => navigate('/merchant/requests')}
                className="text-xs font-semibold text-[#3F8F62] hover:underline"
              >
                Open queue
              </button>
            </div>
            <div className="divide-y divide-[#E1E5E2]">
              {shopRequests.slice(0, 5).map((req) => (
                <div
                  key={req.id}
                  className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#171A18] truncate">
                      {req.customerName}{' '}
                      <span className="font-mono text-xs text-[#777F79]">
                        #{req.code}
                      </span>
                    </p>
                    <p className="text-xs text-[#777F79]">
                      {req.dateLabel} · {req.timeLabel}
                    </p>
                  </div>
                  <StatusBadge status={req.status} />
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </MerchantLayout>
  );
};
