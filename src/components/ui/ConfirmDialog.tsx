import React, { useState, useEffect } from 'react';
import { Modal } from './Modal';
import { Button } from './Button';

interface ConfirmDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: (reason?: string) => void;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: 'primary' | 'danger' | 'dark';
  showReasonInput?: boolean;
  reasonLabel?: string;
  reasonPlaceholder?: string;
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  open,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  variant = 'primary',
  showReasonInput = false,
  reasonLabel = 'Reason (optional)',
  reasonPlaceholder = 'Add a short note for the customer...',
}) => {
  const [reason, setReason] = useState('');

  useEffect(() => {
    if (!open) setReason('');
  }, [open]);

  return (
    <Modal open={open} onClose={onClose} title={title} maxWidthClass="max-w-md">
      <p className="text-sm text-[#777F79] leading-relaxed">{description}</p>

      {showReasonInput && (
        <div className="mt-4">
          <label className="block text-xs font-medium text-[#171A18] mb-1.5">
            {reasonLabel}
          </label>
          <textarea
            rows={3}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder={reasonPlaceholder}
            className="w-full rounded-lg border border-[#E1E5E2] bg-white px-3 py-2 text-sm text-[#171A18] placeholder:text-[#777F79] focus:outline-none focus:border-[#3F8F62] focus:ring-2 focus:ring-[#3F8F62]/15"
          />
        </div>
      )}

      <div className="mt-6 flex items-center justify-end gap-2.5">
        <Button variant="secondary" onClick={onClose}>
          {cancelLabel}
        </Button>
        <Button
          variant={variant}
          onClick={() => {
            onConfirm(showReasonInput ? reason : undefined);
            onClose();
          }}
        >
          {confirmLabel}
        </Button>
      </div>
    </Modal>
  );
};
