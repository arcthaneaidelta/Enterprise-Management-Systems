import React from 'react';

interface FieldWrapperProps {
  label: string;
  required?: boolean;
  error?: string;
  hint?: string;
  children: React.ReactNode;
}

export const FieldWrapper: React.FC<FieldWrapperProps> = ({
  label,
  required,
  error,
  hint,
  children,
}) => (
  <div className="flex flex-col gap-1.5">
    <label className="font-ui text-[12px] font-medium text-[#3E515B]">
      {label}
      {required && <span className="ml-0.5 text-[#B77D69]">*</span>}
    </label>
    {children}
    {error ? (
      <span className="text-[11px] font-medium text-[#9A433A]">{error}</span>
    ) : hint ? (
      <span className="text-[11px] text-[#929995]">{hint}</span>
    ) : null}
  </div>
);

const BASE_INPUT =
  'w-full rounded-md border border-[#E4E2DC] bg-[#FCFBF8] px-3 py-2 text-[13px] text-[#29343A] placeholder:text-[#929995] transition-colors focus:border-[#667F8A] focus:outline-none focus:ring-2 focus:ring-[#667F8A]/15 disabled:bg-[#EFECE6] disabled:text-[#929995]';

export const TextInput: React.FC<
  React.InputHTMLAttributes<HTMLInputElement> & { hasError?: boolean }
> = ({ hasError, className = '', ...props }) => (
  <input
    {...props}
    className={`${BASE_INPUT} ${
      hasError ? 'border-[#A64B42] focus:border-[#A64B42]' : ''
    } ${className}`}
  />
);

export const SelectInput: React.FC<
  React.SelectHTMLAttributes<HTMLSelectElement> & { hasError?: boolean }
> = ({ hasError, className = '', children, ...props }) => (
  <select
    {...props}
    className={`${BASE_INPUT} ${
      hasError ? 'border-[#A64B42] focus:border-[#A64B42]' : ''
    } ${className}`}
  >
    {children}
  </select>
);

export const TextAreaInput: React.FC<
  React.TextareaHTMLAttributes<HTMLTextAreaElement> & { hasError?: boolean }
> = ({ hasError, className = '', ...props }) => (
  <textarea
    {...props}
    className={`${BASE_INPUT} min-h-[84px] resize-y ${
      hasError ? 'border-[#A64B42] focus:border-[#A64B42]' : ''
    } ${className}`}
  />
);

export const PrimaryButton: React.FC<
  React.ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: 'primary' | 'secondary' | 'terracotta' | 'ghost' | 'danger';
    size?: 'sm' | 'md';
  }
> = ({ variant = 'primary', size = 'md', className = '', ...props }) => {
  const styles = {
    primary:
      'bg-[#3E515B] text-[#FCFBF8] border border-[#3E515B] hover:bg-[#2F3F47] active:translate-y-[0.5px]',
    secondary:
      'bg-[#FCFBF8] text-[#29343A] border border-[#E4E2DC] hover:bg-[#EFECE6] hover:border-[#D4D1C8] active:translate-y-[0.5px]',
    terracotta:
      'bg-[#B77D69] text-[#FCFBF8] border border-[#B77D69] hover:bg-[#9F6A57] active:translate-y-[0.5px]',
    ghost:
      'bg-transparent text-[#3E515B] border border-transparent hover:bg-[#E7ECEB]/70',
    danger:
      'bg-[#94423A] text-[#FCFBF8] border border-[#94423A] hover:bg-[#7D362F]',
  };
  const sizing =
    size === 'sm' ? 'px-3 py-1.5 text-[12px]' : 'px-4 py-2 text-[13px]';

  return (
    <button
      {...props}
      className={`inline-flex items-center justify-center gap-2 rounded-md font-medium transition-all disabled:cursor-not-allowed disabled:opacity-50 ${styles[variant]} ${sizing} ${className}`}
    />
  );
};
