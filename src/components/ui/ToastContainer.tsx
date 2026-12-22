import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { useVantage } from '../../store/VantageContext';

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useVantage();

  return (
    <div
      className="pointer-events-none fixed bottom-5 right-5 z-[90] flex w-full max-w-sm flex-col gap-2.5 px-4 sm:px-0"
      aria-live="polite"
    >
      <AnimatePresence>
        {toasts.map((toast) => {
          const Icon =
            toast.type === 'success'
              ? CheckCircle2
              : toast.type === 'warning' || toast.type === 'error'
                ? AlertCircle
                : Info;
          const accent =
            toast.type === 'success'
              ? 'text-[#4D7872]'
              : toast.type === 'warning'
                ? 'text-[#B77D69]'
                : toast.type === 'error'
                  ? 'text-[#9A433A]'
                  : 'text-[#667F8A]';

          return (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.98 }}
              transition={{ duration: 0.2 }}
              className="pointer-events-auto flex items-start gap-3 rounded-lg border border-[#E4E2DC] bg-[#FCFBF8] px-4 py-3 shadow-[0_12px_30px_rgba(41,52,58,0.12)]"
            >
              <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${accent}`} />
              <div className="min-w-0 flex-1">
                <p className="text-[13px] font-semibold text-[#29343A]">
                  {toast.title}
                </p>
                {toast.description && (
                  <p className="mt-0.5 text-[12px] text-[#667F8A]">
                    {toast.description}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                className="rounded p-0.5 text-[#929995] hover:bg-[#E7ECEB] hover:text-[#29343A]"
                aria-label="Dismiss notification"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
};
