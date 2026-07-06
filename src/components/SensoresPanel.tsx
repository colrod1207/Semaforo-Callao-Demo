import { Radio } from 'lucide-react';
import { api } from '../services/api';
import { usePolling } from '../hooks/usePolling';
import { Card } from './ui/Card';
import { StatusDot } from './ui/StatusDot';

export function SensoresPanel() {
  const { data, error, loading } = usePolling(() => api.sensores.getTipos(), 8000);

  if (loading) return <Card title="Sensores IoT">Cargando…</Card>;
  if (error || !data) return <Card title="Sensores IoT">Error: {error}</Card>;

  return (
    <Card
      title="Sensores IoT"
      subtitle={`${data.total_dispositivos} dispositivos — subred 192.168.10.0/24`}
      icon={<Radio size={16} />}
    >
      <ul className="space-y-2.5">
        {data.tipos.map((t) => (
          <li key={t.tipo} className="flex items-center justify-between text-sm">
            <span className="flex items-center gap-2" style={{ color: 'var(--ink-primary)' }}>
              <StatusDot activo={t.activos === t.cantidad} />
              {t.tipo.replace(/_/g, ' ')}
            </span>
            <span className="font-mono text-xs" style={{ color: 'var(--ink-muted)' }}>
              {t.activos}/{t.cantidad}
            </span>
          </li>
        ))}
      </ul>
    </Card>
  );
}
