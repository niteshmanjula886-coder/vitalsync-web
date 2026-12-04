import React from 'react';
import { X } from 'lucide-react';

export function SurfaceCard({
  children,
  className = '',
  onClick,
}: {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
}) {
  return (
    <div
      onClick={onClick}
      className={`rounded-2xl border border-[var(--vs-border)] bg-[var(--vs-surface)] p-5 shadow-xs transition-all ${
        onClick ? 'cursor-pointer hover:border-[var(--vs-primary)]/50 hover:shadow-md' : ''
      } ${className}`}
    >
      {children}
    </div>
  );
}

export function StatusPill({
  label,
  tone = 'neutral',
}: {
  label: string;
  tone?: 'optimal' | 'warning' | 'critical' | 'purple' | 'ifct' | 'usda' | 'neutral';
}) {
  const styles: Record<string, string> = {
    optimal: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/25',
    warning: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/25',
    critical: 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/25',
    purple: 'bg-purple-500/15 text-purple-700 dark:text-purple-300 border-purple-500/25',
    ifct: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30',
    usda: 'bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-500/30',
    neutral: 'bg-[var(--vs-surface-alt)] text-[var(--vs-text-muted)] border-[var(--vs-border)]',
  };
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
        styles[tone] || styles.neutral
      }`}
    >
      {label}
    </span>
  );
}

export function Modal({
  open,
  title,
  onClose,
  children,
  maxWidth = 'max-w-lg',
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  children: React.ReactNode;
  maxWidth?: string;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
      <div
        className={`w-full ${maxWidth} rounded-2xl border border-[var(--vs-border)] bg-[var(--vs-surface)] shadow-2xl overflow-hidden`}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--vs-border)]">
          <h3 className="text-base font-bold text-[var(--vs-text)]">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[var(--vs-text-muted)] hover:bg-[var(--vs-surface-alt)]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-5 max-h-[80vh] overflow-y-auto">{children}</div>
      </div>
    </div>
  );
}

export function PageHeader({
  title,
  subtitle,
  action,
  backTo,
}: {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  backTo?: () => void;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
      <div className="flex items-center gap-3">
        {backTo && (
          <button
            type="button"
            onClick={backTo}
            className="px-3 py-1.5 rounded-xl border border-[var(--vs-border)] bg-[var(--vs-surface)] text-sm font-medium hover:bg-[var(--vs-surface-alt)]"
          >
            Back
          </button>
        )}
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--vs-text)]">{title}</h1>
          {subtitle && <p className="text-sm text-[var(--vs-text-muted)] mt-0.5">{subtitle}</p>}
        </div>
      </div>
      {action && <div className="flex items-center gap-2">{action}</div>}
    </div>
  );
}
