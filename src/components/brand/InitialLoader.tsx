import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { VantageEmblem } from './VantageEmblem';

interface InitialLoaderProps {
  onComplete: () => void;
}

export const InitialLoader: React.FC<InitialLoaderProps> = ({ onComplete }) => {
  const [progress, setProgress] = useState(0);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const start = performance.now();
    const duration = 1450; // ~1.45s crisp architectural entrance

    let rafId = 0;
    const tick = (now: number) => {
      const elapsed = now - start;
      const t = Math.min(1, elapsed / duration);
      // Ease out cubic
      const eased = 1 - Math.pow(1 - t, 3);
      setProgress(Math.round(eased * 100));
      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        window.setTimeout(() => {
          setVisible(false);
          window.setTimeout(onComplete, 320);
        }, 120);
      }
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [onComplete]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="vantage-initial-loader"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#F5F3EE] bg-arch-grid px-6"
          role="status"
          aria-label="Preparing your workspace"
        >
          {/* Architectural subtle framing hairlines */}
          <div className="pointer-events-none absolute inset-6 border border-[#E4E2DC]/80" />
          <div className="pointer-events-none absolute left-1/2 top-6 h-8 w-px -translate-x-1/2 bg-[#E4E2DC]" />
          <div className="pointer-events-none absolute bottom-6 left-1/2 h-8 w-px -translate-x-1/2 bg-[#E4E2DC]" />

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col items-center"
          >
            <VantageEmblem size={54} variant="dark" animated />

            <h1 className="mt-6 text-[18px] font-bold tracking-[0.34em] text-[#29343A]">
              VANTAGE
            </h1>
            <p className="mt-1.5 text-[11px] font-medium tracking-[0.18em] uppercase text-[#929995]">
              Enterprise Workforce &amp; Fleet Operations
            </p>

            {/* Thin progress indicator */}
            <div className="mt-8 h-[2px] w-56 overflow-hidden bg-[#E4E2DC]">
              <motion.div
                className="h-full bg-[#3E515B]"
                style={{ width: `${progress}%` }}
              />
            </div>

            <div className="mt-3 flex w-56 items-center justify-between text-[11px] font-ui text-[#929995]">
              <span>Preparing your workspace</span>
              <span className="tabular-nums text-[#667F8A]">{progress}%</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
