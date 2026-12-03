import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { BrandLogo } from '../components/ui/BrandLogo';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { useStamphy } from '../store/StamphyContext';

interface PublicLayoutProps {
  children: React.ReactNode;
}

type LegalTopic = 'about' | 'contact' | 'privacy' | 'terms' | null;

export const PublicLayout: React.FC<PublicLayoutProps> = ({ children }) => {
  const { currentUser } = useStamphy();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [legalModal, setLegalModal] = useState<LegalTopic>(null);

  const dashboardPath =
    currentUser?.role === 'merchant' ? '/merchant/analytics' : '/customer/home';

  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);
    if (window.location.pathname !== '/') {
      navigate('/');
      window.setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
      }, 120);
      return;
    }
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F1F3F2] text-[#171A18]">
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-[#E1E5E2]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="shrink-0">
            <BrandLogo />
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#777F79]">
            <Link to="/" className="hover:text-[#171A18] transition">
              Home
            </Link>
            <button
              type="button"
              onClick={() => scrollToSection('how-it-works')}
              className="hover:text-[#171A18] transition"
            >
              How It Works
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('for-businesses')}
              className="hover:text-[#171A18] transition"
            >
              For Businesses
            </button>
          </nav>

          <div className="hidden md:flex items-center gap-2.5">
            {currentUser ? (
              <Button variant="primary" size="sm" onClick={() => navigate(dashboardPath)}>
                Open {currentUser.role === 'merchant' ? 'Merchant' : 'Customer'} Panel
              </Button>
            ) : (
              <>
                <Button variant="ghost" size="sm" onClick={() => navigate('/login')}>
                  Login
                </Button>
                <Button variant="primary" size="sm" onClick={() => navigate('/register')}>
                  Get Started
                </Button>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label="Toggle navigation menu"
            className="md:hidden p-2 rounded-lg border border-[#E1E5E2] bg-white text-[#171A18]"
          >
            {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden border-t border-[#E1E5E2] bg-white px-4 py-4 space-y-2">
            <Link
              to="/"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-lg text-sm font-medium text-[#171A18] hover:bg-[#F1F3F2]"
            >
              Home
            </Link>
            <button
              type="button"
              onClick={() => scrollToSection('how-it-works')}
              className="w-full text-left px-3 py-2 rounded-lg text-sm font-medium text-[#171A18] hover:bg-[#F1F3F2]"
            >
              How It Works
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('for-businesses')}
              className="w-full text-left px-3 py-2 rounded-lg text-sm font-medium text-[#171A18] hover:bg-[#F1F3F2]"
            >
              For Businesses
            </button>
            <div className="pt-2 border-t border-[#E1E5E2] flex flex-col gap-2">
              {currentUser ? (
                <Button
                  variant="primary"
                  fullWidth
                  onClick={() => {
                    setMobileMenuOpen(false);
                    navigate(dashboardPath);
                  }}
                >
                  Open {currentUser.role === 'merchant' ? 'Merchant' : 'Customer'} Panel
                </Button>
              ) : (
                <>
                  <Button
                    variant="secondary"
                    fullWidth
                    onClick={() => {
                      setMobileMenuOpen(false);
                      navigate('/login');
                    }}
                  >
                    Login
                  </Button>
                  <Button
                    variant="primary"
                    fullWidth
                    onClick={() => {
                      setMobileMenuOpen(false);
                      navigate('/register');
                    }}
                  >
                    Get Started
                  </Button>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">{children}</main>

      <footer className="bg-white border-t border-[#E1E5E2] mt-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <BrandLogo size="sm" />
            <p className="text-xs text-[#777F79] mt-2">
              QR-based digital loyalty stamp cards for local cafés, tea stalls, bakeries, and shops.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-5 text-xs font-medium text-[#777F79]">
            <button
              type="button"
              onClick={() => setLegalModal('about')}
              className="hover:text-[#171A18]"
            >
              About
            </button>
            <button
              type="button"
              onClick={() => setLegalModal('contact')}
              className="hover:text-[#171A18]"
            >
              Contact
            </button>
            <button
              type="button"
              onClick={() => setLegalModal('privacy')}
              className="hover:text-[#171A18]"
            >
              Privacy Policy
            </button>
            <button
              type="button"
              onClick={() => setLegalModal('terms')}
              className="hover:text-[#171A18]"
            >
              Terms
            </button>
          </div>
        </div>
      </footer>

      <Modal
        open={legalModal !== null}
        onClose={() => setLegalModal(null)}
        title={
          legalModal === 'about'
            ? 'About Stamphy'
            : legalModal === 'contact'
            ? 'Contact Stamphy'
            : legalModal === 'privacy'
            ? 'Privacy Policy'
            : 'Terms of Service'
        }
      >
        <div className="space-y-3 text-sm text-[#777F79] leading-relaxed">
          {legalModal === 'about' && (
            <p>
              Stamphy helps independent cafés, tea stalls, juice bars, bakeries, and neighborhood retailers replace paper punch cards with fast, merchant-approved QR loyalty stamps.
            </p>
          )}
          {legalModal === 'contact' && (
            <p>
              Reach our onboarding team at <strong className="text-[#171A18]">support@stamphy.app</strong> or call <strong className="text-[#171A18]">+91 80 4120 9900</strong> (Mon–Sat, 9 AM – 7 PM IST).
            </p>
          )}
          {legalModal === 'privacy' && (
            <p>
              Customer mobile numbers are masked inside merchant stamp queues and directories. Activity records only store confirmed stamps, unlocked rewards, and redemptions.
            </p>
          )}
          {legalModal === 'terms' && (
            <p>
              Stamps are issued solely upon merchant approval. One-time reward codes expire per each shop&apos;s configured validity window and cannot be reused after redemption.
            </p>
          )}
        </div>
      </Modal>
    </div>
  );
};
