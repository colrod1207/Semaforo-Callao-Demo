import { MonitorSpeaker } from 'lucide-react';
import { api } from '../services/api';
import { usePolling } from '../hooks/usePolling';
import { Card } from './ui/Card';

export function VmsPanel() {
  const { data, error, loading } = usePolling(() => api.vms.getEstado(), 8000);

  if (loading) return <Card title="Paneles VMS">Cargando…</Card>;
  if (error || !data) return <Card title="Paneles VMS">Error: {error}</Card>;

  return (
    <Card title="Paneles VMS" subtitle="Mensajería variable" icon={<MonitorSpeaker size={16} />}>
      <ul className="space-y-2.5">
        {data.paneles.map((p) => (
          <li key={p.id_sensor} className="rounded-lg border p-2.5" style={{ borderColor: 'var(--gridline)' }}>
            <p className="text-xs" style={{ color: 'var(--ink-muted)' }}>
              {p.ubicacion}
            </p>
            <p className="font-mono text-sm" style={{ color: 'var(--ink-primary)' }}>
              {p.mensaje_actual}
            </p>
          </li>
        ))}
      </ul>
    </Card>
  );
}
