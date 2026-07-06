import { TrafficCone } from 'lucide-react';
import { Card } from './ui/Card';
import { Badge } from './ui/Badge';
import type { CodigoFase, EstadoSemaforo } from '../types/api';

const COLOR_FASE: Record<CodigoFase, string> = {
  VERDE_FAUCETT: 'var(--status-good)',
  AMBAR_FAUCETT: 'var(--status-warning)',
  VERDE_ARGENTINA: 'var(--status-good)',
  AMBAR_ARGENTINA: 'var(--status-warning)',
  ROJO_TOTAL: 'var(--status-critical)'
};

const ETIQUETA_FASE: Record<CodigoFase, string> = {
  VERDE_FAUCETT: 'Verde — Eje Faucett',
  AMBAR_FAUCETT: 'Ámbar — Eje Faucett',
  VERDE_ARGENTINA: 'Verde — Eje Argentina',
  AMBAR_ARGENTINA: 'Ámbar — Eje Argentina',
  ROJO_TOTAL: 'Rojo total — Emergencia'
};

interface Props {
  estado: EstadoSemaforo | null;
  error?: string | null;
  onReintentar?: () => void;
}

export function SemaforoPanel({ estado, error, onReintentar }: Props) {
  if (!estado && error) {
    return (
      <Card title="Semáforo" icon={<TrafficCone size={16} />}>
        <p className="mb-3 text-sm" style={{ color: 'var(--status-critical)' }}>
          {error}
        </p>
        {onReintentar && (
          <button
            onClick={onReintentar}
            className="rounded-lg px-3 py-1.5 text-xs font-semibold text-white"
            style={{ backgroundColor: 'var(--series-1)' }}
          >
            Reintentar
          </button>
        )}
      </Card>
    );
  }

  if (!estado) return <Card title="Semáforo">Cargando…</Card>;

  return (
    <Card title="Semáforo" subtitle="Faucett × Argentina" icon={<TrafficCone size={16} />}>
      <div className="flex items-center gap-5">
        <span
          className="h-16 w-16 shrink-0 rounded-full"
          style={{ backgroundColor: COLOR_FASE[estado.fase_actual], boxShadow: `0 0 0 6px ${COLOR_FASE[estado.fase_actual]}1a` }}
        />
        <div className="min-w-0">
          <p className="truncate text-xl font-bold" style={{ color: 'var(--ink-primary)' }}>
            {ETIQUETA_FASE[estado.fase_actual]}
          </p>
          <p className="text-sm" style={{ color: 'var(--ink-secondary)' }}>
            {estado.tiempo_restante_fase}s restantes · ciclo {estado.ciclo_activo ? 'activo' : 'detenido'}
          </p>
          {estado.modo_emergencia && (
            <div className="mt-2">
              <Badge tono="critical">MODO EMERGENCIA</Badge>
            </div>
          )}
        </div>
      </div>
      {error && (
        <p className="mt-3 text-xs" style={{ color: 'var(--status-warning)' }}>
          Última actualización falló: {error}
        </p>
      )}
    </Card>
  );
}
