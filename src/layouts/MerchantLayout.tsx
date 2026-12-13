import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  Inbox,
  Users,
  QrCode,
  BarChart3,
  Gift,
  Settings,
  Menu,
  X,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';
import { BrandLogo } from '../components/ui/BrandLogo';
import { ShopAvatar } from '../components/ui/ShopAvatar';
import { HeaderActions } from '../components/layout/HeaderDropdowns';
import { useStamphy } from '../store/StamphyContext';

interface MerchantLayoutProps {
  children: React.ReactNode;
}

// Six merchant menus ordered per spec
const MERCHANT_NAV = [
  { to: '/merchant/requests', label: 'Requests', icon: Inbox },
  { to: '/merchant/customers', label: 'Customers', icon: Users },
  { to: '/merchant/qr-codes', label: 'QR Codes', icon: QrCode },
  { to: '/merchant/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/merchant/rewards', label: 'Rewards', icon: Gift },
  { to: '/merchant/profile', label: 'Profile & Settings', icon: Settings },
];

export const MerchantLayout: React.FC<MerchantLayoutProps> = ({ children }) => {
  const { currentShop, state } = useStamphy();
  const navigate = useNavigate();
  const [tabletCollapsed, setTabletCollapsed] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  const pendingCount = state.stampRequests.filter(
    (r) => r.shopId === currentShop?.id && r.status === 'pending'
  ).length;

  return (
    <div className="min-h-screen md:h-screen md:overflow-hidden bg-[#F1F3F2] flex">
      {/* Desktop & Tablet Sidebar */}
      <aside
        className={`hidden md:flex flex-col bg-white border-r border-[#E1E5E2] md:h-full md:overflow-hidden shrink-0 transition-all duration-200 print:hidden ${
          tabletCollapsed ? 'w-20' : 'w-64'
        }`}
      >
        <div className="h-16 px-4 border-b border-[#E1E5E2] flex items-center justify-between gap-2">
          {!tabletCollapsed ? (
            <button type="button" onClick={() => navigate('/merchant/analytics')} className="text-left">
              <BrandLogo size="sm" subtitle="Merchant" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => navigate('/merchant/analytics')}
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

        {/* Active shop card inside sidebar */}
        {currentShop && !tabletCollapsed && (
          <div className="m-3 p-3 rounded-xl bg-[#F1F3F2] border border-[#E1E5E2] flex items-center gap-2.5">
            <ShopAvatar code={currentShop.logoCode} size="sm" tone="dark" />
            <div className="min-w-0">
              <p className="text-xs font-semibold text-[#171A18] truncate">
                {currentShop.name}
              </p>
              <p className="text-[11px] text-[#777F79] truncate">
                {currentShop.area}
              </p>
            </div>
          </div>
        )}

        <nav className="flex-1 px-3 py-1 space-y-1 overflow-hidden">
          {MERCHANT_NAV.map((item) => {
            const Icon = item.icon;
            const badge = item.to === '/merchant/requests' ? pendingCount : 0;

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
                  <span className="h-5 min-w-5 px-1.5 rounded-full bg-[#3F8F62] text-white text-[11px] font-semibold flex items-center justify-center tabular-nums">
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
        <header className="sticky top-0 z-20 h-16 bg-white border-b border-[#E1E5E2] px-4 sm:px-6 flex items-center justify-between gap-3 print:hidden">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileDrawerOpen(true)}
              aria-label="Open merchant menu"
              className="md:hidden p-2 rounded-lg border border-[#E1E5E2] text-[#171A18]"
            >
              <Menu size={18} />
            </button>
            {currentShop && (
              <div className="flex items-center gap-2.5 min-w-0">
                <ShopAvatar code={currentShop.logoCode} size="sm" tone="green" />
                <div className="min-w-0">
                  <p className="text-sm sm:text-base font-semibold text-[#171A18] truncate">
                    {currentShop.name}
                  </p>
                  <p className="text-[11px] text-[#777F79] hidden sm:block">
                    {currentShop.category} · {currentShop.area}
                  </p>
                </div>
              </div>
            )}
          </div>

          <HeaderActions />
        </header>

        <main className="flex-1 p-4 pb-20 sm:p-6 sm:pb-14 max-w-6xl w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 h-16 bg-white border-t border-[#E1E5E2] grid grid-cols-5 items-center px-1 print:hidden">
        <NavLink
          to="/merchant/analytics"
          className={({ isActive }) =>
            `flex flex-col items-center justify-center gap-1 text-[11px] font-medium ${
              isActive ? 'text-[#3F8F62]' : 'text-[#777F79]'
            }`
          }
        >
          <BarChart3 size={18} />
          <span>Analytics</span>
        </NavLink>
        <NavLink
          to="/merchant/requests"
          className={({ isActive }) =>
            `relative flex flex-col items-center justify-center gap-1 text-[11px] font-medium ${
              isActive ? 'text-[#3F8F62]' : 'text-[#777F79]'
            }`
          }
        >
          <Inbox size={18} />
          <span>Requests</span>
          {pendingCount > 0 && (
            <span className="absolute top-1.5 right-3 h-4 min-w-4 px-1 rounded-full bg-[#3F8F62] text-white text-[10px] font-semibold flex items-center justify-center tabular-nums">
              {pendingCount}
            </span>
          )}
        </NavLink>
        <NavLink
          to="/merchant/qr-codes"
          className={({ isActive }) =>
            `flex flex-col items-center justify-center gap-1 text-[11px] font-medium ${
              isActive ? 'text-[#3F8F62]' : 'text-[#777F79]'
            }`
          }
        >
          <QrCode size={18} />
          <span>QR Code</span>
        </NavLink>
        <NavLink
          to="/merchant/rewards"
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

      {/* Mobile Drawer */}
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
              <BrandLogo size="sm" subtitle="Merchant" />
              <button
                type="button"
                onClick={() => setMobileDrawerOpen(false)}
                className="p-1.5 rounded-lg text-[#777F79] hover:text-[#171A18]"
              >
                <X size={18} />
              </button>
            </div>
            <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
              {MERCHANT_NAV.map((item) => {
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
