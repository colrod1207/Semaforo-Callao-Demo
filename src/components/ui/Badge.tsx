import { CheckCircle2, AlertTriangle, XCircle, Circle, type LucideIcon } from 'lucide-react';

type Tono = 'good' | 'warning' | 'critical' | 'gris';

const ESTILO: Record<Tono, { color: string; bg: string; Icon: LucideIcon }> = {
  good: { color: 'var(--status-good)', bg: 'rgba(12,163,12,0.12)', Icon: CheckCircle2 },
  warning: { color: 'var(--status-warning)', bg: 'rgba(250,178,25,0.16)', Icon: AlertTriangle },
  critical: { color: 'var(--status-critical)', bg: 'rgba(208,59,59,0.14)', Icon: XCircle },
  gris: { color: 'var(--ink-muted)', bg: 'rgba(137,135,129,0.14)', Icon: Circle }
};

export function Badge({ tono, children }: { tono: Tono; children: string }) {
  const { color, bg, Icon } = ESTILO[tono];
  return (
    <span
      className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold"
      style={{ color, backgroundColor: bg }}
    >
      <Icon size={13} />
      {children}
    </span>
  );
}
