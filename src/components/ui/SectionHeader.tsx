import type { ReactNode } from 'react';

interface Props {
  icon: ReactNode;
  title: string;
  subtitle: string;
}

export function SectionHeader({ icon, title, subtitle }: Props) {
  return (
    <div className="mb-4 flex items-center gap-3">
      <span
        className="flex h-9 w-9 items-center justify-center rounded-lg"
        style={{ backgroundColor: 'var(--surface-1)', color: 'var(--ink-secondary)', border: '1px solid var(--border-hairline)' }}
      >
        {icon}
      </span>
      <div>
        <h2 className="text-lg font-bold" style={{ color: 'var(--ink-primary)' }}>
          {title}
        </h2>
        <p className="text-sm" style={{ color: 'var(--ink-muted)' }}>
          {subtitle}
        </p>
      </div>
    </div>
  );
}
