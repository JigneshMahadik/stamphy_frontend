import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  Home,
  CreditCard,
  Clock,
  History,
  Compass,
  Gift,
  User,
  QrCode,
  Menu,
  X,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';
import { BrandLogo } from '../components/ui/BrandLogo';
import { HeaderActions } from '../components/layout/HeaderDropdowns';
import { useStamphy } from '../store/StamphyContext';

interface CustomerLayoutProps {
  children: React.ReactNode;
}

const CUSTOMER_NAV = [
  { to: '/customer/home', label: 'Home', icon: Home },
  { to: '/customer/loyalty-cards', label: 'My Loyalty Cards', icon: CreditCard },
  { to: '/customer/stamp-requests', label: 'Stamp Requests', icon: Clock },
  { to: '/customer/visit-history', label: 'Visit History', icon: History },
  { to: '/customer/explore-shops', label: 'Explore Shops', icon: Compass },
  { to: '/customer/rewards', label: 'My Rewards', icon: Gift },
  { to: '/customer/profile', label: 'Profile & Settings', icon: User },
];

export const CustomerLayout: React.FC<CustomerLayoutProps> = ({ children }) => {
  const { currentUser, state } = useStamphy();
  const navigate = useNavigate();
  const [tabletCollapsed, setTabletCollapsed] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  const firstName = currentUser?.name.split(' ')[0] || 'Guest';
  const pendingCount = state.stampRequests.filter(
    (r) => r.customerId === currentUser?.id && r.status === 'pending'
  ).length;
  const availableRewardsCount = state.rewards.filter(
    (r) => r.customerId === currentUser?.id && r.status === 'available'
  ).length;

  return (
    <div className="min-h-screen md:h-screen md:overflow-hidden bg-[#F1F3F2] flex">
      {/* Desktop & Tablet Sidebar */}
      <aside
        className={`hidden md:flex flex-col bg-white border-r border-[#E1E5E2] md:h-full md:overflow-hidden shrink-0 transition-all duration-200 ${
          tabletCollapsed ? 'w-20' : 'w-64'
        }`}
      >
        <div className="h-16 px-4 border-b border-[#E1E5E2] flex items-center justify-between gap-2">
          {!tabletCollapsed ? (
            <button type="button" onClick={() => navigate('/customer/home')} className="text-left">
              <BrandLogo size="sm" subtitle="Customer" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => navigate('/customer/home')}
              className="mx-auto h-8 w-8 rounded-lg bg-[#171A18] text-white font-bold text-xs flex items-center justify-center"
            >
              S
            </button>
          )}
          <button
            type="button"
            onClick={() => setTabletCollapsed((v) => !v)}
            aria-label="Toggle sidebar width"
            className="hidden md:inline-flex lg:hidden p-1.5 rounded-lg text-[#777F79] hover:text-[#171A18] hover:bg-[#F1F3F2]"
          >
            {tabletCollapsed ? <PanelLeftOpen size={16} /> : <PanelLeftClose size={16} />}
          </button>
        </div>

        <div className="p-3">
          <button
            type="button"
            onClick={() => navigate('/scan')}
            className={`w-full flex items-center justify-center gap-2 h-10 rounded-lg bg-[#3F8F62] hover:bg-[#32764F] text-white text-sm font-medium transition ${
              tabletCollapsed ? 'px-0' : 'px-3'
            }`}
          >
            <QrCode size={17} />
            {!tabletCollapsed && <span>Scan Shop QR</span>}
          </button>
        </div>

        <nav className="flex-1 px-3 py-1 space-y-1 overflow-hidden">
          {CUSTOMER_NAV.map((item) => {
            const Icon = item.icon;
            const badge =
              item.to === '/customer/stamp-requests' && pendingCount > 0
                ? pendingCount
                : item.to === '/customer/rewards' && availableRewardsCount > 0
                ? availableRewardsCount
                : 0;

            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition ${
                    isActive
                      ? 'bg-[#E8F2EB] text-[#3F8F62]'
                      : 'text-[#777F79] hover:bg-[#F1F3F2] hover:text-[#171A18]'
                  }`
                }
              >
                <span className="flex items-center gap-3 min-w-0">
                  <Icon size={18} className="shrink-0" />
                  {!tabletCollapsed && <span className="truncate">{item.label}</span>}
                </span>
                {!tabletCollapsed && badge > 0 && (
                  <span className="h-5 min-w-5 px-1.5 rounded-full bg-[#171A18] text-white text-[11px] font-semibold flex items-center justify-center tabular-nums">
                    {badge}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>
      </aside>

      {/* Main Content Shell */}
      <div className="flex-1 min-w-0 flex flex-col pb-16 md:pb-0 md:h-full md:overflow-y-auto">
        {/* Top Header */}
        <header className="sticky top-0 z-20 h-16 bg-white border-b border-[#E1E5E2] px-4 sm:px-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileDrawerOpen(true)}
              aria-label="Open menu"
              className="md:hidden p-2 rounded-lg border border-[#E1E5E2] text-[#171A18]"
            >
              <Menu size={18} />
            </button>
            <div className="min-w-0">
              <p className="text-sm sm:text-base font-semibold text-[#171A18] truncate">
                Hello, {firstName}!
              </p>
              <p className="text-[11px] text-[#777F79] hidden sm:block">
                Collect stamps &amp; unlock rewards at your favorite local spots
              </p>
            </div>
          </div>

          <HeaderActions />
        </header>

        <main className="flex-1 p-4 pb-20 sm:p-6 sm:pb-14 max-w-6xl w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 h-16 bg-white border-t border-[#E1E5E2] grid grid-cols-5 items-center px-1">
        <NavLink
          to="/customer/home"
          className={({ isActive }) =>
            `flex flex-col items-center justify-center gap-1 text-[11px] font-medium ${
              isActive ? 'text-[#3F8F62]' : 'text-[#777F79]'
            }`
          }
        >
          <Home size={18} />
          <span>Home</span>
        </NavLink>
        <NavLink
          to="/customer/loyalty-cards"
          className={({ isActive }) =>
            `flex flex-col items-center justify-center gap-1 text-[11px] font-medium ${
              isActive ? 'text-[#3F8F62]' : 'text-[#777F79]'
            }`
          }
        >
          <CreditCard size={18} />
          <span>Cards</span>
        </NavLink>
        <button
          type="button"
          onClick={() => navigate('/scan')}
          className="flex flex-col items-center justify-center gap-1 text-[11px] font-semibold text-[#3F8F62]"
        >
          <span className="h-9 w-9 -mt-3 rounded-full bg-[#3F8F62] text-white flex items-center justify-center shadow-md border-2 border-white">
            <QrCode size={18} />
          </span>
          <span>Scan QR</span>
        </button>
        <NavLink
          to="/customer/rewards"
          className={({ isActive }) =>
            `flex flex-col items-center justify-center gap-1 text-[11px] font-medium ${
              isActive ? 'text-[#3F8F62]' : 'text-[#777F79]'
            }`
          }
        >
          <Gift size={18} />
          <span>Rewards</span>
        </NavLink>
        <button
          type="button"
          onClick={() => setMobileDrawerOpen(true)}
          className="flex flex-col items-center justify-center gap-1 text-[11px] font-medium text-[#777F79]"
        >
          <Menu size={18} />
          <span>More</span>
        </button>
      </nav>

      {/* Mobile Navigation Drawer */}
      {mobileDrawerOpen && (
        <div
          className="md:hidden fixed inset-0 z-50 bg-[#171A18]/45 flex"
          onClick={() => setMobileDrawerOpen(false)}
        >
          <div
            className="w-72 max-w-[82vw] bg-white h-full border-r border-[#E1E5E2] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="h-16 px-4 border-b border-[#E1E5E2] flex items-center justify-between">
              <BrandLogo size="sm" subtitle="Customer" />
              <button
                type="button"
                onClick={() => setMobileDrawerOpen(false)}
                className="p-1.5 rounded-lg text-[#777F79] hover:text-[#171A18]"
              >
                <X size={18} />
              </button>
            </div>
            <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
              {CUSTOMER_NAV.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileDrawerOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium ${
                        isActive
                          ? 'bg-[#E8F2EB] text-[#3F8F62]'
                          : 'text-[#171A18] hover:bg-[#F1F3F2]'
                      }`
                    }
                  >
                    <Icon size={18} />
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}
            </nav>
          </div>
        </div>
      )}
    </div>
  );
};
