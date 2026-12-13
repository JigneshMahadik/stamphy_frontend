import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  Bell,
  Shield,
  FileText,
  HelpCircle,
  LogOut,
  Save,
} from 'lucide-react';
import { CustomerLayout } from '../../layouts/CustomerLayout';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { useStamphy } from '../../store/StamphyContext';

export const CustomerProfilePage: React.FC = () => {
  const {
    currentUser,
    updateCustomerProfile,
    updateUserPreferences,
    logout,
    showToast,
  } = useStamphy();
  const navigate = useNavigate();

  const [name, setName] = useState(currentUser?.name ?? '');
  const [email, setEmail] = useState(currentUser?.email ?? '');
  const [infoModal, setInfoModal] = useState<'terms' | 'help' | null>(null);

  if (!currentUser) return null;

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    updateCustomerProfile({ name, email });
  };

  return (
    <CustomerLayout>
      <div className="max-w-3xl space-y-6">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#171A18]">
            Profile &amp; Settings
          </h1>
          <p className="text-sm text-[#777F79] mt-0.5">
            Manage your personal details, notification preferences, and privacy controls.
          </p>
        </div>

        {/* Profile Overview & Edit Form */}
        <form
          onSubmit={handleSaveProfile}
          className="bg-white border border-[#E1E5E2] rounded-xl p-5 sm:p-6 shadow-xs space-y-5"
        >
          <div className="flex items-center gap-4">
            <div className="h-14 w-14 rounded-xl bg-[#171A18] text-white text-lg font-bold flex items-center justify-center shrink-0">
              {currentUser.avatarInitials}
            </div>
            <div>
              <h2 className="text-base font-semibold text-[#171A18]">
                {currentUser.name}
              </h2>
              <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-[#777F79]">
                <span>{currentUser.mobile}</span>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#E8F2EB] text-[#3F8F62] font-medium">
                  <CheckCircle2 size={12} />
                  Verified Mobile
                </span>
              </div>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4 pt-2 border-t border-[#E1E5E2]">
            <div>
              <label className="block text-xs font-medium text-[#171A18] mb-1.5">
                Full Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-[#E1E5E2] text-sm focus:outline-none focus:border-[#3F8F62]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#171A18] mb-1.5">
                Verified Mobile Number
              </label>
              <input
                type="text"
                value={currentUser.mobile}
                disabled
                className="w-full h-10 px-3 rounded-lg border border-[#E1E5E2] bg-[#F1F3F2] text-sm text-[#777F79] cursor-not-allowed"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[#171A18] mb-1.5">
                Email Address (optional)
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full h-10 px-3 rounded-lg border border-[#E1E5E2] text-sm focus:outline-none focus:border-[#3F8F62]"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <Button type="submit" variant="primary" size="sm">
              <Save size={14} />
              Save Profile Changes
            </Button>
          </div>
        </form>

        {/* Notification Preferences */}
        <section className="bg-white border border-[#E1E5E2] rounded-xl p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-2">
            <Bell size={17} className="text-[#3F8F62]" />
            <h2 className="text-base font-semibold text-[#171A18]">
              Notification Preferences
            </h2>
          </div>

          {[
            {
              key: 'stampUpdates' as const,
              title: 'Stamp approval & rejection updates',
              desc: 'Get notified immediately when a merchant decides on your stamp request.',
            },
            {
              key: 'rewardAlerts' as const,
              title: 'Reward unlocked & expiry reminders',
              desc: 'Receive alerts when you complete a stamp card or have an expiring voucher.',
            },
            {
              key: 'promotionalOffers' as const,
              title: 'New participating shops nearby',
              desc: 'Hear when cafés and bakeries in your neighborhood join Stamphy.',
            },
          ].map((pref) => {
            const enabled = currentUser.notificationPrefs[pref.key];
            return (
              <div
                key={pref.key}
                className="flex items-center justify-between gap-4 py-2 border-b last:border-b-0 border-[#E1E5E2]"
              >
                <div>
                  <p className="text-sm font-medium text-[#171A18]">{pref.title}</p>
                  <p className="text-xs text-[#777F79]">{pref.desc}</p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={enabled}
                  onClick={() => {
                    updateUserPreferences({
                      notificationPrefs: { [pref.key]: !enabled },
                    });
                    showToast('info', 'Preference Updated');
                  }}
                  className={`h-6 w-11 rounded-full transition-colors p-0.5 shrink-0 ${
                    enabled ? 'bg-[#3F8F62]' : 'bg-[#E1E5E2]'
                  }`}
                >
                  <span
                    className={`block h-5 w-5 rounded-full bg-white shadow transition-transform ${
                      enabled ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            );
          })}
        </section>

        {/* Privacy Settings */}
        <section className="bg-white border border-[#E1E5E2] rounded-xl p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-2">
            <Shield size={17} className="text-[#171A18]" />
            <h2 className="text-base font-semibold text-[#171A18]">Privacy Settings</h2>
          </div>

          <div className="flex items-center justify-between gap-4 py-1">
            <div>
              <p className="text-sm font-medium text-[#171A18]">
                Mask mobile number in merchant request queues
              </p>
              <p className="text-xs text-[#777F79]">
                Display only the last 4 digits of your phone number to shop staff.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={currentUser.privacyPrefs.hideFullPhoneFromStaff}
              onClick={() => {
                updateUserPreferences({
                  privacyPrefs: {
                    hideFullPhoneFromStaff:
                      !currentUser.privacyPrefs.hideFullPhoneFromStaff,
                  },
                });
                showToast('info', 'Privacy Setting Updated');
              }}
              className={`h-6 w-11 rounded-full transition-colors p-0.5 shrink-0 ${
                currentUser.privacyPrefs.hideFullPhoneFromStaff
                  ? 'bg-[#3F8F62]'
                  : 'bg-[#E1E5E2]'
              }`}
            >
              <span
                className={`block h-5 w-5 rounded-full bg-white shadow transition-transform ${
                  currentUser.privacyPrefs.hideFullPhoneFromStaff
                    ? 'translate-x-5'
                    : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </section>

        {/* Legal, Support & Logout */}
        <section className="bg-white border border-[#E1E5E2] rounded-xl divide-y divide-[#E1E5E2] shadow-xs overflow-hidden">
          <button
            type="button"
            onClick={() => setInfoModal('terms')}
            className="w-full px-5 py-4 flex items-center justify-between text-left hover:bg-[#F1F3F2]/50 transition"
          >
            <span className="flex items-center gap-3 text-sm font-medium text-[#171A18]">
              <FileText size={16} className="text-[#777F79]" />
              Terms and Conditions
            </span>
            <span className="text-xs text-[#777F79]">View</span>
          </button>
          <button
            type="button"
            onClick={() => setInfoModal('help')}
            className="w-full px-5 py-4 flex items-center justify-between text-left hover:bg-[#F1F3F2]/50 transition"
          >
            <span className="flex items-center gap-3 text-sm font-medium text-[#171A18]">
              <HelpCircle size={16} className="text-[#777F79]" />
              Help and Support
            </span>
            <span className="text-xs text-[#777F79]">Contact</span>
          </button>
          <button
            type="button"
            onClick={async () => {
              await logout();
              showToast('info', 'Logged Out');
              navigate('/');
            }}
            className="w-full px-5 py-4 flex items-center gap-3 text-left text-sm font-medium text-[#D65B5B] hover:bg-[#F9EAEA] transition"
          >
            <LogOut size={16} />
            Logout
          </button>
        </section>
      </div>

      <Modal
        open={infoModal !== null}
        onClose={() => setInfoModal(null)}
        title={infoModal === 'terms' ? 'Terms and Conditions' : 'Help and Support'}
      >
        {infoModal === 'terms' ? (
          <p className="text-sm text-[#777F79] leading-relaxed">
            Loyalty stamps are granted strictly upon merchant verification of an eligible purchase. One-time reward codes expire based on each shop&apos;s stated validity and cannot be exchanged for cash.
          </p>
        ) : (
          <div className="space-y-2 text-sm text-[#777F79]">
            <p>
              Missing a stamp or need help with a voucher? Contact Stamphy Support at{' '}
              <strong className="text-[#171A18]">support@stamphy.app</strong>.
            </p>
            <p className="text-xs">Response time: within 24 hours (Mon–Sat).</p>
          </div>
        )}
      </Modal>
    </CustomerLayout>
  );
};
