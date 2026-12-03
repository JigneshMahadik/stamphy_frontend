import React, { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import {
  Download,
  Printer,
  RefreshCw,
  Ban,
  ExternalLink,
  Copy,
  Check,
  AlertTriangle,
  RotateCcw,
} from 'lucide-react';
import { MerchantLayout } from '../../layouts/MerchantLayout';
import { ShopAvatar } from '../../components/ui/ShopAvatar';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { Button } from '../../components/ui/Button';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { useStamphy } from '../../store/StamphyContext';

export const MerchantQrCodesPage: React.FC = () => {
  const {
    currentShop,
    replaceShopQr,
    revokeShopQr,
    reactivateShopQr,
    showToast,
  } = useStamphy();
  const navigate = useNavigate();

  const svgContainerRef = useRef<HTMLDivElement>(null);
  const [copied, setCopied] = useState(false);
  const [confirmAction, setConfirmAction] = useState<'replace' | 'revoke' | null>(null);

  if (!currentShop) return null;

  const displayUrl = `yourapp.com/s/${currentShop.slug}`;
  const liveOriginUrl = `${window.location.origin}/s/${currentShop.slug}`;
  const isRevoked = currentShop.qrStatus === 'revoked';

  const handleCopyUrl = () => {
    navigator.clipboard?.writeText(liveOriginUrl).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadQr = () => {
    const svg = svgContainerRef.current?.querySelector('svg');
    if (!svg) return;
    const serializer = new XMLSerializer();
    const source = serializer.serializeToString(svg);
    const blob = new Blob([source], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${currentShop.slug}-stamphy-qr-v${currentShop.qrVersion}.svg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast('success', 'QR Code Downloaded', `Saved ${currentShop.slug} QR sticker SVG.`);
  };

  return (
    <MerchantLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 print:hidden">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-[#171A18]">
              Counter QR Code &amp; Sticker
            </h1>
            <p className="text-sm text-[#777F79] mt-0.5">
              Your permanent physical QR sticker links customers directly to your shop&apos;s loyalty card.
            </p>
          </div>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => navigate(`/s/${currentShop.slug}`)}
          >
            <ExternalLink size={14} />
            Open Public Shop Page
          </Button>
        </div>

        {isRevoked && (
          <div className="bg-[#F9EAEA] border border-[#EFCFCF] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 print:hidden">
            <div className="flex items-start gap-3">
              <AlertTriangle size={18} className="text-[#D65B5B] shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-[#171A18]">
                  Shop QR code is currently revoked
                </p>
                <p className="text-xs text-[#777F79] mt-0.5">
                  Customers cannot submit new stamp requests via this QR, while all existing loyalty cards and records remain preserved.
                </p>
              </div>
            </div>
            <Button
              variant="primary"
              size="sm"
              onClick={() => reactivateShopQr(currentShop.id)}
            >
              <RotateCcw size={14} />
              Reactivate QR
            </Button>
          </div>
        )}

        <div className="grid lg:grid-cols-12 gap-6 items-start">
          {/* Left: Printable Counter Sticker Preview */}
          <div className="lg:col-span-5">
            <div
              id="qr-printable-sticker"
              className="bg-white border-2 border-[#171A18] rounded-2xl p-6 text-center shadow-sm"
            >
              <div className="flex flex-col items-center">
                <ShopAvatar code={currentShop.logoCode} size="lg" />
                <h2 className="mt-3 text-lg font-bold text-[#171A18]">
                  {currentShop.name}
                </h2>
                <p className="text-xs text-[#777F79]">{currentShop.area}</p>
              </div>

              <div
                ref={svgContainerRef}
                onClick={() => navigate(`/s/${currentShop.slug}`)}
                title="Click to preview public shop QR page"
                className={`mt-5 inline-flex p-4 rounded-2xl border border-[#E1E5E2] bg-white cursor-pointer transition hover:border-[#3F8F62] ${
                  isRevoked ? 'opacity-40 grayscale' : ''
                }`}
              >
                <QRCodeSVG
                  value={liveOriginUrl}
                  size={188}
                  bgColor="#FFFFFF"
                  fgColor="#171A18"
                  level="M"
                />
              </div>

              <p className="mt-4 text-sm font-semibold text-[#171A18]">
                Scan &amp; Collect Rewards
              </p>
              <p className="text-xs text-[#777F79] mt-0.5 font-mono">
                {displayUrl}
              </p>

              <div className="mt-4 pt-3 border-t border-dashed border-[#E1E5E2] flex items-center justify-center gap-2 text-[11px] text-[#777F79]">
                <span>Powered by Stamphy</span>
                <span>·</span>
                <span>Sticker v{currentShop.qrVersion}</span>
              </div>
            </div>
          </div>

          {/* Right: Controls & Metadata */}
          <div className="lg:col-span-7 space-y-5 print:hidden">
            <div className="bg-white border border-[#E1E5E2] rounded-xl p-5 sm:p-6 shadow-xs space-y-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-base font-semibold text-[#171A18]">
                    QR Sticker Details
                  </h3>
                  <p className="text-xs text-[#777F79] mt-0.5">
                    Last updated {currentShop.qrLastUpdated} · Version {currentShop.qrVersion}
                  </p>
                </div>
                <StatusBadge
                  status={isRevoked ? 'revoked' : 'active'}
                  label={isRevoked ? 'Revoked' : 'Active'}
                />
              </div>

              <div className="p-3.5 rounded-xl bg-[#F1F3F2] border border-[#E1E5E2] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="min-w-0">
                  <span className="text-[11px] uppercase tracking-wider font-semibold text-[#777F79] block">
                    Public Shop URL
                  </span>
                  <span className="text-sm font-mono font-medium text-[#171A18] truncate block">
                    {displayUrl}
                  </span>
                </div>
                <Button variant="secondary" size="sm" onClick={handleCopyUrl}>
                  {copied ? <Check size={14} /> : <Copy size={14} />}
                  {copied ? 'Copied' : 'Copy Link'}
                </Button>
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <Button variant="primary" onClick={handleDownloadQr}>
                  <Download size={16} />
                  Download QR (SVG)
                </Button>
                <Button variant="dark" onClick={() => window.print()}>
                  <Printer size={16} />
                  Print QR Sticker
                </Button>
                <Button
                  variant="secondary"
                  onClick={() => setConfirmAction('replace')}
                >
                  <RefreshCw size={16} />
                  Replace QR
                </Button>
                {isRevoked ? (
                  <Button
                    variant="primary"
                    onClick={() => reactivateShopQr(currentShop.id)}
                  >
                    <RotateCcw size={16} />
                    Reactivate QR
                  </Button>
                ) : (
                  <Button
                    variant="secondary"
                    className="text-[#D65B5B] hover:bg-[#F9EAEA] border-[#EFCFCF]"
                    onClick={() => setConfirmAction('revoke')}
                  >
                    <Ban size={16} />
                    Revoke QR
                  </Button>
                )}
              </div>
            </div>

            <div className="bg-white border border-[#E1E5E2] rounded-xl p-5 shadow-xs">
              <h3 className="text-sm font-semibold text-[#171A18]">
                Sticker Placement Tips
              </h3>
              <ul className="mt-2.5 space-y-2 text-xs text-[#777F79] leading-relaxed">
                <li>
                  • Place the printed sticker at eye level near your POS or cash counter.
                </li>
                <li>
                  • Customers scan your sticker, then you approve their request inside the Requests menu.
                </li>
                <li>
                  • Revoking or replacing a QR never deletes existing customer cards, stamps, or reward records.
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={confirmAction === 'replace'}
        onClose={() => setConfirmAction(null)}
        onConfirm={() => replaceShopQr(currentShop.id)}
        title="Replace Shop QR Sticker?"
        description="Replacing the QR sticker increments your sticker version and reactivates scanning. All existing customer loyalty cards and stamp history remain intact."
        confirmLabel="Replace QR"
        variant="dark"
      />

      <ConfirmDialog
        open={confirmAction === 'revoke'}
        onClose={() => setConfirmAction(null)}
        onConfirm={() => revokeShopQr(currentShop.id)}
        title="Revoke Shop QR Code?"
        description="Revoking this QR immediately stops new stamp requests from being submitted via QR scan. Existing customer loyalty cards, unlocked rewards, and historical records will remain visible."
        confirmLabel="Revoke QR"
        variant="danger"
      />
    </MerchantLayout>
  );
};
