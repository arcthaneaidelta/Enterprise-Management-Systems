import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  CheckCircle2,
  MessageSquare,
  RotateCcw,
  Send,
} from 'lucide-react';
import { useVantage } from '../../store/VantageContext';
import { BatchStatus } from '../../types';
import { formatCurrency, formatDate } from '../../services/exportUtils';
import { PageHeader } from '../../components/ui/PageHeader';
import { Tabs } from '../../components/ui/Tabs';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { PrimaryButton, TextAreaInput } from '../../components/ui/FormFields';

export const ApprovalsPage: React.FC = () => {
  const navigate = useNavigate();
  const { settings, batches, updateBatchStatus, addBatchComment } = useVantage();

  const [statusTab, setStatusTab] = useState<string>('All');
  const [selectedId, setSelectedId] = useState<string>(batches[0]?.id || '');
  const [commentInput, setCommentInput] = useState('');
  const [confirmAction, setConfirmAction] = useState<{
    status: BatchStatus;
    title: string;
    description: string;
    tone: 'primary' | 'terracotta' | 'danger';
  } | null>(null);

  const filteredBatches = useMemo(() => {
    if (statusTab === 'All') return batches;
    return batches.filter((b) => b.status === statusTab);
  }, [batches, statusTab]);

  const activeBatch = useMemo(
    () =>
      batches.find((b) => b.id === selectedId) ||
      filteredBatches[0] ||
      batches[0] ||
      null,
    [batches, filteredBatches, selectedId]
  );

  const handlePostComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeBatch || !commentInput.trim()) return;
    addBatchComment(activeBatch.id, commentInput);
    setCommentInput('');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Employee Compensation · Governance & Sign-Off"
        title="Reviews & Approvals"
        description="Review calculation batches, inspect exceptions, exchange comments, and approve or return compensation runs."
        actions={
          <PrimaryButton
            variant="terracotta"
            onClick={() => navigate('/app/compensation/calculate')}
          >
            New Calculation Batch
          </PrimaryButton>
        }
      />

      <Tabs
        activeTab={statusTab}
        onChange={(t) => {
          setStatusTab(t);
          const first = t === 'All' ? batches[0] : batches.find((b) => b.status === t);
          if (first) setSelectedId(first.id);
        }}
        layoutId="approvals-status-tabs"
        tabs={[
          { id: 'All', label: 'All Batches', count: batches.length },
          {
            id: 'Draft',
            label: 'Draft',
            count: batches.filter((b) => b.status === 'Draft').length,
          },
          {
            id: 'Pending Review',
            label: 'Pending Review',
            count: batches.filter((b) => b.status === 'Pending Review').length,
          },
          {
            id: 'Approved',
            label: 'Approved',
            count: batches.filter((b) => b.status === 'Approved').length,
          },
          {
            id: 'Returned',
            label: 'Returned',
            count: batches.filter((b) => b.status === 'Returned').length,
          },
        ]}
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Batch List */}
        <div className="space-y-2.5 lg:col-span-4">
          {filteredBatches.map((batch) => {
            const active = activeBatch?.id === batch.id;
            return (
              <button
                key={batch.id}
                type="button"
                onClick={() => setSelectedId(batch.id)}
                className={`w-full rounded-lg border p-4 text-left transition-all ${
                  active
                    ? 'border-[#3E515B] bg-[#3E515B] text-[#FCFBF8]'
                    : 'border-[#E4E2DC] bg-[#FCFBF8] text-[#29343A] hover:border-[#667F8A]'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <span
                    className={`font-ui text-[11px] font-semibold ${
                      active ? 'text-[#D9CBB8]' : 'text-[#667F8A]'
                    }`}
                  >
                    {batch.id}
                  </span>
                  <StatusBadge status={batch.status} />
                </div>
                <p className="mt-1.5 text-[14px] font-semibold">{batch.title}</p>
                <div
                  className={`mt-2.5 flex items-center justify-between text-[12px] ${
                    active ? 'text-[#E7ECEB]/80' : 'text-[#667F8A]'
                  }`}
                >
                  <span>{batch.items.length} employees</span>
                  <span className="font-semibold tabular-nums">
                    {formatCurrency(batch.totalGross, settings.currency)}
                  </span>
                </div>
              </button>
            );
          })}
          {filteredBatches.length === 0 && (
            <div className="rounded-lg border border-[#E4E2DC] bg-[#FCFBF8] p-8 text-center text-[13px] text-[#929995]">
              No batches in this status group.
            </div>
          )}
        </div>

        {/* Right Batch Detail & Actions */}
        <div className="lg:col-span-8">
          {activeBatch ? (
            <div className="space-y-5 rounded-lg border border-[#E4E2DC] bg-[#FCFBF8] p-6">
              <div className="flex flex-col gap-4 border-b border-[#E4E2DC] pb-5 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-ui text-[12px] font-semibold text-[#667F8A]">
                      {activeBatch.id}
                    </span>
                    <StatusBadge status={activeBatch.status} size="md" />
                  </div>
                  <h2 className="mt-1.5 text-[20px] font-semibold text-[#29343A]">
                    {activeBatch.title}
                  </h2>
                  <p className="mt-1 text-[12px] text-[#667F8A]">
                    Period {formatDate(activeBatch.periodStart)} – {formatDate(activeBatch.periodEnd)} ·{' '}
                    {activeBatch.frequency} · Prepared by {activeBatch.createdBy}
                  </p>
                </div>

                {/* Workflow Action Controls */}
                <div className="flex flex-wrap gap-2">
                  {(activeBatch.status === 'Draft' || activeBatch.status === 'Returned') && (
                    <PrimaryButton
                      size="sm"
                      onClick={() =>
                        setConfirmAction({
                          status: 'Pending Review',
                          title: `Submit ${activeBatch.id} for review?`,
                          description:
                            'This will move the calculation batch into the Pending Review queue and notify approvers.',
                          tone: 'primary',
                        })
                      }
                    >
                      <Send className="h-3.5 w-3.5" />
                      Submit for Review
                    </PrimaryButton>
                  )}

                  {activeBatch.status === 'Pending Review' && (
                    <>
                      <PrimaryButton
                        size="sm"
                        variant="secondary"
                        onClick={() =>
                          setConfirmAction({
                            status: 'Returned',
                            title: `Return ${activeBatch.id} for revision?`,
                            description:
                              'The batch will be returned to the compensation analyst with your review note.',
                            tone: 'danger',
                          })
                        }
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        Return
                      </PrimaryButton>
                      <PrimaryButton
                        size="sm"
                        variant="terracotta"
                        onClick={() =>
                          setConfirmAction({
                            status: 'Approved',
                            title: `Approve ${activeBatch.id}?`,
                            description: `Confirm approval of ${formatCurrency(
                              activeBatch.totalGross,
                              settings.currency
                            )} across ${activeBatch.items.length} employees.`,
                            tone: 'terracotta',
                          })
                        }
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Approve Batch
                      </PrimaryButton>
                    </>
                  )}
                </div>
              </div>

              {/* Summary Strip */}
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-md border border-[#E4E2DC] bg-[#F5F3EE]/65 p-3.5">
                  <p className="font-ui text-[10px] uppercase tracking-wider text-[#929995]">
                    Total Gross
                  </p>
                  <p className="mt-1 text-[18px] font-semibold tabular-nums text-[#29343A]">
                    {formatCurrency(activeBatch.totalGross, settings.currency)}
                  </p>
                </div>
                <div className="rounded-md border border-[#E4E2DC] bg-[#F5F3EE]/65 p-3.5">
                  <p className="font-ui text-[10px] uppercase tracking-wider text-[#929995]">
                    Employees
                  </p>
                  <p className="mt-1 text-[18px] font-semibold tabular-nums text-[#29343A]">
                    {activeBatch.items.length}
                  </p>
                </div>
                <div className="rounded-md border border-[#E4E2DC] bg-[#F5F3EE]/65 p-3.5">
                  <p className="font-ui text-[10px] uppercase tracking-wider text-[#929995]">
                    Average Payout
                  </p>
                  <p className="mt-1 text-[18px] font-semibold tabular-nums text-[#29343A]">
                    {formatCurrency(activeBatch.averageCompensation, settings.currency)}
                  </p>
                </div>
                <div className="rounded-md border border-[#E4E2DC] bg-[#F5F3EE]/65 p-3.5">
                  <p className="font-ui text-[10px] uppercase tracking-wider text-[#929995]">
                    Exceptions
                  </p>
                  <p
                    className={`mt-1 text-[18px] font-semibold tabular-nums ${
                      activeBatch.exceptionsCount > 0 ? 'text-[#B77D69]' : 'text-[#2D4745]'
                    }`}
                  >
                    {activeBatch.exceptionsCount}
                  </p>
                </div>
              </div>

              {/* Breakdown Table */}
              <div className="overflow-x-auto rounded-md border border-[#E4E2DC]">
                <table className="w-full border-collapse text-left text-[12px]">
                  <thead>
                    <tr className="border-b border-[#E4E2DC] bg-[#F5F3EE]/80 font-ui text-[10px] font-semibold uppercase tracking-[0.08em] text-[#667F8A]">
                      <th className="px-3.5 py-2.5">Employee</th>
                      <th className="px-3.5 py-2.5">Rule Type</th>
                      <th className="px-3.5 py-2.5 text-right">Base</th>
                      <th className="px-3.5 py-2.5 text-right">Variable</th>
                      <th className="px-3.5 py-2.5 text-right">Allowances</th>
                      <th className="px-3.5 py-2.5 text-right">Gross</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E4E2DC]/80">
                    {activeBatch.items.map((item) => (
                      <tr key={item.employeeId}>
                        <td className="px-3.5 py-2.5">
                          <p className="font-semibold text-[#29343A]">{item.employeeName}</p>
                          {item.requiresReview && (
                            <p className="mt-0.5 inline-flex items-center gap-1 text-[11px] text-[#B77D69]">
                              <AlertTriangle className="h-3 w-3" />
                              {item.exceptionReason}
                            </p>
                          )}
                        </td>
                        <td className="px-3.5 py-2.5 text-[#667F8A]">{item.compensationType}</td>
                        <td className="px-3.5 py-2.5 text-right tabular-nums">
                          {formatCurrency(item.baseAmount, settings.currency)}
                        </td>
                        <td className="px-3.5 py-2.5 text-right tabular-nums">
                          {formatCurrency(item.variableAmount, settings.currency)}
                        </td>
                        <td className="px-3.5 py-2.5 text-right tabular-nums">
                          {formatCurrency(item.allowances + item.adjustments, settings.currency)}
                        </td>
                        <td className="px-3.5 py-2.5 text-right font-semibold tabular-nums text-[#29343A]">
                          {formatCurrency(item.grossTotal, settings.currency)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Submission History & Comments */}
              <div className="border-t border-[#E4E2DC] pt-5">
                <div className="flex items-center gap-2">
                  <MessageSquare className="h-4 w-4 text-[#667F8A]" />
                  <h3 className="text-[14px] font-semibold text-[#29343A]">
                    Review Comments &amp; Decision History ({activeBatch.comments.length})
                  </h3>
                </div>

                <div className="mt-3 space-y-2.5">
                  {activeBatch.comments.map((c) => (
                    <div
                      key={c.id}
                      className="rounded-md border border-[#E4E2DC] bg-[#F5F3EE]/60 px-4 py-3 text-[13px]"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-semibold text-[#29343A]">
                          {c.author}{' '}
                          <span className="font-normal text-[#667F8A]">({c.role})</span>
                        </span>
                        <span className="font-ui text-[11px] text-[#929995]">
                          {c.action && <strong className="mr-1.5 text-[#B77D69]">{c.action}</strong>}
                          {c.date}
                        </span>
                      </div>
                      <p className="mt-1 text-[#3E515B]">{c.text}</p>
                    </div>
                  ))}
                  {activeBatch.comments.length === 0 && (
                    <p className="text-[12px] text-[#929995]">
                      No comments logged on this batch yet.
                    </p>
                  )}
                </div>

                <form onSubmit={handlePostComment} className="mt-4 flex flex-col gap-2.5 sm:flex-row">
                  <TextAreaInput
                    value={commentInput}
                    onChange={(e) => setCommentInput(e.target.value)}
                    placeholder="Add a review comment or justification note..."
                    className="min-h-[44px] flex-1"
                  />
                  <PrimaryButton
                    type="submit"
                    variant="secondary"
                    disabled={!commentInput.trim()}
                    className="self-end"
                  >
                    Post Comment
                  </PrimaryButton>
                </form>
              </div>
            </div>
          ) : null}
        </div>
      </div>

      {/* Confirmation Dialog */}
      <ConfirmDialog
        open={!!confirmAction}
        onClose={() => setConfirmAction(null)}
        onConfirm={() => {
          if (activeBatch && confirmAction) {
            updateBatchStatus(activeBatch.id, confirmAction.status, commentInput);
            setCommentInput('');
          }
        }}
        title={confirmAction?.title || ''}
        description={confirmAction?.description || ''}
        confirmLabel={confirmAction?.status === 'Approved' ? 'Confirm Approval' : 'Confirm'}
        tone={confirmAction?.tone || 'primary'}
      />
    </div>
  );
};
