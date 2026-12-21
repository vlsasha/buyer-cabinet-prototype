import type { BadgeStyle } from '../domain/statusModel';

interface StatusBadgeProps {
  badge: BadgeStyle;
  prefix?: string;
  size?: 'sm' | 'md';
}

const TONE_CLASSES: Record<BadgeStyle['tone'], { wrap: string; dot: string }> = {
  blue: {
    wrap: 'bg-blue-50 text-blue-800 border-blue-200/80',
    dot: 'bg-blue-600',
  },
  amber: {
    wrap: 'bg-amber-50 text-amber-900 border-amber-200/90',
    dot: 'bg-amber-500',
  },
  emerald: {
    wrap: 'bg-emerald-50 text-emerald-800 border-emerald-200/80',
    dot: 'bg-emerald-600',
  },
  slate: {
    wrap: 'bg-slate-100 text-slate-700 border-slate-200/90',
    dot: 'bg-slate-400',
  },
};

export function StatusBadge({ badge, prefix, size = 'md' }: StatusBadgeProps) {
  const palette = TONE_CLASSES[badge.tone];
  const sizeClass =
    size === 'sm' ? 'px-2.5 py-0.5 text-xs gap-1.5' : 'px-3 py-1 text-[13px] gap-2';

  return (
    <span
      className={`inline-flex items-center rounded-full border font-medium leading-snug ${palette.wrap} ${sizeClass}`}
    >
      <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${palette.dot}`} aria-hidden="true" />
      {prefix ? <span className="font-normal opacity-75">{prefix}:</span> : null}
      <span>{badge.label}</span>
    </span>
  );
}
