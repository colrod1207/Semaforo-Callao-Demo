interface Props {
  label: string;
  valorTexto: string;
  porcentaje: number;
  color?: string;
}

export function ProgressBar({ label, valorTexto, porcentaje, color = 'var(--series-1)' }: Props) {
  const pct = Math.max(0, Math.min(100, porcentaje));
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between text-sm">
        <span style={{ color: 'var(--ink-primary)' }}>{label}</span>
        <span style={{ color: 'var(--ink-muted)' }}>{valorTexto}</span>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full" style={{ backgroundColor: 'var(--gridline)' }}>
        <div className="h-full rounded-full" style={{ width: `${pct}%`, backgroundColor: color }} />
      </div>
    </div>
  );
}
