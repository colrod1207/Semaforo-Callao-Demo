import { Activity } from 'lucide-react';
import { api } from '../services/api';
import { usePolling } from '../hooks/usePolling';
import { Card } from './ui/Card';
import { Badge } from './ui/Badge';
import { ProgressBar } from './ui/ProgressBar';

export function SistemaPanel() {
  const salud = usePolling(() => api.sistema.getSalud(), 6000);
  const metricas = usePolling(() => api.sistema.getMetricas(), 6000);

  if (salud.loading || metricas.loading) return <Card title="Sistema">Cargando…</Card>;
  if (salud.error || !salud.data || metricas.error || !metricas.data) {
    return <Card title="Sistema">Error: {salud.error ?? metricas.error}</Card>;
  }

  const { estado_general, sensores_iot } = salud.data.salud;
  const m = metricas.data.metricas;
  const pctLatencia = (m.latencia_emergencia_ms / m.umbral_latencia_ms) * 100;

  return (
    <Card title="Sistema" subtitle="Servidor APP 192.168.100.50" icon={<Activity size={16} />}>
      <div className="mb-5">
        <Badge tono={estado_general === 'SALUDABLE' ? 'good' : 'warning'}>{estado_general}</Badge>
      </div>

      <div className="space-y-4">
        <ProgressBar
          label="Cobertura de sensores IoT"
          valorTexto={`${sensores_iot.activos}/${sensores_iot.total}`}
          porcentaje={sensores_iot.cobertura_pct}
          color="var(--status-good)"
        />
        <ProgressBar
          label="Latencia de emergencia"
          valorTexto={`${m.latencia_emergencia_ms}/${m.umbral_latencia_ms} ms`}
          porcentaje={pctLatencia}
          color={pctLatencia > 80 ? 'var(--status-warning)' : 'var(--series-1)'}
        />
      </div>

      <dl className="mt-5 grid grid-cols-2 gap-3 border-t pt-4 text-sm" style={{ borderColor: 'var(--gridline)' }}>
        <div>
          <dt style={{ color: 'var(--ink-muted)' }}>Uptime</dt>
          <dd className="font-semibold" style={{ color: 'var(--ink-primary)' }}>
            {m.uptime_formateado}
          </dd>
        </div>
        <div>
          <dt style={{ color: 'var(--ink-muted)' }}>MQTT hoy</dt>
          <dd className="font-semibold" style={{ color: 'var(--ink-primary)' }}>
            {m.mensajes_mqtt_hoy.toLocaleString('es-PE')}
          </dd>
        </div>
      </dl>
    </Card>
  );
}
