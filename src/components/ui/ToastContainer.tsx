import React from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { useStamphy } from '../../store/StamphyContext';

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useStamphy();

  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed top-4 right-4 z-[60] flex flex-col gap-2 w-[calc(100vw-2rem)] max-w-sm pointer-events-none"
      aria-live="polite"
    >
      {toasts.map((toast) => {
        const icon =
          toast.type === 'success' ? (
            <CheckCircle2 size={18} className="text-[#3F8F62] shrink-0 mt-0.5" />
          ) : toast.type === 'error' ? (
            <AlertCircle size={18} className="text-[#D65B5B] shrink-0 mt-0.5" />
          ) : (
            <Info size={18} className="text-[#171A18] shrink-0 mt-0.5" />
          );

        const borderTone =
          toast.type === 'success'
            ? 'border-[#C9E2D2]'
            : toast.type === 'error'
            ? 'border-[#EFCFCF]'
            : 'border-[#E1E5E2]';

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto bg-white border ${borderTone} rounded-xl shadow-lg px-4 py-3 flex items-start gap-3`}
          >
            {icon}
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-[#171A18]">{toast.title}</p>
              {toast.message && (
                <p className="text-xs text-[#777F79] mt-0.5 leading-relaxed">
                  {toast.message}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
              className="p-1 rounded text-[#777F79] hover:text-[#171A18]"
            >
              <X size={14} />
            </button>
          </div>
        );
      })}
    </div>
  );
};
