import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { ActivityEvent } from '../../types';

interface ActivityTimelineProps {
  events: ActivityEvent[];
  onSelect?: (event: ActivityEvent) => void;
  compact?: boolean;
}

export const ActivityTimeline: React.FC<ActivityTimelineProps> = ({
  events,
  onSelect,
  compact = false,
}) => {
  if (events.length === 0) {
    return (
      <div className="py-10 text-center text-[13px] text-[#929995]">
        No activity events match the current filter.
      </div>
    );
  }

  return (
    <div className="relative space-y-0">
      {events.map((ev, idx) => {
        const dotColor =
          ev.module === 'Compensation'
            ? 'bg-[#667F8A]'
            : ev.module === 'Fleet'
              ? 'bg-[#B77D69]'
              : 'bg-[#3E515B]';

        return (
          <div
            key={ev.id}
            onClick={onSelect ? () => onSelect(ev) : undefined}
            className={`group relative flex gap-3.5 ${
              compact ? 'py-3' : 'py-4'
            } ${
              onSelect
                ? 'cursor-pointer rounded-md px-2.5 transition-colors hover:bg-[#E7ECEB]/40'
                : 'px-1'
            }`}
          >
            {/* Vertical connector */}
            <div className="relative flex flex-col items-center">
              <span
                className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${dotColor}`}
              />
              {idx < events.length - 1 && (
                <span className="mt-1.5 w-px flex-1 bg-[#E4E2DC]" />
              )}
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-2">
                <p className="text-[13px] font-medium text-[#29343A] group-hover:text-[#3E515B]">
                  {ev.title}
                </p>
                {onSelect && (
                  <ArrowUpRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#929995] opacity-0 transition-opacity group-hover:opacity-100" />
                )}
              </div>
              <p className="mt-0.5 text-[12px] leading-relaxed text-[#667F8A]">
                {ev.description}
              </p>
              <div className="mt-1.5 flex flex-wrap items-center gap-2 font-ui text-[11px] text-[#929995]">
                <span className="font-medium text-[#3E515B]">{ev.module}</span>
                <span>·</span>
                <span>{ev.type}</span>
                <span>·</span>
                <span>{ev.actor}</span>
                <span>·</span>
                <span>{ev.timestamp}</span>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};
