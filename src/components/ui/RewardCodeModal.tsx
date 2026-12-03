import React, { useState } from 'react';
import { Copy, Check, Store, Calendar, ShieldCheck } from 'lucide-react';
import { CustomerReward } from '../../types/stamphy';
import { Modal } from './Modal';
import { Button } from './Button';

interface RewardCodeModalProps {
  reward: CustomerReward | null;
  onClose: () => void;
}

export const RewardCodeModal: React.FC<RewardCodeModalProps> = ({
  reward,
  onClose,
}) => {
  const [copied, setCopied] = useState(false);

  if (!reward) return null;

  const handleCopy = () => {
    navigator.clipboard?.writeText(reward.code).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Modal
      open={Boolean(reward)}
      onClose={onClose}
      title="One-Time Reward Voucher"
      subtitle="Show this code at the shop counter to redeem"
      maxWidthClass="max-w-md"
    >
      <div className="border border-[#E1E5E2] rounded-xl overflow-hidden bg-white">
        <div className="p-4 bg-[#171A18] text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Store size={16} className="text-[#3F8F62]" />
            <span className="text-sm font-semibold">{reward.shopName}</span>
          </div>
          <span className="text-xs px-2 py-0.5 rounded bg-[#3F8F62] text-white font-medium">
            Available
          </span>
        </div>

        <div className="p-5 text-center border-b border-dashed border-[#E1E5E2]">
          <h3 className="text-base font-semibold text-[#171A18]">{reward.title}</h3>
          <p className="text-xs text-[#777F79] mt-1">{reward.description}</p>

          <div className="mt-5 p-4 rounded-xl bg-[#F1F3F2] border border-[#E1E5E2]">
            <p className="text-[11px] uppercase tracking-wider font-semibold text-[#777F79]">
              One-Time Redemption Code
            </p>
            <p className="mt-1.5 text-2xl font-bold tracking-widest font-mono text-[#171A18] tabular-nums">
              {reward.code}
            </p>
            <button
              type="button"
              onClick={handleCopy}
              className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-[#3F8F62] hover:text-[#32764F]"
            >
              {copied ? <Check size={14} /> : <Copy size={14} />}
              {copied ? 'Code copied' : 'Copy reward code'}
            </button>
          </div>
        </div>

        <div className="p-4 bg-[#F1F3F2]/50 space-y-2 text-xs text-[#777F79]">
          <div className="flex items-center gap-2 text-[#171A18]">
            <Calendar size={14} className="text-[#777F79]" />
            <span>
              Valid until <strong className="font-semibold">{reward.expiresAt}</strong>
            </span>
          </div>
          <div className="flex items-start gap-2">
            <ShieldCheck size={14} className="text-[#3F8F62] shrink-0 mt-0.5" />
            <span>
              Redemption instructions: {reward.terms} The merchant enters this code in their Redeem Reward screen to complete redemption.
            </span>
          </div>
        </div>
      </div>

      <div className="mt-5 flex justify-end">
        <Button variant="secondary" onClick={onClose}>
          Close
        </Button>
      </div>
    </Modal>
  );
};
