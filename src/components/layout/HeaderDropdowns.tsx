import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, CheckCheck, ChevronDown, LogOut, Settings, User } from 'lucide-react';
import { useStamphy } from '../../store/StamphyContext';

export const HeaderActions: React.FC = () => {
  const {
    state,
    currentUser,
    currentShop,
    markNotificationsRead,
    logout,
    showToast,
  } = useStamphy();
  const navigate = useNavigate();

  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  if (!currentUser) return null;

  const myNotifs = state.notifications.filter(
    (n) => n.targetRole === currentUser.role && n.targetUserId === currentUser.id
  );
  const unreadCount = myNotifs.filter((n) => !n.read).length;

  const profileRoute =
    currentUser.role === 'customer' ? '/customer/profile' : '/merchant/profile';

  return (
    <div className="flex items-center gap-2 sm:gap-3">
      {/* Notifications */}
      <div className="relative" ref={notifRef}>
        <button
          type="button"
          onClick={() => {
            setNotifOpen((o) => !o);
            setProfileOpen(false);
          }}
          aria-label="Notifications"
          className="relative h-9 w-9 rounded-lg border border-[#E1E5E2] bg-white hover:bg-[#F1F3F2] flex items-center justify-center text-[#171A18] transition"
        >
          <Bell size={17} />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 h-4 min-w-4 px-1 rounded-full bg-[#3F8F62] text-white text-[10px] font-semibold flex items-center justify-center tabular-nums">
              {unreadCount}
            </span>
          )}
        </button>

        {notifOpen && (
          <div className="absolute right-0 mt-2 w-80 max-w-[calc(100vw-2rem)] bg-white border border-[#E1E5E2] rounded-xl shadow-xl z-50 overflow-hidden">
            <div className="px-4 py-3 border-b border-[#E1E5E2] flex items-center justify-between">
              <span className="text-sm font-semibold text-[#171A18]">Notifications</span>
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={() => markNotificationsRead(currentUser.role)}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#3F8F62] hover:text-[#32764F]"
                >
                  <CheckCheck size={13} />
                  Mark all read
                </button>
              )}
            </div>
            <div className="max-h-72 overflow-y-auto divide-y divide-[#E1E5E2]">
              {myNotifs.length === 0 ? (
                <p className="p-6 text-center text-xs text-[#777F79]">
                  No notifications yet.
                </p>
              ) : (
                myNotifs.slice(0, 6).map((n) => (
                  <button
                    key={n.id}
                    type="button"
                    onClick={() => {
                      setNotifOpen(false);
                      if (n.linkTo) navigate(n.linkTo);
                    }}
                    className={`w-full text-left px-4 py-3 hover:bg-[#F1F3F2]/60 transition flex items-start gap-2.5 ${
                      !n.read ? 'bg-[#E8F2EB]/40' : 'bg-white'
                    }`}
                  >
                    <span
                      className={`h-2 w-2 rounded-full mt-1.5 shrink-0 ${
                        n.read ? 'bg-[#E1E5E2]' : 'bg-[#3F8F62]'
                      }`}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold text-[#171A18]">{n.title}</p>
                      <p className="text-xs text-[#777F79] mt-0.5 leading-snug">
                        {n.message}
                      </p>
                      <p className="text-[11px] text-[#777F79] mt-1">{n.createdAt}</p>
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>
        )}
      </div>

      {/* Profile dropdown */}
      <div className="relative" ref={profileRef}>
        <button
          type="button"
          onClick={() => {
            setProfileOpen((o) => !o);
            setNotifOpen(false);
          }}
          className="h-9 pl-1.5 pr-2.5 rounded-lg border border-[#E1E5E2] bg-white hover:bg-[#F1F3F2] flex items-center gap-2 transition"
        >
          <span className="h-6 w-6 rounded-md bg-[#171A18] text-white text-[11px] font-semibold flex items-center justify-center">
            {currentUser.avatarInitials}
          </span>
          <span className="hidden sm:inline text-xs font-medium text-[#171A18] max-w-28 truncate">
            {currentUser.role === 'merchant' && currentShop
              ? currentShop.ownerName
              : currentUser.name}
          </span>
          <ChevronDown size={14} className="text-[#777F79]" />
        </button>

        {profileOpen && (
          <div className="absolute right-0 mt-2 w-56 bg-white border border-[#E1E5E2] rounded-xl shadow-xl z-50 overflow-hidden">
            <div className="px-4 py-3 border-b border-[#E1E5E2]">
              <p className="text-sm font-semibold text-[#171A18] truncate">
                {currentUser.name}
              </p>
              <p className="text-xs text-[#777F79] truncate">{currentUser.mobile}</p>
              <span className="inline-block mt-1.5 text-[10px] uppercase tracking-wider font-semibold px-2 py-0.5 rounded bg-[#E8F2EB] text-[#3F8F62]">
                {currentUser.role === 'merchant' ? 'Merchant Account' : 'Customer Account'}
              </span>
            </div>
            <div className="p-1.5">
              <button
                type="button"
                onClick={() => {
                  setProfileOpen(false);
                  navigate(profileRoute);
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-[#171A18] hover:bg-[#F1F3F2] transition"
              >
                <User size={14} className="text-[#777F79]" />
                Profile &amp; Settings
              </button>
              <button
                type="button"
                onClick={() => {
                  setProfileOpen(false);
                  navigate(profileRoute);
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-[#171A18] hover:bg-[#F1F3F2] transition"
              >
                <Settings size={14} className="text-[#777F79]" />
                Preferences
              </button>
              <div className="my-1 border-t border-[#E1E5E2]" />
              <button
                type="button"
                onClick={async () => {
                  setProfileOpen(false);
                  await logout();
                  showToast('info', 'Logged Out', 'You have been signed out safely.');
                  navigate('/');
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-[#D65B5B] hover:bg-[#F9EAEA] transition"
              >
                <LogOut size={14} />
                Logout
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
