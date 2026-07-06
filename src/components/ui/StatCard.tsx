import type { ReactNode } from 'react';
import { ArrowUpRight, ArrowDownRight } from 'lucide-react';

interface Props {
  icon: ReactNode;
  label: string;
  value: string;
  tendencia?: { texto: string; positiva: boolean };
}

export function StatCard({ icon, label, value, tendencia }: Props) {
  return (
    <div
      className="rounded-2xl p-5"
      style={{ backgroundColor: 'var(--surface-1)', boxShadow: 'var(--card-shadow)', border: '1px solid var(--border-hairline)' }}
    >
      <div className="mb-6 flex items-center justify-between">
        <span
          className="flex h-9 w-9 items-center justify-center rounded-lg"
          style={{ backgroundColor: 'var(--surface-page)', color: 'var(--ink-secondary)' }}
        >
          {icon}
        </span>
        {tendencia && (
          <span
            className="flex items-center gap-0.5 text-xs font-semibold"
            style={{ color: tendencia.positiva ? 'var(--status-good)' : 'var(--status-critical)' }}
          >
            {tendencia.positiva ? <ArrowUpRight size={13} /> : <ArrowDownRight size={13} />}
            {tendencia.texto}
          </span>
        )}
      </div>
      <p className="text-sm" style={{ color: 'var(--ink-muted)' }}>
        {label}
      </p>
      <p className="mt-1 text-2xl font-bold" style={{ color: 'var(--ink-primary)' }}>
        {value}
      </p>
    </div>
  );
}
