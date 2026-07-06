import { Siren } from 'lucide-react';
import type { Emergencia } from '../types/api';

export function EmergenciaOverlay({ emergencia }: { emergencia: Emergencia | null }) {
  if (!emergencia) return null;

  return (
    <div
      role="alert"
      className="fixed inset-x-0 top-0 z-50 flex items-center gap-4 px-6 py-4 shadow-lg animar-pulso"
      style={{ backgroundColor: 'var(--status-critical)', color: '#ffffff' }}
    >
      <Siren size={28} className="shrink-0" />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-bold uppercase tracking-wide">Emergencia activa — Rojo total</p>
        <p className="truncate text-sm opacity-90">
          Unidad <strong>{emergencia.unidad}</strong>
          {emergencia.hospital_destino ? ` → ${emergencia.hospital_destino}` : ''} · detectada por{' '}
          {emergencia.sensor_detector}
        </p>
      </div>
      <a
        href="#control"
        className="shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap"
        style={{ backgroundColor: 'rgba(255,255,255,0.18)' }}
      >
        Ir a control de emergencia
      </a>
    </div>
  );
}
