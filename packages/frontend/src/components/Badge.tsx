import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import type { PropertyStatus, DealStatus } from '../types';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info' | 'purple';
  className?: string;
}

export function Badge({ children, variant = 'default', className }: BadgeProps) {
  return (
    <span
      className={twMerge(
        clsx(
          'inline-flex items-center px-2.5 py-1 rounded-md text-xs font-semibold',
          {
            'bg-stone-100 text-stone-700': variant === 'default',
            'bg-emerald-100 text-emerald-700': variant === 'success',
            'bg-amber-100 text-amber-700': variant === 'warning',
            'bg-red-100 text-red-700': variant === 'danger',
            'bg-blue-100 text-blue-700': variant === 'info',
            'bg-purple-100 text-purple-700': variant === 'purple',
          },
          className
        )
      )}
    >
      {children}
    </span>
  );
}

export function PropertyStatusBadge({ status }: { status: PropertyStatus }) {
  const config: Record<PropertyStatus, { label: string; variant: BadgeProps['variant'] }> = {
    AVAILABLE: { label: '空室', variant: 'success' },
    RESERVED: { label: '予約中', variant: 'warning' },
    OCCUPIED: { label: '入居中', variant: 'info' },
  };

  const { label, variant } = config[status];
  return <Badge variant={variant}>{label}</Badge>;
}

export function DealStatusBadge({ status }: { status: DealStatus }) {
  const config: Record<DealStatus, { label: string; variant: BadgeProps['variant'] }> = {
    INQUIRY: { label: '問い合わせ', variant: 'default' },
    VIEWING: { label: '内見予定', variant: 'info' },
    VIEWED: { label: '内見済み', variant: 'info' },
    APPLICATION: { label: '申込', variant: 'warning' },
    SCREENING: { label: '審査中', variant: 'purple' },
    APPROVED: { label: '審査通過', variant: 'success' },
    CONTRACT: { label: '契約完了', variant: 'success' },
    CANCELED: { label: 'キャンセル', variant: 'danger' },
  };

  const { label, variant } = config[status];
  return <Badge variant={variant}>{label}</Badge>;
}
