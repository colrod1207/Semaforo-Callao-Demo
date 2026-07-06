import { ScrollText } from 'lucide-react';
import { api } from '../services/api';
import { usePolling } from '../hooks/usePolling';
import { Card } from './ui/Card';

const ETIQUETA_ACCION: Record<string, string> = {
  ALERTA_EMERGENCIA: 'Alerta de emergencia',
  RESTABLECER: 'Restablecimiento',
  OVERRIDE_FASE: 'Override de fase',
  AJUSTAR_CICLO: 'Ajuste de ciclo',
  CANCELAR_EMERGENCIA: 'Cancelación de emergencia',
  MENSAJE_VMS: 'Mensaje VMS',
  MENSAJE_VMS_GLOBAL: 'Mensaje VMS (difusión)'
};

function formatoHora(iso: string) {
  return new Date(iso).toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

export function AuditoriaPanel() {
  const { data, error, loading } = usePolling(() => api.sistema.getAuditoria(), 8000);

  if (loading) return <Card title="Auditoría">Cargando…</Card>;
  if (error || !data) return <Card title="Auditoría">Error: {error}</Card>;

  return (
    <Card title="Auditoría" subtitle="Últimas acciones de operador" icon={<ScrollText size={16} />}>
      {data.registros.length === 0 ? (
        <p className="text-sm" style={{ color: 'var(--ink-muted)' }}>
          Sin eventos registrados todavía.
        </p>
      ) : (
        <div className="max-h-80 overflow-y-auto">
          <table className="w-full text-sm">
            <thead>
              <tr
                className="sticky top-0 text-left text-[11px] uppercase tracking-wide"
                style={{ color: 'var(--ink-muted)', backgroundColor: 'var(--surface-1)' }}
              >
                <th className="pb-2 font-semibold">Acción</th>
                <th className="pb-2 font-semibold">Usuario</th>
                <th className="pb-2 font-semibold">Detalle</th>
                <th className="pb-2 text-right font-semibold">Hora</th>
              </tr>
            </thead>
            <tbody>
              {data.registros.map((r, i) => (
                <tr key={i} className="border-t align-top" style={{ borderColor: 'var(--gridline)' }}>
                  <td className="py-2.5 pr-3 font-semibold" style={{ color: 'var(--ink-primary)' }}>
                    {ETIQUETA_ACCION[r.accion] ?? r.accion}
                  </td>
                  <td className="py-2.5 pr-3" style={{ color: 'var(--ink-secondary)' }}>
                    {r.usuario}
                  </td>
                  <td className="max-w-[220px] truncate py-2.5 pr-3 font-mono text-xs" style={{ color: 'var(--ink-muted)' }}>
                    {JSON.stringify(r.detalle)}
                  </td>
                  <td className="py-2.5 text-right font-mono text-xs" style={{ color: 'var(--ink-muted)' }}>
                    {formatoHora(r.timestamp)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}
