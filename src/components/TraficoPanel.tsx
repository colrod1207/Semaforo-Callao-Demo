import { Car } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend, CartesianGrid, ResponsiveContainer } from 'recharts';
import { api } from '../services/api';
import { usePolling } from '../hooks/usePolling';
import { Card } from './ui/Card';
import { Badge } from './ui/Badge';

const TONO_CONGESTION = {
  BAJO: 'good',
  MEDIO: 'warning',
  ALTO: 'critical'
} as const;

export function TraficoPanel() {
  const { data, error, loading } = usePolling(() => api.trafico.getFlujo(), 5000);

  if (loading) return <Card title="Tráfico">Cargando…</Card>;
  if (error || !data) return <Card title="Tráfico">Error: {error}</Card>;

  const flujo = data.flujo;
  const chartData = flujo.detalle_por_punto.map((p) => ({
    punto: p.punto,
    Motos: p.motos,
    Autos: p.autos,
    Camiones: p.camiones
  }));

  return (
    <Card title="Tráfico" subtitle="Flujo vehicular en tiempo real" icon={<Car size={16} />}>
      <div className="mb-4 flex items-center gap-4 text-sm">
        <span style={{ color: 'var(--ink-secondary)' }}>
          Congestión: <Badge tono={TONO_CONGESTION[flujo.nivel_congestion]}>{flujo.nivel_congestion}</Badge>
        </span>
        <span style={{ color: 'var(--ink-secondary)' }}>
          Vel. prom:{' '}
          <strong style={{ color: 'var(--ink-primary)' }}>{flujo.velocidad_promedio_kmh} km/h</strong>
        </span>
      </div>
      <div className="h-60">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} barCategoryGap="24%">
            <CartesianGrid stroke="var(--gridline)" vertical={false} />
            <XAxis
              dataKey="punto"
              tick={{ fontSize: 12, fill: 'var(--ink-muted)' }}
              axisLine={{ stroke: 'var(--baseline)' }}
              tickLine={false}
            />
            <YAxis
              tick={{ fontSize: 12, fill: 'var(--ink-muted)' }}
              axisLine={false}
              tickLine={false}
              width={28}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: 'var(--surface-1)',
                border: '1px solid var(--gridline)',
                borderRadius: 8,
                fontSize: 12
              }}
            />
            <Legend wrapperStyle={{ fontSize: 12, color: 'var(--ink-secondary)' }} />
            <Bar dataKey="Motos" stackId="v" fill="var(--series-1)" radius={[0, 0, 0, 0]} />
            <Bar dataKey="Autos" stackId="v" fill="var(--series-2)" />
            <Bar dataKey="Camiones" stackId="v" fill="var(--series-3)" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}
