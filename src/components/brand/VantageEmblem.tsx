import React from 'react';
import { motion } from 'framer-motion';

interface VantageEmblemProps {
  size?: number;
  variant?: 'dark' | 'light' | 'accent';
  animated?: boolean;
  className?: string;
}

/**
 * Interlocking architectural dual-form emblem representing Workforce & Fleet operations.
 */
export const VantageEmblem: React.FC<VantageEmblemProps> = ({
  size = 32,
  variant = 'dark',
  animated = false,
  className = '',
}) => {
  const primaryFill =
    variant === 'light' ? '#FCFBF8' : variant === 'accent' ? '#3E515B' : '#29343A';
  const secondaryFill = variant === 'light' ? '#D9CBB8' : '#B77D69';
  const hairline = variant === 'light' ? 'rgba(252,251,248,0.22)' : 'rgba(62,81,91,0.18)';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect
        x="1"
        y="1"
        width="38"
        height="38"
        rx="6"
        stroke={hairline}
        strokeWidth="1.25"
      />
      {/* Form A: Workforce / Structural Left Frame */}
      <motion.path
        d="M9 11H23V16H14V29H9V11Z"
        fill={primaryFill}
        initial={animated ? { x: -4, opacity: 0 } : false}
        animate={animated ? { x: 0, opacity: 1 } : undefined}
        transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
      />
      {/* Form B: Fleet / Interlocking Right Frame */}
      <motion.path
        d="M17 29H31V11H26V24H17V29Z"
        fill={secondaryFill}
        initial={animated ? { x: 4, opacity: 0 } : false}
        animate={animated ? { x: 0, opacity: 1 } : undefined}
        transition={{ duration: 0.65, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
      />
    </svg>
  );
};

export const VantageWordmark: React.FC<{
  variant?: 'dark' | 'light';
  subtitle?: string;
  compact?: boolean;
}> = ({ variant = 'dark', subtitle, compact = false }) => {
  const textColor = variant === 'light' ? 'text-[#FCFBF8]' : 'text-[#29343A]';
  const subColor = variant === 'light' ? 'text-[#D9CBB8]/80' : 'text-[#929995]';

  return (
    <div className="flex items-center gap-2.5 select-none">
      <VantageEmblem size={compact ? 28 : 32} variant={variant} />
      {!compact && (
        <div className="flex flex-col leading-none">
          <span
            className={`text-[15px] font-bold tracking-[0.22em] ${textColor}`}
          >
            VANTAGE
          </span>
          {subtitle && (
            <span
              className={`mt-1 text-[10px] font-medium tracking-[0.12em] uppercase ${subColor}`}
            >
              {subtitle}
            </span>
          )}
        </div>
      )}
    </div>
  );
};
