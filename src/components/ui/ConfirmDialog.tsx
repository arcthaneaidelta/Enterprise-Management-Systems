import React from 'react';
import { AlertTriangle } from 'lucide-react';
import { Modal } from './Modal';

interface ConfirmDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: 'primary' | 'terracotta' | 'danger';
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  open,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  tone = 'primary',
}) => {
  const btnTone =
    tone === 'danger'
      ? 'bg-[#94423A] text-[#FCFBF8] hover:bg-[#7D362F]'
      : tone === 'terracotta'
        ? 'bg-[#B77D69] text-[#FCFBF8] hover:bg-[#A06A57]'
        : 'bg-[#3E515B] text-[#FCFBF8] hover:bg-[#2F3F47]';

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      size="sm"
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md border border-[#E4E2DC] bg-[#FCFBF8] px-4 py-2 text-[13px] font-medium text-[#3E515B] transition-colors hover:bg-[#EFECE6]"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={() => {
              onConfirm();
              onClose();
            }}
            className={`rounded-md px-4 py-2 text-[13px] font-medium transition-colors ${btnTone}`}
          >
            {confirmLabel}
          </button>
        </>
      }
    >
      <div className="flex items-start gap-3.5">
        <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-[#DFC4BA] bg-[#F4EAE6] text-[#B77D69]">
          <AlertTriangle className="h-4 w-4" />
        </div>
        <p className="text-[14px] leading-relaxed text-[#3E515B]">{description}</p>
      </div>
    </Modal>
  );
};
