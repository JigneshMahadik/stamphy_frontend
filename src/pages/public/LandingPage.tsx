import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  QrCode,
  Stamp,
  CheckCircle2,
  Gift,
  Store,
  Smartphone,
  ShieldCheck,
  BarChart3,
  ChevronDown,
  ArrowRight,
  Clock,
} from 'lucide-react';
import { PublicLayout } from '../../layouts/PublicLayout';
import { Button } from '../../components/ui/Button';
import { StampSlot } from '../../components/ui/StampSlot';
import { ShopAvatar } from '../../components/ui/ShopAvatar';
import { StatusBadge } from '../../components/ui/StatusBadge';

const HOW_IT_WORKS = [
  {
    step: '01',
    icon: QrCode,
    title: 'Scan the shop QR code',
    description:
      'Customers scan the permanent Stamphy QR sticker placed at your billing counter using any phone camera.',
  },
  {
    step: '02',
    icon: Clock,
    title: 'Request your loyalty stamp',
    description:
      'One tap submits a stamp request with a unique 4-digit request code—no app download or paper card needed.',
  },
  {
    step: '03',
    icon: CheckCircle2,
    title: 'Merchant approves your request',
    description:
      'The merchant verifies the purchase directly in their Requests queue and taps Approve to issue +1 stamp.',
  },
  {
    step: '04',
    icon: Gift,
    title: 'Collect stamps & unlock rewards',
    description:
      'Once the card reaches the target stamps, a one-time reward code unlocks automatically for in-store redemption.',
  },
];

const FAQS = [
  {
    q: 'Do customers need to install a mobile app?',
    a: 'No. Customers simply scan the shop QR sticker with their phone camera and view their loyalty cards right in the browser.',
  },
  {
    q: 'Does scanning the QR code automatically add a stamp?',
    a: 'No—and that protects your shop from abuse. Every scan creates a Pending request with a 4-digit code that only becomes a stamp after the merchant approves it.',
  },
  {
    q: 'Do merchants have to scan the customer phone?',
    a: 'No. Merchants keep one permanent QR sticker at the counter and approve or reject incoming stamp requests right from their dashboard.',
  },
  {
    q: 'How are free reward vouchers redeemed safely?',
    a: 'Completed cards unlock a unique one-time reward code. At redemption, the merchant validates and marks that code Redeemed so it can never be reused.',
  },
];

