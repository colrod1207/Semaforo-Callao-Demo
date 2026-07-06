import { Wind } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, Tooltip, Legend, CartesianGrid, ResponsiveContainer } from 'recharts';
import { api } from '../services/api';
import { usePolling } from '../hooks/usePolling';
import { Card } from './ui/Card';
import { Badge } from './ui/Badge';

const TONO_AQI = {
  BUENO: 'good',
  MODERADO: 'warning',
  MALO: 'critical'
} as const;

export function CalidadAirePanel() {
  const { data, error, loading } = usePolling(() => api.calidadAire.getLecturas(), 10000);

  if (loading) return <Card title="Calidad de Aire">Cargando…</Card>;
  if (error || !data) return <Card title="Calidad de Aire">Error: {error}</Card>;

  const chartData = data.lecturas.map((l) => ({
    punto: l.ubicacion,
    CO2: l.co2_ppm,
    'PM2.5': l.pm25_ugm3,
    NO2: l.no2_ugm3
  }));

  return (
    <Card title="Calidad de Aire" subtitle="4 puntos cardinales" icon={<Wind size={16} />}>
      <div className="mb-4 grid grid-cols-3 gap-2 text-sm">
        <div>
          <dt style={{ color: 'var(--ink-muted)' }}>CO2 prom.</dt>
          <dd className="font-semibold" style={{ color: 'var(--ink-primary)' }}>
            {data.promedio_global.co2_ppm_promedio} ppm
          </dd>
        </div>
        <div>
          <dt style={{ color: 'var(--ink-muted)' }}>PM2.5 prom.</dt>
          <dd className="font-semibold" style={{ color: 'var(--ink-primary)' }}>
            {data.promedio_global.pm25_ugm3_promedio} µg/m³
          </dd>
        </div>
        <div>
          <dt style={{ color: 'var(--ink-muted)' }}>NO2 prom.</dt>
          <dd className="font-semibold" style={{ color: 'var(--ink-primary)' }}>
            {data.promedio_global.no2_ugm3_promedio} µg/m³
          </dd>
        </div>
      </div>
      <div className="h-60">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData}>
            <CartesianGrid stroke="var(--gridline)" vertical={false} />
            <XAxis
              dataKey="punto"
              tick={{ fontSize: 12, fill: 'var(--ink-muted)' }}
              axisLine={{ stroke: 'var(--baseline)' }}
              tickLine={false}
            />
            <YAxis tick={{ fontSize: 12, fill: 'var(--ink-muted)' }} axisLine={false} tickLine={false} width={32} />
            <Tooltip
              contentStyle={{
                backgroundColor: 'var(--surface-1)',
                border: '1px solid var(--gridline)',
                borderRadius: 8,
                fontSize: 12
              }}
            />
            <Legend wrapperStyle={{ fontSize: 12, color: 'var(--ink-secondary)' }} />
            <Line type="monotone" dataKey="CO2" stroke="var(--series-1)" strokeWidth={2} dot={{ r: 4 }} />
            <Line type="monotone" dataKey="PM2.5" stroke="var(--series-2)" strokeWidth={2} dot={{ r: 4 }} />
            <Line type="monotone" dataKey="NO2" stroke="var(--series-3)" strokeWidth={2} dot={{ r: 4 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>
      <ul className="mt-3 flex flex-wrap gap-2">
        {data.lecturas.map((l) => (
          <li key={l.ubicacion} className="flex items-center gap-1 text-xs" style={{ color: 'var(--ink-muted)' }}>
            {l.ubicacion}: <Badge tono={TONO_AQI[l.indice_aqi]}>{l.indice_aqi}</Badge>
          </li>
        ))}
      </ul>
    </Card>
  );
}
