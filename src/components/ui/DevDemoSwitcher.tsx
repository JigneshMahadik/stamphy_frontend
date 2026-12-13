import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Wrench, User, Store, RotateCcw, ChevronUp, ChevronDown } from 'lucide-react';
import { useStamphy } from '../../store/StamphyContext';

export const DevDemoSwitcher: React.FC = () => {
  const { currentUser, switchDemoRole, resetDemoData, showToast } = useStamphy();
  const navigate = useNavigate();
  const [expanded, setExpanded] = useState(false);

  const handleSwitch = async (role: 'customer' | 'merchant') => {
    const user = await switchDemoRole(role);
    if (!user) return;
    showToast(
      'info',
      `Switched to ${role === 'customer' ? 'Customer' : 'Merchant'} Demo`,
      `Signed in as ${user.name}`
    );
    navigate(role === 'customer' ? '/customer/home' : '/merchant/analytics');
    setExpanded(false);
  };

  return (
    <div className="fixed bottom-16 md:bottom-4 right-4 z-40 print:hidden">
      {expanded ? (
        <div className="w-64 bg-white border border-[#171A18] rounded-xl shadow-xl overflow-hidden">
          <div className="px-3.5 py-2.5 bg-[#171A18] text-white flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-xs font-semibold">
              <Wrench size={13} className="text-[#3F8F62]" />
              <span>Dev Demo Switcher</span>
            </div>
            <button
              type="button"
              onClick={() => setExpanded(false)}
              className="text-white/75 hover:text-white p-0.5"
              aria-label="Collapse demo switcher"
            >
              <ChevronDown size={15} />
            </button>
          </div>
          <div className="p-3 space-y-2">
            <p className="text-[11px] text-[#777F79] leading-snug">
              Development-only testing control. Real users route automatically by saved role.
            </p>
            <button
              type="button"
              onClick={() => handleSwitch('customer')}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-lg border text-xs font-medium transition ${
                currentUser?.role === 'customer'
                  ? 'bg-[#E8F2EB] border-[#3F8F62] text-[#3F8F62]'
                  : 'bg-white border-[#E1E5E2] text-[#171A18] hover:bg-[#F1F3F2]'
              }`}
            >
              <span className="inline-flex items-center gap-2">
                <User size={14} />
                Customer Demo (Rahul)
              </span>
              {currentUser?.role === 'customer' && <span className="text-[10px]">Active</span>}
            </button>
            <button
              type="button"
              onClick={() => handleSwitch('merchant')}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-lg border text-xs font-medium transition ${
                currentUser?.role === 'merchant'
                  ? 'bg-[#E8F2EB] border-[#3F8F62] text-[#3F8F62]'
                  : 'bg-white border-[#E1E5E2] text-[#171A18] hover:bg-[#F1F3F2]'
              }`}
            >
              <span className="inline-flex items-center gap-2">
                <Store size={14} />
                Merchant Demo (Sunshine)
              </span>
              {currentUser?.role === 'merchant' && <span className="text-[10px]">Active</span>}
            </button>
            <button
              type="button"
              onClick={async () => {
                await resetDemoData(currentUser?.role ?? null);
                setExpanded(false);
              }}
              className="w-full flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E1E5E2] text-xs text-[#777F79] hover:text-[#171A18] hover:bg-[#F1F3F2] transition"
            >
              <RotateCcw size={12} />
              Reset Demo Data
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setExpanded(true)}
          className="inline-flex items-center gap-2 px-3 py-2 rounded-full bg-[#171A18] text-white text-xs font-medium shadow-lg border border-[#2F3430] hover:bg-[#2A2F2C] transition"
        >
          <Wrench size={13} className="text-[#3F8F62]" />
          <span>
            Dev Demo:{' '}
            {currentUser?.role === 'merchant'
              ? 'Merchant'
              : currentUser?.role === 'customer'
              ? 'Customer'
              : 'Guest'}
          </span>
          <ChevronUp size={13} className="text-white/70" />
        </button>
      )}
    </div>
  );
};
