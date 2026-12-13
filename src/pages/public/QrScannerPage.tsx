import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Camera, QrCode, Link2, ArrowRight, Info } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { ShopAvatar } from '../../components/ui/ShopAvatar';
import { useStamphy } from '../../store/StamphyContext';

export const QrScannerPage: React.FC = () => {
  const { state, currentUser } = useStamphy();
  const navigate = useNavigate();
  const [manualInput, setManualInput] = useState('');
  const [error, setError] = useState('');

  const handleBack = () => {
    if (currentUser?.role === 'customer') {
      navigate('/customer/home');
    } else if (currentUser?.role === 'merchant') {
      navigate('/merchant/analytics');
    } else {
      navigate('/');
    }
  };

  const extractSlug = (raw: string): string => {
    const trimmed = raw.trim();
    if (!trimmed) return '';
    const match = trimmed.match(/\/s\/([a-zA-Z0-9-_]+)/i);
    if (match?.[1]) return match[1].toLowerCase();
    return trimmed.toLowerCase().replace(/^@/, '').replace(/\s+/g, '-');
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const slug = extractSlug(manualInput);
    if (!slug) {
      setError('Enter a shop code or URL such as sunshine-cafe.');
      return;
    }
    const found = state.shops.find((s) => s.slug.toLowerCase() === slug);
    if (!found) {
      setError(`No shop matched "${slug}". Try one of the demo shop QR presets below.`);
      return;
    }
    navigate(`/s/${found.slug}`);
  };

  return (
    <div className="min-h-screen bg-[#F1F3F2] text-[#171A18] flex flex-col">
      <header className="bg-white border-b border-[#E1E5E2] px-4 sm:px-6 h-16 flex items-center justify-between">
        <button
          type="button"
          onClick={handleBack}
          className="inline-flex items-center gap-2 text-sm font-medium text-[#171A18] hover:text-[#3F8F62]"
        >
          <ArrowLeft size={17} />
          Back
        </button>
        <span className="text-sm font-semibold text-[#171A18]">Scan Shop QR</span>
        <span className="w-12" />
      </header>

      <main className="flex-1 max-w-xl w-full mx-auto p-4 sm:p-6 space-y-5">
        {/* Camera Preview Placeholder */}
        <div className="bg-white border border-[#E1E5E2] rounded-xl overflow-hidden shadow-xs">
          <div className="bg-[#171A18] text-white p-6 flex flex-col items-center justify-center relative min-h-[260px]">
            {/* Viewfinder frame */}
            <div className="h-44 w-44 rounded-2xl border-2 border-dashed border-[#3F8F62] bg-white/5 flex flex-col items-center justify-center text-center p-4">
              <Camera size={32} className="text-[#3F8F62]" />
              <p className="mt-2.5 text-xs font-medium text-white">
                Camera Preview Placeholder
              </p>
              <p className="mt-1 text-[11px] text-white/65">
                Point your phone camera at the shop&apos;s Stamphy QR sticker
              </p>
            </div>
            <span className="mt-4 text-[11px] text-white/70 inline-flex items-center gap-1.5">
              <QrCode size={13} className="text-[#3F8F62]" />
              Browser camera scanning is simulated in this frontend prototype
            </span>
          </div>

          <div className="p-4 bg-[#E8F2EB]/60 border-t border-[#E1E5E2] flex items-start gap-2.5">
            <Info size={16} className="text-[#3F8F62] shrink-0 mt-0.5" />
            <p className="text-xs text-[#171A18] leading-relaxed">
              <strong>Camera permissions:</strong> On mobile browsers, allow camera access when prompted to scan counter QR stickers automatically, or enter the shop URL below.
            </p>
          </div>
        </div>

        {/* Manual Shop URL / Code Entry */}
        <div className="bg-white border border-[#E1E5E2] rounded-xl p-5 shadow-xs">
          <h2 className="text-sm font-semibold text-[#171A18]">
            Enter Shop URL or Code Manually
          </h2>
          <p className="text-xs text-[#777F79] mt-0.5">
            Paste a shop link like <span className="font-mono text-[#171A18]">yourapp.com/s/sunshine-cafe</span> or slug <span className="font-mono text-[#171A18]">sunshine-cafe</span>.
          </p>
          <form onSubmit={handleManualSubmit} className="mt-3 flex flex-col sm:flex-row gap-2">
            <div className="relative flex-1">
              <Link2
                size={15}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[#777F79]"
              />
              <input
                type="text"
                value={manualInput}
                onChange={(e) => setManualInput(e.target.value)}
                placeholder="sunshine-cafe"
                className="w-full h-10 pl-9 pr-3 rounded-lg border border-[#E1E5E2] text-sm focus:outline-none focus:border-[#3F8F62]"
              />
            </div>
            <Button type="submit" variant="primary">
              Open Shop
              <ArrowRight size={15} />
            </Button>
          </form>
          {error && (
            <p className="mt-2.5 text-xs text-[#D65B5B] bg-[#F9EAEA] border border-[#EFCFCF] rounded-lg px-3 py-2">
              {error}
            </p>
          )}
        </div>

        {/* Simulate Scanning Demo Presets */}
        <div className="bg-white border border-[#E1E5E2] rounded-xl p-5 shadow-xs">
          <h2 className="text-sm font-semibold text-[#171A18]">
            Quick Open Registered Shop QR
          </h2>
          <p className="text-xs text-[#777F79] mt-0.5">
            Tap any shop sticker below to jump directly to its public QR page.
          </p>
          {state.shops.length === 0 ? (
            <div className="mt-3.5 rounded-xl border border-dashed border-[#E1E5E2] bg-[#F8FAF8] p-4 text-center">
              <p className="text-xs font-medium text-[#171A18]">No shops registered yet</p>
              <p className="text-[11px] text-[#777F79] mt-1">
                Register a merchant account first to create a shop and generate its QR sticker.
              </p>
            </div>
          ) : (
            <div className="mt-3.5 grid sm:grid-cols-2 gap-2.5">
              {state.shops.map((shop) => (
                <button
                  key={shop.id}
                  type="button"
                  onClick={() => navigate(`/s/${shop.slug}`)}
                  className="p-3 rounded-xl border border-[#E1E5E2] hover:border-[#3F8F62] hover:bg-[#E8F2EB]/30 transition flex items-center gap-3 text-left"
                >
                  <ShopAvatar code={shop.logoCode} size="sm" />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-[#171A18] truncate">
                      {shop.name}
                    </p>
                    <p className="text-[11px] text-[#777F79] truncate">
                      /s/{shop.slug}
                    </p>
                  </div>
                  <QrCode size={16} className="text-[#3F8F62] shrink-0" />
                </button>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};
