import { Siren } from 'lucide-react';
import { api } from '../services/api';
import { usePolling } from '../hooks/usePolling';
import { Card } from './ui/Card';
import { Badge } from './ui/Badge';
import type { Emergencia } from '../types/api';

interface Props {
  activa: Emergencia | null;
  modoEmergencia: boolean;
  error?: string | null;
}

function formatoHora(iso: string) {
  return new Date(iso).toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' });
}

export function EmergenciasPanel({ activa, modoEmergencia, error }: Props) {
  const historial = usePolling(() => api.emergencias.getHistorial(), 15000);
  const registros = (historial.data?.historial ?? []).slice(0, 6);

  return (
    <Card title="Emergencias" subtitle="Detección acústica de sirenas" icon={<Siren size={16} />}>
      <div className="mb-5">
        {error ? (
          <Badge tono="warning">{`Sin datos en vivo — ${error}`}</Badge>
        ) : modoEmergencia && activa ? (
          <div className="rounded-xl p-3.5" style={{ backgroundColor: 'rgba(208,59,59,0.1)' }}>
            <Badge tono="critical">EMERGENCIA ACTIVA</Badge>
            <p className="mt-2 text-sm" style={{ color: 'var(--ink-primary)' }}>
              Unidad: <strong>{activa.unidad}</strong>
            </p>
            <p className="text-sm" style={{ color: 'var(--ink-secondary)' }}>
              Destino: {activa.hospital_destino ?? '—'}
            </p>
          </div>
        ) : (
          <Badge tono="good">Sin emergencias activas</Badge>
        )}
      </div>

      {historial.loading ? (
        <p className="text-sm" style={{ color: 'var(--ink-muted)' }}>
          Cargando historial…
        </p>
      ) : historial.error ? (
        <p className="text-sm" style={{ color: 'var(--status-critical)' }}>
          Error al cargar historial: {historial.error}
        </p>
      ) : registros.length === 0 ? (
        <p className="text-sm" style={{ color: 'var(--ink-muted)' }}>
          Sin historial todavía.
        </p>
      ) : (
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-[11px] uppercase tracking-wide" style={{ color: 'var(--ink-muted)' }}>
              <th className="pb-2 font-semibold">Unidad</th>
              <th className="pb-2 font-semibold">Detectado</th>
              <th className="pb-2 text-right font-semibold">Duración</th>
            </tr>
          </thead>
          <tbody>
            {registros.map((e) => (
              <tr key={e.id_emergencia} className="border-t" style={{ borderColor: 'var(--gridline)' }}>
                <td className="py-2.5">
                  <p className="font-semibold" style={{ color: 'var(--ink-primary)' }}>
                    {e.unidad}
                  </p>
                  <p className="text-xs" style={{ color: 'var(--ink-muted)' }}>
                    {e.tipo.replace(/_/g, ' ')}
                  </p>
                </td>
                <td className="py-2.5" style={{ color: 'var(--ink-secondary)' }}>
                  {formatoHora(e.detectado_en)}
                </td>
                <td className="py-2.5 text-right font-mono font-semibold" style={{ color: 'var(--ink-primary)' }}>
                  {e.duracion_segundos ?? '—'}s
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </Card>
  );
}
