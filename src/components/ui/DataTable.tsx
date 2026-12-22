import React, { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Download,
  Search,
} from 'lucide-react';

export interface ColumnDef<T> {
  key: string;
  header: string;
  align?: 'left' | 'right' | 'center';
  sortable?: boolean;
  sortValue?: (row: T) => string | number;
  render: (row: T) => React.ReactNode;
  hideOnMobile?: boolean;
  className?: string;
}

interface DataTableProps<T> {
  data: T[];
  columns: ColumnDef<T>[];
  rowKey: (row: T) => string;
  onRowClick?: (row: T) => void;
  searchPlaceholder?: string;
  searchFilter?: (row: T, query: string) => boolean;
  toolbarExtra?: React.ReactNode;
  onExportCsv?: () => void;
  initialPageSize?: number;
  emptyTitle?: string;
  emptyDescription?: string;
  compact?: boolean;
}

export function DataTable<T>({
  data,
  columns,
  rowKey,
  onRowClick,
  searchPlaceholder = 'Search records...',
  searchFilter,
  toolbarExtra,
  onExportCsv,
  initialPageSize = 8,
  emptyTitle = 'No matching records',
  emptyDescription = 'Try adjusting your search criteria or active filters.',
  compact = false,
}: DataTableProps<T>) {
  const [query, setQuery] = useState('');
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(initialPageSize);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q || !searchFilter) return data;
    return data.filter((row) => searchFilter(row, q));
  }, [data, query, searchFilter]);

  const sorted = useMemo(() => {
    if (!sortKey) return filtered;
    const col = columns.find((c) => c.key === sortKey);
    if (!col) return filtered;
    return [...filtered].sort((a, b) => {
      const va = col.sortValue
        ? col.sortValue(a)
        : String((a as Record<string, unknown>)[col.key] ?? '');
      const vb = col.sortValue
        ? col.sortValue(b)
        : String((b as Record<string, unknown>)[col.key] ?? '');
      if (typeof va === 'number' && typeof vb === 'number') {
        return sortDir === 'asc' ? va - vb : vb - va;
      }
      return sortDir === 'asc'
        ? String(va).localeCompare(String(vb))
        : String(vb).localeCompare(String(va));
    });
  }, [filtered, sortKey, sortDir, columns]);

  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginated = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return sorted.slice(start, start + pageSize);
  }, [sorted, safePage, pageSize]);

  const toggleSort = (key: string) => {
    if (sortKey !== key) {
      setSortKey(key);
      setSortDir('asc');
    } else if (sortDir === 'asc') {
      setSortDir('desc');
    } else {
      setSortKey(null);
    }
  };

  return (
    <div className="overflow-hidden rounded-lg border border-[#E4E2DC] bg-[#FCFBF8]">
      {/* Toolbar */}
      {(searchFilter || toolbarExtra || onExportCsv) && (
        <div className="flex flex-col gap-3 border-b border-[#E4E2DC] px-4 py-3.5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-1 flex-wrap items-center gap-2.5">
            {searchFilter && (
              <div className="relative w-full sm:w-72">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#929995]" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setPage(1);
                  }}
                  placeholder={searchPlaceholder}
                  className="w-full rounded-md border border-[#E4E2DC] bg-[#F5F3EE]/60 py-1.5 pl-8.5 pr-3 text-[13px] text-[#29343A] placeholder:text-[#929995] focus:border-[#667F8A] focus:bg-[#FCFBF8] focus:outline-none"
                />
              </div>
            )}
            {toolbarExtra}
          </div>

          <div className="flex items-center justify-between gap-3 lg:justify-end">
            <span className="font-ui text-[12px] text-[#929995] tabular-nums">
              {sorted.length} {sorted.length === 1 ? 'record' : 'records'}
            </span>
            {onExportCsv && (
              <button
                type="button"
                onClick={onExportCsv}
                className="inline-flex items-center gap-1.5 rounded-md border border-[#E4E2DC] bg-[#FCFBF8] px-3 py-1.5 text-[12px] font-medium text-[#3E515B] transition-colors hover:bg-[#E7ECEB]/70"
              >
                <Download className="h-3.5 w-3.5 text-[#667F8A]" />
                Export CSV
              </button>
            )}
          </div>
        </div>
      )}

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-[#E4E2DC] bg-[#F5F3EE]/80">
              {columns.map((col) => (
                <th
                  key={col.key}
                  className={`whitespace-nowrap px-4 py-2.5 font-ui text-[11px] font-semibold uppercase tracking-[0.08em] text-[#667F8A] ${
                    col.align === 'right'
                      ? 'text-right'
                      : col.align === 'center'
                        ? 'text-center'
                        : 'text-left'
                  } ${col.hideOnMobile ? 'hidden md:table-cell' : ''} ${col.className || ''}`}
                >
                  {col.sortable ? (
                    <button
                      type="button"
                      onClick={() => toggleSort(col.key)}
                      className={`inline-flex items-center gap-1 hover:text-[#29343A] ${
                        col.align === 'right' ? 'flex-row-reverse' : ''
                      }`}
                    >
                      <span>{col.header}</span>
                      {sortKey === col.key ? (
                        sortDir === 'asc' ? (
                          <ArrowUp className="h-3 w-3 text-[#B77D69]" />
                        ) : (
                          <ArrowDown className="h-3 w-3 text-[#B77D69]" />
                        )
                      ) : (
                        <ArrowUpDown className="h-3 w-3 opacity-45" />
                      )}
                    </button>
                  ) : (
                    col.header
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E4E2DC]/80">
            {paginated.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="px-6 py-12 text-center">
                  <p className="text-[14px] font-medium text-[#29343A]">
                    {emptyTitle}
                  </p>
                  <p className="mt-1 text-[13px] text-[#929995]">
                    {emptyDescription}
                  </p>
                </td>
              </tr>
            ) : (
              paginated.map((row) => (
                <tr
                  key={rowKey(row)}
                  onClick={onRowClick ? () => onRowClick(row) : undefined}
                  className={`transition-colors ${
                    onRowClick
                      ? 'cursor-pointer hover:bg-[#E7ECEB]/40'
                      : 'hover:bg-[#F5F3EE]/50'
                  }`}
                >
                  {columns.map((col) => (
                    <td
                      key={col.key}
                      className={`px-4 ${
                        compact ? 'py-2.5' : 'py-3.5'
                      } text-[13px] text-[#29343A] ${
                        col.align === 'right'
                          ? 'text-right tabular-nums'
                          : col.align === 'center'
                            ? 'text-center'
                            : 'text-left'
                      } ${col.hideOnMobile ? 'hidden md:table-cell' : ''} ${
                        col.className || ''
                      }`}
                    >
                      {col.render(row)}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {sorted.length > 0 && (
        <div className="flex flex-col gap-2.5 border-t border-[#E4E2DC] bg-[#F5F3EE]/45 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2 text-[12px] text-[#667F8A]">
            <span>Rows per page</span>
            <select
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setPage(1);
              }}
              aria-label="Rows per page"
              className="rounded border border-[#E4E2DC] bg-[#FCFBF8] px-2 py-1 text-[12px] text-[#29343A] focus:border-[#667F8A] focus:outline-none"
            >
              {[5, 8, 10, 15, 25].map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
            <span className="ml-2 tabular-nums text-[#929995]">
              {(safePage - 1) * pageSize + 1}–
              {Math.min(safePage * pageSize, sorted.length)} of {sorted.length}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="inline-flex h-7 w-7 items-center justify-center rounded border border-[#E4E2DC] bg-[#FCFBF8] text-[#3E515B] transition-colors hover:bg-[#E7ECEB] disabled:opacity-40"
              aria-label="Previous page"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>
            <span className="px-2 font-ui text-[12px] text-[#3E515B] tabular-nums">
              Page {safePage} / {totalPages}
            </span>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="inline-flex h-7 w-7 items-center justify-center rounded border border-[#E4E2DC] bg-[#FCFBF8] text-[#3E515B] transition-colors hover:bg-[#E7ECEB] disabled:opacity-40"
              aria-label="Next page"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
