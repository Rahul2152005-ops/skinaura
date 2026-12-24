import React from 'react';

type BadgeVariant = 'purple' | 'cyan' | 'green' | 'amber' | 'red' | 'gray' | 'teal';

const badgeStyles: Record<BadgeVariant, string> = {
  purple: 'bg-[#F3E5F5] text-[#6200EA]',
  cyan: 'bg-cyan-50 text-cyan-700',
  green: 'bg-[#E8F5E9] text-[#2E7D32]',
  amber: 'bg-amber-50 text-amber-800',
  red: 'bg-red-50 text-red-700',
  gray: 'bg-slate-100 text-slate-700',
  teal: 'bg-[#E0F2F1] text-[#00796B]',
};

export function Badge({
  variant = 'gray',
  children,
  className = '',
}: {
  variant?: BadgeVariant;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${badgeStyles[variant]} ${className}`}
    >
      {children}
    </span>
  );
}

export function SeverityBadge({ severity }: { severity?: string | null }) {
  const s = (severity || '').toLowerCase();
  if (s === 'severe') return <Badge variant="red">Severe</Badge>;
  if (s === 'moderate') return <Badge variant="amber">Moderate</Badge>;
  if (s === 'mild') return <Badge variant="green">Mild</Badge>;
  return <Badge variant="gray">{severity || 'Pending'}</Badge>;
}
