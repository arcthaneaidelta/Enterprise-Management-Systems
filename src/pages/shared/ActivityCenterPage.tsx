import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search } from 'lucide-react';
import { useVantage } from '../../store/VantageContext';
import { PageHeader } from '../../components/ui/PageHeader';
import { ActivityTimeline } from '../../components/ui/ActivityTimeline';
import { SelectInput } from '../../components/ui/FormFields';

export const ActivityCenterPage: React.FC = () => {
  const navigate = useNavigate();
  const { activities } = useVantage();

  const [moduleFilter, setModuleFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');
  const [dateFilter, setDateFilter] = useState('');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return activities.filter((ev) => {
      if (moduleFilter !== 'All' && ev.module !== moduleFilter) return false;
      if (typeFilter !== 'All' && ev.type !== typeFilter) return false;
      if (dateFilter && ev.date !== dateFilter) return false;
      if (
        q &&
        !ev.title.toLowerCase().includes(q) &&
        !ev.description.toLowerCase().includes(q) &&
        !ev.actor.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [activities, moduleFilter, typeFilter, dateFilter, query]);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Shared Platform · Operational Audit Log"
        title="Activity Center"
        description="Unified chronological event stream capturing employee records, rule changes, calculation batches, inspections, work orders, and shared catalog updates."
      />

      <div className="rounded-lg border border-[#E4E2DC] bg-[#FCFBF8]">
        {/* Filters Bar */}
        <div className="flex flex-col gap-3 border-b border-[#E4E2DC] p-4 md:flex-row md:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#929995]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search activity title, description, or actor..."
              className="w-full rounded-md border border-[#E4E2DC] bg-[#F5F3EE]/60 py-2 pl-8.5 pr-3 text-[13px] text-[#29343A] focus:border-[#667F8A] focus:bg-[#FCFBF8] focus:outline-none"
            />
          </div>
          <SelectInput
            value={moduleFilter}
            onChange={(e) => setModuleFilter(e.target.value)}
            className="md:w-44"
            aria-label="Filter by module"
          >
            <option value="All">All Modules</option>
            <option value="Compensation">Compensation</option>
            <option value="Fleet">Fleet</option>
            <option value="Platform">Platform</option>
          </SelectInput>
          <SelectInput
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="md:w-44"
            aria-label="Filter by event type"
          >
            <option value="All">All Event Types</option>
            {['Employee', 'Rule', 'Batch', 'Vehicle', 'Inspection', 'Work Order', 'Maintenance', 'Catalog'].map(
              (t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              )
            )}
          </SelectInput>
          <input
            type="date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="rounded-md border border-[#E4E2DC] bg-[#FCFBF8] px-3 py-2 text-[13px] text-[#29343A] focus:border-[#667F8A] focus:outline-none"
            aria-label="Filter by date"
          />
          {(moduleFilter !== 'All' || typeFilter !== 'All' || dateFilter || query) && (
            <button
              type="button"
              onClick={() => {
                setModuleFilter('All');
                setTypeFilter('All');
                setDateFilter('');
                setQuery('');
              }}
              className="text-[12px] font-medium text-[#B77D69] hover:underline"
            >
              Reset
            </button>
          )}
        </div>

        <div className="p-5">
          <ActivityTimeline
            events={filtered}
            onSelect={(ev) => navigate(ev.targetPath)}
          />
        </div>
      </div>
    </div>
  );
};