export const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <PublicLayout>
      {/* Hero Section */}
      <section className="bg-white border-b border-[#E1E5E2]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14 sm:py-20 grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#E8F2EB] text-[#3F8F62] text-xs font-semibold border border-[#C9E2D2]">
              <Stamp size={13} />
              Digital Loyalty Stamp Cards for Local Shops
            </span>
            <h1 className="mt-5 text-3xl sm:text-5xl font-bold tracking-tight text-[#171A18] leading-[1.12]">
              Turn Every Purchase Into a Reward.
            </h1>
            <p className="mt-4 text-base sm:text-lg text-[#777F79] max-w-xl leading-relaxed">
              Replace lost paper punch cards with QR-based digital loyalty cards. Built for tea stalls, cafés, juice corners, bakeries, and local shops—with merchant-verified stamps and one-time reward codes.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <Button
                variant="primary"
                size="lg"
                onClick={() => navigate('/register?role=customer')}
              >
                Join as Customer
                <ArrowRight size={16} />
              </Button>
              <Button
                variant="secondary"
                size="lg"
                onClick={() => navigate('/register?role=merchant')}
              >
                <Store size={16} />
                Register Your Business
              </Button>
              <Button
                variant="ghost"
                size="lg"
                onClick={() => navigate('/scan')}
              >
                <QrCode size={16} />
                Try QR Demo
              </Button>
            </div>
            <p className="mt-4 text-xs text-[#777F79]">
              No app store download · Instant merchant approval · 100% browser-based
            </p>
          </div>

          {/* Minimal Digital Stamp Card Preview */}
          <div className="lg:col-span-5">
            <div className="bg-[#F1F3F2] p-4 sm:p-6 rounded-2xl border border-[#E1E5E2]">
              <div className="bg-white border border-[#E1E5E2] rounded-xl shadow-sm p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <ShopAvatar code="SC" size="md" />
                    <div>
                      <p className="text-sm font-semibold text-[#171A18]">Sunshine Cafe</p>
                      <p className="text-xs text-[#777F79]">Indiranagar · Buy 5, Get 1 Free</p>
                    </div>
                  </div>
                  <StatusBadge status="active" />
                </div>

                <div className="mt-5 flex items-center justify-between text-xs">
                  <span className="text-[#777F79]">Your Stamp Card</span>
                  <span className="font-semibold text-[#171A18] tabular-nums">3 / 5 Stamps</span>
                </div>

                <div className="mt-3 grid grid-cols-5 gap-2">
                  {[0, 1, 2, 3, 4].map((idx) => (
                    <StampSlot key={idx} index={idx} filled={idx < 3} />
                  ))}
                </div>

                <div className="mt-5 pt-4 border-t border-dashed border-[#E1E5E2] flex items-center justify-between gap-3">
                  <div>
                    <p className="text-[11px] text-[#777F79]">Last approved</p>
                    <p className="text-xs font-semibold text-[#171A18]">Code #4790 · +1 Stamp</p>
                  </div>
                  <Button
                    size="sm"
                    variant="primary"
                    onClick={() => navigate('/s/sunshine-cafe')}
                  >
                    Open Shop QR
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="max-w-6xl mx-auto px-4 sm:px-6 py-16">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#3F8F62]">
            How It Works
          </p>
          <h2 className="mt-2 text-2xl sm:text-3xl font-bold text-[#171A18]">
            Simple for customers. Controlled by merchants.
          </h2>
        </div>

        <div className="mt-8 grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {HOW_IT_WORKS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="bg-white border border-[#E1E5E2] rounded-xl p-5 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <div className="h-10 w-10 rounded-lg bg-[#E8F2EB] text-[#3F8F62] flex items-center justify-center">
                      <Icon size={19} />
                    </div>
                    <span className="text-xs font-bold text-[#777F79] tabular-nums">
                      {item.step}
                    </span>
                  </div>
                  <h3 className="mt-4 text-base font-semibold text-[#171A18]">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-sm text-[#777F79] leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Benefits Split */}
      <section id="for-businesses" className="bg-white border-y border-[#E1E5E2]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16 grid md:grid-cols-2 gap-6">
          {/* Customer Benefits */}
          <div className="border border-[#E1E5E2] rounded-xl p-6 bg-[#F1F3F2]/50">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#3F8F62]">
              For Customers
            </span>
            <h3 className="mt-2 text-xl font-bold text-[#171A18]">
              Never lose a stamp card again
            </h3>
            <ul className="mt-5 space-y-3 text-sm text-[#171A18]">
              {[
                'Keep all neighborhood café, bakery, and tea stall cards in one place.',
                'Track pending, approved, and completed stamps in real time.',
                'Explore nearby participating shops without needing to scan first.',
                'Unlock unique reward codes with clear expiry dates.',
              ].map((line) => (
                <li key={line} className="flex items-start gap-2.5">
                  <CheckCircle2 size={17} className="text-[#3F8F62] shrink-0 mt-0.5" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
            <div className="mt-6">
              <Button variant="primary" onClick={() => navigate('/register?role=customer')}>
                Join as Customer
              </Button>
            </div>
          </div>

          {/* Merchant Benefits */}
          <div className="border border-[#E1E5E2] rounded-xl p-6 bg-[#171A18] text-white">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#3F8F62]">
              For Merchants
            </span>
            <h3 className="mt-2 text-xl font-bold">
              Turn first-time buyers into regulars
            </h3>
            <ul className="mt-5 space-y-3 text-sm text-white/85">
              {[
                'One permanent printable QR sticker for your billing counter.',
                'Approve or reject stamp requests in seconds—zero hardware required.',
                'Prevent duplicate claims with one-time reward code validation.',
                'Monitor repeat visits, issued stamps, and redemptions at a glance.',
              ].map((line) => (
                <li key={line} className="flex items-start gap-2.5">
                  <CheckCircle2 size={17} className="text-[#3F8F62] shrink-0 mt-0.5" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
            <div className="mt-6">
              <Button variant="primary" onClick={() => navigate('/register?role=merchant')}>
                Register Your Business
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Cards */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-16">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#3F8F62]">
            Platform Capabilities
          </p>
          <h2 className="mt-2 text-2xl sm:text-3xl font-bold text-[#171A18]">
            Built for busy shop counters
          </h2>
        </div>

        <div className="mt-8 grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              icon: Smartphone,
              title: 'Mobile-First QR Entry',
              desc: 'Dedicated shop URLs like /s/sunshine-cafe open directly into your loyalty card.',
            },
            {
              icon: ShieldCheck,
              title: 'Fraud-Safe Approval',
              desc: 'Stamps only increment after merchant confirmation—never from an unverified scan.',
            },
            {
              icon: Gift,
              title: 'Flexible Reward Rules',
              desc: 'Configure free items, fixed ₹ discounts, or percentage vouchers in seconds.',
            },
            {
              icon: BarChart3,
              title: 'Clear Shop Analytics',
              desc: 'Understand customer growth, daily stamp volume, and reward redemption rates.',
            },
          ].map((feat) => {
            const Icon = feat.icon;
            return (
              <div
                key={feat.title}
                className="bg-white border border-[#E1E5E2] rounded-xl p-5"
              >
                <div className="h-9 w-9 rounded-lg bg-[#F1F3F2] text-[#171A18] flex items-center justify-center">
                  <Icon size={18} />
                </div>
                <h3 className="mt-4 text-sm font-semibold text-[#171A18]">
                  {feat.title}
                </h3>
                <p className="mt-1.5 text-xs text-[#777F79] leading-relaxed">
                  {feat.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* FAQ Section */}
      <section className="max-w-3xl mx-auto px-4 sm:px-6 pb-16">
        <h2 className="text-2xl font-bold text-[#171A18] text-center">
          Frequently Asked Questions
        </h2>
        <div className="mt-6 space-y-2.5">
          {FAQS.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div
                key={item.q}
                className="bg-white border border-[#E1E5E2] rounded-xl overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="w-full px-5 py-4 text-left flex items-center justify-between gap-4"
                >
                  <span className="text-sm font-semibold text-[#171A18]">{item.q}</span>
                  <ChevronDown
                    size={16}
                    className={`text-[#777F79] shrink-0 transition-transform ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-4 text-sm text-[#777F79] leading-relaxed border-t border-[#E1E5E2] pt-3">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </PublicLayout>
  );
};
