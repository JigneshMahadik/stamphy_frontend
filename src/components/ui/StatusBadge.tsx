import React from 'react';

export type BadgeTone =
  | 'approved'
  | 'active'
  | 'available'
  | 'completed'
  | 'pending'
  | 'rejected'
  | 'revoked'
  | 'expired'
  | 'redeemed'
  | 'paused'
  | 'inactive';

interface StatusBadgeProps {
  status: BadgeTone;
  label?: string;
}

const TONE_MAP: Record<BadgeTone, { classes: string; defaultLabel: string; dot: string }> = {
  approved: {
    classes: 'bg-[#E8F2EB] text-[#3F8F62] border-[#C9E2D2]',
    defaultLabel: 'Approved',
    dot: 'bg-[#3F8F62]',
  },
  active: {
    classes: 'bg-[#E8F2EB] text-[#3F8F62] border-[#C9E2D2]',
    defaultLabel: 'Active',
    dot: 'bg-[#3F8F62]',
  },
  available: {
    classes: 'bg-[#E8F2EB] text-[#3F8F62] border-[#C9E2D2]',
    defaultLabel: 'Available',
    dot: 'bg-[#3F8F62]',
  },
  completed: {
    classes: 'bg-[#171A18] text-white border-[#171A18]',
    defaultLabel: 'Completed',
    dot: 'bg-[#3F8F62]',
  },
  pending: {
    classes: 'bg-[#F1F3F2] text-[#171A18] border-[#E1E5E2]',
    defaultLabel: 'Pending',
    dot: 'bg-[#171A18]',
  },
  rejected: {
    classes: 'bg-[#F9EAEA] text-[#D65B5B] border-[#EFCFCF]',
    defaultLabel: 'Rejected',
    dot: 'bg-[#D65B5B]',
  },
  revoked: {
    classes: 'bg-[#F9EAEA] text-[#D65B5B] border-[#EFCFCF]',
    defaultLabel: 'Revoked',
    dot: 'bg-[#D65B5B]',
  },
  expired: {
    classes: 'bg-[#F1F3F2] text-[#777F79] border-[#E1E5E2]',
    defaultLabel: 'Expired',
    dot: 'bg-[#777F79]',
  },
  redeemed: {
    classes: 'bg-[#F1F3F2] text-[#777F79] border-[#E1E5E2]',
    defaultLabel: 'Redeemed',
    dot: 'bg-[#777F79]',
  },
  paused: {
    classes: 'bg-[#F1F3F2] text-[#777F79] border-[#E1E5E2]',
    defaultLabel: 'Paused',
    dot: 'bg-[#777F79]',
  },
  inactive: {
    classes: 'bg-[#F1F3F2] text-[#777F79] border-[#E1E5E2]',
    defaultLabel: 'Inactive',
    dot: 'bg-[#777F79]',
  },
};

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, label }) => {
  const cfg = TONE_MAP[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border ${cfg.classes}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${cfg.dot}`} />
      {label ?? cfg.defaultLabel}
    </span>
  );
};
