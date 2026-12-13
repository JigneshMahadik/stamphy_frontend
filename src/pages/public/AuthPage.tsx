import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Lock, Smartphone, Store, User } from 'lucide-react';
import { PublicLayout } from '../../layouts/PublicLayout';
import { Button } from '../../components/ui/Button';
import { useStamphy } from '../../store/StamphyContext';
import { DEMO_OTP_CODE } from '../../data/mockSeed';
import { ShopCategory, UserRole } from '../../types/stamphy';

interface AuthPageProps {
  mode: 'login' | 'register';
}

const IS_DEMO_MODE = import.meta.env.VITE_ENABLE_DEMO_MODE === 'true';

const CATEGORIES: ShopCategory[] = [
  'Cafe',
  'Tea Stall',
  'Juice Shop',
  'Bakery',
  'Restaurant',
  'Retail',
];

export const AuthPage: React.FC<AuthPageProps> = ({ mode }) => {
  const {
    requestOtp,
    loginWithOtp,
    registerAccount,
    showToast,
  } = useStamphy();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const returnTo = searchParams.get('returnTo') || '';
  const initialRoleParam = searchParams.get('role') === 'merchant' ? 'merchant' : 'customer';

  const [step, setStep] = useState<'form' | 'otp'>('form');
  const [role, setRole] = useState<UserRole>(initialRoleParam);
  const [submitting, setSubmitting] = useState(false);

  // Shared fields
  const [mobile, setMobile] = useState('');
  const [otp, setOtp] = useState('');
  const [error, setError] = useState('');

  // Registration fields
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [shopName, setShopName] = useState('');
  const [shopCategory, setShopCategory] = useState<ShopCategory>('Cafe');
  const [shopAddress, setShopAddress] = useState('');
  const [shopArea, setShopArea] = useState('');

  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const digits = mobile.replace(/\D/g, '');
    if (digits.length < 10) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }

    if (mode === 'register') {
      if (!fullName.trim()) {
        setError('Please enter your full name.');
        return;
      }
      if (role === 'merchant' && !shopName.trim()) {
        setError('Please enter your business / shop name.');
        return;
      }
    }

    setSubmitting(true);
    const res = await requestOtp(mobile, mode);
    setSubmitting(false);

    if (!res.ok) {
      setError(res.error || 'Unable to request OTP.');
      return;
    }

    setStep('otp');
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (otp.trim() !== DEMO_OTP_CODE) {
      setError(`Invalid demo OTP. Enter ${DEMO_OTP_CODE} to continue.`);
      return;
    }

    setSubmitting(true);
    if (mode === 'login') {
      const res = await loginWithOtp(mobile, otp.trim());
      setSubmitting(false);
      if (!res.ok || !res.user) {
        setError(res.error || 'Unable to complete sign-in.');
        return;
      }
      showToast(
        'success',
        `Welcome back, ${res.user.name.split(' ')[0]}!`,
        'Signed in to Stamphy.'
      );

      if (returnTo && res.user.role === 'customer') {
        navigate(returnTo, { replace: true });
      } else {
        navigate(
          res.user.role === 'merchant' ? '/merchant/analytics' : '/customer/home',
          { replace: true }
        );
      }
      return;
    }

    const res = await registerAccount({
      role,
      name: fullName,
      mobile,
      otp: otp.trim(),
      email,
      shopName,
      shopCategory,
      shopAddress,
      shopArea,
    });
    setSubmitting(false);

    if (!res.ok || !res.user) {
      setError(res.error || 'Unable to create account.');
      return;
    }

    showToast(
      'success',
      'Account Created',
      `Registered as ${res.user.role === 'merchant' ? 'Merchant' : 'Customer'}.`
    );

    if (returnTo && res.user.role === 'customer') {
      navigate(returnTo, { replace: true });
    } else {
      navigate(
        res.user.role === 'merchant' ? '/merchant/analytics' : '/customer/home',
        { replace: true }
      );
    }
  };

  const fillDemoLogin = (demoMobile: string) => {
    setMobile(demoMobile);
    setError('');
  };

  const preserveQuery = returnTo ? `?returnTo=${encodeURIComponent(returnTo)}` : '';

  return (
    <PublicLayout>
      <div className="max-w-md mx-auto px-4 py-10 sm:py-14">
        {returnTo && (
          <div className="mb-4 px-4 py-2.5 rounded-xl bg-[#E8F2EB] border border-[#C9E2D2] text-xs text-[#3F8F62] font-medium">
            Sign in or register to continue to the shop loyalty card.
          </div>
        )}

        <div className="bg-white border border-[#E1E5E2] rounded-xl shadow-xs p-6 sm:p-7">
          {step === 'form' ? (
            <>
              <div className="mb-6">
                <h1 className="text-xl font-bold text-[#171A18]">
                  {mode === 'login' ? 'Sign in to Stamphy' : 'Create your Stamphy account'}
                </h1>
                <p className="text-sm text-[#777F79] mt-1">
                  {mode === 'login'
                    ? 'Enter your mobile number to receive a one-time demo verification code.'
                    : 'Choose your account type once—your dashboard adapts automatically.'}
                </p>
              </div>

              {mode === 'register' && (
                <div className="grid grid-cols-2 gap-2.5 mb-5">
                  <button
                    type="button"
                    onClick={() => setRole('customer')}
                    className={`p-3 rounded-xl border text-left transition ${
                      role === 'customer'
                        ? 'border-[#3F8F62] bg-[#E8F2EB]/60 text-[#171A18]'
                        : 'border-[#E1E5E2] bg-white text-[#777F79] hover:bg-[#F1F3F2]/50'
                    }`}
                  >
                    <User
                      size={18}
                      className={role === 'customer' ? 'text-[#3F8F62]' : 'text-[#777F79]'}
                    />
                    <p className="mt-2 text-xs font-semibold text-[#171A18]">
                      Join as Customer
                    </p>
                    <p className="text-[11px] text-[#777F79]">Collect stamps &amp; rewards</p>
                  </button>
                  <button
                    type="button"
                    onClick={() => setRole('merchant')}
                    className={`p-3 rounded-xl border text-left transition ${
                      role === 'merchant'
                        ? 'border-[#3F8F62] bg-[#E8F2EB]/60 text-[#171A18]'
                        : 'border-[#E1E5E2] bg-white text-[#777F79] hover:bg-[#F1F3F2]/50'
                    }`}
                  >
                    <Store
                      size={18}
                      className={role === 'merchant' ? 'text-[#3F8F62]' : 'text-[#777F79]'}
                    />
                    <p className="mt-2 text-xs font-semibold text-[#171A18]">
                      Register as Merchant
                    </p>
                    <p className="text-[11px] text-[#777F79]">Manage shop QR &amp; stamps</p>
                  </button>
                </div>
              )}

              <form onSubmit={handleRequestOtp} className="space-y-4">
                {mode === 'register' && (
                  <div>
                    <label className="block text-xs font-medium text-[#171A18] mb-1.5">
                      {role === 'merchant' ? 'Owner Full Name' : 'Full Name'}
                    </label>
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g. Rahul Sharma"
                      className="w-full h-10 px-3 rounded-lg border border-[#E1E5E2] text-sm focus:outline-none focus:border-[#3F8F62] focus:ring-2 focus:ring-[#3F8F62]/15"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-xs font-medium text-[#171A18] mb-1.5">
                    Mobile Number
                  </label>
                  <div className="relative">
                    <Smartphone
                      size={16}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-[#777F79]"
                    />
                    <input
                      type="tel"
                      value={mobile}
                      onChange={(e) => setMobile(e.target.value)}
                      placeholder="+91 98765 43210"
                      className="w-full h-10 pl-9 pr-3 rounded-lg border border-[#E1E5E2] text-sm focus:outline-none focus:border-[#3F8F62] focus:ring-2 focus:ring-[#3F8F62]/15"
                    />
                  </div>
                </div>

                {mode === 'register' && role === 'merchant' && (
                  <>
                    <div>
                      <label className="block text-xs font-medium text-[#171A18] mb-1.5">
                        Business / Shop Name
                      </label>
                      <input
                        type="text"
                        value={shopName}
                        onChange={(e) => setShopName(e.target.value)}
                        placeholder="e.g. Aroma Chai House"
                        className="w-full h-10 px-3 rounded-lg border border-[#E1E5E2] text-sm focus:outline-none focus:border-[#3F8F62] focus:ring-2 focus:ring-[#3F8F62]/15"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-medium text-[#171A18] mb-1.5">
                          Category
                        </label>
                        <select
                          value={shopCategory}
                          onChange={(e) => setShopCategory(e.target.value as ShopCategory)}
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
                          Locality / Area
                        </label>
                        <input
                          type="text"
                          value={shopArea}
                          onChange={(e) => setShopArea(e.target.value)}
                          placeholder="e.g. Indiranagar"
                          className="w-full h-10 px-3 rounded-lg border border-[#E1E5E2] text-sm focus:outline-none focus:border-[#3F8F62]"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#171A18] mb-1.5">
                        Shop Address
                      </label>
                      <input
                        type="text"
                        value={shopAddress}
                        onChange={(e) => setShopAddress(e.target.value)}
                        placeholder="Street, Landmark, City"
                        className="w-full h-10 px-3 rounded-lg border border-[#E1E5E2] text-sm focus:outline-none focus:border-[#3F8F62]"
                      />
                    </div>
                  </>
                )}

                {mode === 'register' && (
                  <div>
                    <label className="block text-xs font-medium text-[#171A18] mb-1.5">
                      Email (optional)
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full h-10 px-3 rounded-lg border border-[#E1E5E2] text-sm focus:outline-none focus:border-[#3F8F62]"
                    />
                  </div>
                )}

                {error && (
                  <p className="text-xs text-[#D65B5B] bg-[#F9EAEA] border border-[#EFCFCF] rounded-lg px-3 py-2">
                    {error}
                  </p>
                )}

                <Button type="submit" variant="primary" fullWidth size="lg" disabled={submitting}>
                  {submitting ? 'Sending OTP...' : 'Continue with OTP'}
                </Button>
              </form>

              {mode === 'login' && IS_DEMO_MODE && (
                <div className="mt-5 pt-4 border-t border-[#E1E5E2]">
                  <p className="text-[11px] font-medium text-[#777F79] mb-2">
                    Quick demo accounts (fill mobile):
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => fillDemoLogin('+91 98765 43210')}
                      className="px-2.5 py-2 rounded-lg border border-[#E1E5E2] hover:bg-[#F1F3F2] text-left transition"
                    >
                      <span className="block text-xs font-semibold text-[#171A18]">
                        Rahul Sharma
                      </span>
                      <span className="block text-[11px] text-[#777F79]">
                        Customer · 98765 43210
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => fillDemoLogin('+91 98111 22334')}
                      className="px-2.5 py-2 rounded-lg border border-[#E1E5E2] hover:bg-[#F1F3F2] text-left transition"
                    >
                      <span className="block text-xs font-semibold text-[#171A18]">
                        Sunshine Cafe
                      </span>
                      <span className="block text-[11px] text-[#777F79]">
                        Merchant · 98111 22334
                      </span>
                    </button>
                  </div>
                </div>
              )}

              <p className="mt-5 text-center text-xs text-[#777F79]">
                {mode === 'login' ? (
                  <>
                    New to Stamphy?{' '}
                    <Link
                      to={`/register${preserveQuery}`}
                      className="font-semibold text-[#3F8F62] hover:underline"
                    >
                      Create an account
                    </Link>
                  </>
                ) : (
                  <>
                    Already registered?{' '}
                    <Link
                      to={`/login${preserveQuery}`}
                      className="font-semibold text-[#3F8F62] hover:underline"
                    >
                      Sign in
                    </Link>
                  </>
                )}
              </p>
            </>
          ) : (
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              <button
                type="button"
                onClick={() => {
                  setStep('form');
                  setOtp('');
                  setError('');
                }}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#777F79] hover:text-[#171A18]"
              >
                <ArrowLeft size={14} />
                Edit mobile number
              </button>

              <div>
                <h1 className="text-xl font-bold text-[#171A18]">Verify Mobile OTP</h1>
                <p className="text-sm text-[#777F79] mt-1">
                  Enter the 4-digit verification code sent to{' '}
                  <strong className="text-[#171A18]">{mobile}</strong>.
                </p>
              </div>

              <div className="px-3.5 py-2.5 rounded-lg bg-[#E8F2EB] border border-[#C9E2D2] flex items-center gap-2 text-xs text-[#3F8F62]">
                <Lock size={14} className="shrink-0" />
                <span>
                  Test Verification OTP: enter <strong className="font-mono">{DEMO_OTP_CODE}</strong> to verify your mobile number.
                </span>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#171A18] mb-1.5">
                  4-Digit OTP Code
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={4}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                  placeholder="1234"
                  autoFocus
                  className="w-full h-12 px-4 text-center text-xl font-bold tracking-[0.4em] font-mono rounded-lg border border-[#E1E5E2] focus:outline-none focus:border-[#3F8F62] focus:ring-2 focus:ring-[#3F8F62]/15"
                />
              </div>

              {error && (
                <p className="text-xs text-[#D65B5B] bg-[#F9EAEA] border border-[#EFCFCF] rounded-lg px-3 py-2">
                  {error}
                </p>
              )}

              <Button type="submit" variant="primary" fullWidth size="lg" disabled={submitting}>
                <CheckCircle2 size={16} />
                {submitting ? 'Verifying...' : 'Verify & Continue'}
              </Button>
            </form>
          )}
        </div>
      </div>
    </PublicLayout>
  );
};
