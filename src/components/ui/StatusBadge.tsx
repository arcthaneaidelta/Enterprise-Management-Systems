import React from 'react';

type Tone = 'neutral' | 'positive' | 'warning' | 'critical' | 'slate' | 'terracotta';

const STATUS_TONE_MAP: Record<string, Tone> = {
  // Positive / Active
  Active: 'positive',
  Operational: 'positive',
  Approved: 'positive',
  Passed: 'positive',
  Pass: 'positive',
  Completed: 'positive',
  Closed: 'neutral',
  Verified: 'positive',
  Optimal: 'positive',
  Good: 'positive',
  Enabled: 'positive',
  'In Stock': 'positive',
  Installed: 'slate',

  // Attention / Pending
  'Pending Review': 'terracotta',
  'Pending Verification': 'warning',
  'Due Soon': 'warning',
  'Scheduled Maintenance': 'warning',
  Scheduled: 'slate',
  Monitor: 'warning',
  'Attention Required': 'warning',
  'Awaiting Parts': 'warning',
  'In Progress': 'slate',
  Diagnosed: 'slate',
  Reported: 'neutral',
  'On Leave': 'warning',
  Probation: 'warning',
  Seasonal: 'warning',
  'Under Review': 'terracotta',
  Draft: 'neutral',
  'In Repair': 'warning',

  // Critical / Returned / Out of Service
  Returned: 'critical',
  Failed: 'critical',
  Overdue: 'critical',
  'Under Repair': 'terracotta',
  'Out of Service': 'critical',
  'Replace Soon': 'terracotta',
  Flagged: 'critical',
  Critical: 'critical',
  High: 'terracotta',
  Medium: 'warning',
  Low: 'neutral',
  Inactive: 'neutral',
  Disabled: 'neutral',
  Retired: 'neutral',
  'Not Applicable': 'neutral',
};

const TONE_CLASSES: Record<Tone, string> = {
  positive: 'bg-[#E7ECEB] text-[#2D4745] border-[#C9D8D5]',
  slate: 'bg-[#E7ECEB]/80 text-[#3E515B] border-[#CED8DB]',
  warning: 'bg-[#F3ECE2] text-[#7D5E36] border-[#DFCDB6]',
  terracotta: 'bg-[#F4EAE6] text-[#945B47] border-[#DFC4BA]',
  critical: 'bg-[#F5E6E4] text-[#8F3E36] border-[#E0BFBA]',
  neutral: 'bg-[#EFECE6] text-[#5B6466] border-[#DDD9D0]',
};

const DOT_CLASSES: Record<Tone, string> = {
  positive: 'bg-[#4D7872]',
  slate: 'bg-[#667F8A]',
  warning: 'bg-[#A67C46]',
  terracotta: 'bg-[#B77D69]',
  critical: 'bg-[#A64B42]',
  neutral: 'bg-[#929995]',
};

interface StatusBadgeProps {
  status: string;
  tone?: Tone;
  size?: 'sm' | 'md';
  dot?: boolean;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  status,
  tone,
  size = 'sm',
  dot = true,
}) => {
  const resolved = tone || STATUS_TONE_MAP[status] || 'neutral';
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded border font-ui font-medium transition-colors ${
        TONE_CLASSES[resolved]
      } ${size === 'sm' ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs'}`}
    >
      {dot && <span className={`h-1.5 w-1.5 rounded-full ${DOT_CLASSES[resolved]}`} />}
      {status}
    </span>
  );
};
