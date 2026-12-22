import React from 'react';
import { motion } from 'framer-motion';

export interface TabItem {
  id: string;
  label: string;
  count?: number;
}

interface TabsProps {
  tabs: TabItem[];
  activeTab: string;
  onChange: (id: string) => void;
  layoutId?: string;
}

export const Tabs: React.FC<TabsProps> = ({
  tabs,
  activeTab,
  onChange,
  layoutId = 'vantage-tab-indicator',
}) => {
  return (
    <div
      className="flex items-center gap-1 overflow-x-auto border-b border-[#E4E2DC]"
      role="tablist"
    >
      {tabs.map((tab) => {
        const isActive = tab.id === activeTab;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(tab.id)}
            className={`relative flex items-center gap-2 whitespace-nowrap px-4 py-3 text-[13px] font-medium transition-colors ${
              isActive
                ? 'text-[#29343A]'
                : 'text-[#929995] hover:text-[#3E515B]'
            }`}
          >
            <span>{tab.label}</span>
            {tab.count !== undefined && (
              <span
                className={`rounded px-1.5 py-0.5 text-[11px] tabular-nums ${
                  isActive
                    ? 'bg-[#E7ECEB] text-[#3E515B]'
                    : 'bg-[#EFECE6] text-[#929995]'
                }`}
              >
                {tab.count}
              </span>
            )}
            {isActive && (
              <motion.span
                layoutId={layoutId}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#B77D69]"
              />
            )}
          </button>
        );
      })}
    </div>
  );
};
