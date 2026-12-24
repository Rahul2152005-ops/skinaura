import React from 'react';
import { AlertCircle } from 'lucide-react';
import { Button } from './Button';

export function Skeleton({ className = '' }: { className?: string }) {
  return <div className={`skeleton rounded-xl ${className}`} />;
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-12 px-4">
      <div className="w-14 h-14 rounded-2xl bg-[#F3E5F5] text-[#8C45FF] flex items-center justify-center mb-4">
        {icon}
      </div>
      <h3 className="text-base font-bold text-[#1A1A2E] mb-1.5">{title}</h3>
      <p className="text-sm text-[#757575] max-w-sm mb-5 leading-relaxed">{description}</p>
      {action}
    </div>
  );
}

export function ErrorBanner({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div className="rounded-2xl border border-red-200 bg-red-50 px-5 py-4 flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
      <div className="flex items-start gap-3">
        <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
        <p className="text-sm text-red-800 font-medium">{message}</p>
      </div>
      {onRetry && (
        <Button variant="outline" size="sm" onClick={onRetry} className="shrink-0">
          Retry
        </Button>
      )}
    </div>
  );
}

export function BrandLogo({
  accent = 'purple',
  compact = false,
}: {
  accent?: 'purple' | 'cyan';
  compact?: boolean;
}) {
  const bg =
    accent === 'cyan'
      ? 'bg-gradient-to-br from-[#06B6D4] to-[#0891b2]'
      : 'bg-gradient-to-br from-[#8C45FF] to-[#6200EA]';
  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <div
        className={`w-9 h-9 rounded-xl ${bg} flex items-center justify-center text-white font-extrabold text-sm shadow-sm`}
      >
        SA
      </div>
      {!compact && (
        <div className="leading-tight">
          <div className="text-lg font-extrabold tracking-tight text-[#1A1A2E]">
            skin<span className={accent === 'cyan' ? 'text-[#06B6D4]' : 'text-[#8C45FF]'}>Aura</span>
          </div>
        </div>
      )}
    </div>
  );
}
