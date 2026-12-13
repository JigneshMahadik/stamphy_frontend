import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Save,
  Bell,
  Users,
  ShieldCheck,
  HelpCircle,
  LogOut,
} from 'lucide-react';
import { MerchantLayout } from '../../layouts/MerchantLayout';
import { ShopAvatar } from '../../components/ui/ShopAvatar';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { useStamphy } from '../../store/StamphyContext';
import { ShopCategory } from '../../types/stamphy';

const CATEGORIES: ShopCategory[] = [
  'Cafe',
  'Tea Stall',
  'Juice Shop',
  'Bakery',
  'Restaurant',
  'Retail',
];

export const MerchantProfilePage: React.FC = () => {
  const {
    currentUser,
    currentShop,
    updateMerchantShop,
    updateUserPreferences,
    logout,
    showToast,
  } = useStamphy();
  const navigate = useNavigate();

  const [name, setName] = useState(currentShop?.name ?? '');
  const [category, setCategory] = useState<ShopCategory>(currentShop?.category ?? 'Cafe');
  const [ownerName, setOwnerName] = useState(currentShop?.ownerName ?? '');
  const [phone, setPhone] = useState(currentShop?.phone ?? '');
  const [email, setEmail] = useState(currentShop?.email ?? '');
  const [address, setAddress] = useState(currentShop?.address ?? '');
  const [hours, setHours] = useState(currentShop?.hours ?? '');
  const [helpOpen, setHelpOpen] = useState(false);

  if (!currentUser || !currentShop) return null;

  const handleSaveShop = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    updateMerchantShop(currentShop.id, {
      name: name.trim(),
      category,
      ownerName: ownerName.trim(),
      phone: phone.trim(),
      email: email.trim(),
      address: address.trim(),
      hours: hours.trim(),
    });
  };

  return (
    <MerchantLayout>
      <div className="max-w-3xl space-y-6">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#171A18]">
            Shop Profile &amp; Settings
          </h1>
          <p className="text-sm text-[#777F79] mt-0.5">
            Update your business details, counter preferences, and staff access settings.
          </p>
        </div>

        {/* Shop Details Form */}
        <form
          onSubmit={handleSaveShop}
          className="bg-white border border-[#E1E5E2] rounded-xl p-5 sm:p-6 shadow-xs space-y-5"
        >
          <div className="flex items-center gap-4">
            <ShopAvatar code={currentShop.logoCode} size="lg" />
            <div>
              <h2 className="text-base font-semibold text-[#171A18]">
                {currentShop.name}
              </h2>
              <p className="text-xs text-[#777F79]">
                {currentShop.category} · Public URL: /s/{currentShop.slug}
              </p>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4 pt-3 border-t border-[#E1E5E2]">
            <div>
              <label className="block text-xs font-medium text-[#171A18] mb-1.5">
                Business Name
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
                Business Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as ShopCategory)}
                className="w-full h-10 px-3 rounded-lg border border-[#E1E5E2] bg-white text-sm focus:outline-none focus:border-[#3F8F62]"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#171A18] mb-1.5">
                Owner Name
              </label>
              <input
                type="text"
                value={ownerName}
                onChange={(e) => setOwnerName(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-[#E1E5E2] text-sm focus:outline-none focus:border-[#3F8F62]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#171A18] mb-1.5">
                Phone Number
              </label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-[#E1E5E2] text-sm focus:outline-none focus:border-[#3F8F62]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#171A18] mb-1.5">
                Business Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-[#E1E5E2] text-sm focus:outline-none focus:border-[#3F8F62]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#171A18] mb-1.5">
                Business Hours
              </label>
              <input
                type="text"
                value={hours}
                onChange={(e) => setHours(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-[#E1E5E2] text-sm focus:outline-none focus:border-[#3F8F62]"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[#171A18] mb-1.5">
                Shop Address
              </label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-[#E1E5E2] text-sm focus:outline-none focus:border-[#3F8F62]"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <Button type="submit" variant="primary" size="sm">
              <Save size={14} />
              Save Shop Details
            </Button>
          </div>
        </form>

        {/* Notification Settings */}
        <section className="bg-white border border-[#E1E5E2] rounded-xl p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-2">
            <Bell size={17} className="text-[#3F8F62]" />
            <h2 className="text-base font-semibold text-[#171A18]">
              Notification Settings
            </h2>
          </div>

          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-[#171A18]">
                Incoming stamp request alerts
              </p>
              <p className="text-xs text-[#777F79]">
                Highlight badge &amp; notification entry when a customer scans your QR.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={currentUser.notificationPrefs.stampUpdates}
              onClick={() => {
                updateUserPreferences({
                  notificationPrefs: {
                    stampUpdates: !currentUser.notificationPrefs.stampUpdates,
                  },
                });
                showToast('info', 'Notification Setting Updated');
              }}
              className={`h-6 w-11 rounded-full transition-colors p-0.5 shrink-0 ${
                currentUser.notificationPrefs.stampUpdates
                  ? 'bg-[#3F8F62]'
                  : 'bg-[#E1E5E2]'
              }`}
            >
              <span
                className={`block h-5 w-5 rounded-full bg-white shadow transition-transform ${
                  currentUser.notificationPrefs.stampUpdates
                    ? 'translate-x-5'
                    : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </section>

        {/* Staff Management Placeholder & Security Settings */}
        <section className="grid sm:grid-cols-2 gap-4">
          <div className="bg-white border border-[#E1E5E2] rounded-xl p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Users size={16} className="text-[#171A18]" />
                <h3 className="text-sm font-semibold text-[#171A18]">
                  Staff Management
                </h3>
              </div>
              <span className="text-[11px] px-2 py-0.5 rounded bg-[#F1F3F2] text-[#777F79]">
                Placeholder
              </span>
            </div>
            <p className="mt-2 text-xs text-[#777F79] leading-relaxed">
              Add counter cashiers with stamp-approval-only access once multi-user backend roles are connected.
            </p>
          </div>

          <div className="bg-white border border-[#E1E5E2] rounded-xl p-5 shadow-xs">
            <div className="flex items-center gap-2">
              <ShieldCheck size={16} className="text-[#3F8F62]" />
              <h3 className="text-sm font-semibold text-[#171A18]">
                Security Settings
              </h3>
            </div>
            <p className="mt-2 text-xs text-[#777F79] leading-relaxed">
              OTP login active on {currentUser.mobile}. One-time reward validation and double-approval guards are enabled.
            </p>
          </div>
        </section>

        {/* Support & Logout */}
        <section className="bg-white border border-[#E1E5E2] rounded-xl divide-y divide-[#E1E5E2] shadow-xs overflow-hidden">
          <button
            type="button"
            onClick={() => setHelpOpen(true)}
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
        open={helpOpen}
        onClose={() => setHelpOpen(false)}
        title="Merchant Help & Support"
      >
        <p className="text-sm text-[#777F79] leading-relaxed">
          Need assistance printing counter QR stickers or configuring reward rules? Email{' '}
          <strong className="text-[#171A18]">merchants@stamphy.app</strong> or call{' '}
          <strong className="text-[#171A18]">+91 80 4120 9900</strong>.
        </p>
      </Modal>
    </MerchantLayout>
  );
};
