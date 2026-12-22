import React from 'react';

interface PageHeaderProps {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: React.ReactNode;
  meta?: React.ReactNode;
}

export const PageHeader: React.FC<PageHeaderProps> = ({
  eyebrow,
  title,
  description,
  actions,
  meta,
}) => {
  return (
    <div className="mb-6 border-b border-[#E4E2DC] pb-5">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0">
          {eyebrow && (
            <div className="mb-1.5 flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-[#B77D69]" />
              <span className="font-ui text-[11px] font-semibold uppercase tracking-[0.16em] text-[#667F8A]">
                {eyebrow}
              </span>
            </div>
          )}
          <h1 className="text-[26px] font-semibold tracking-[-0.02em] text-[#29343A] sm:text-[28px]">
            {title}
          </h1>
          {description && (
            <p className="mt-1 max-w-2xl text-[14px] leading-relaxed text-[#667F8A]">
              {description}
            </p>
          )}
        </div>
        {actions && (
          <div className="flex flex-wrap items-center gap-2.5">{actions}</div>
        )}
      </div>
      {meta && <div className="mt-4">{meta}</div>}
    </div>
  );
};
