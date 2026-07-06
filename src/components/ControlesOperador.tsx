import { useState } from 'react';
import { Lock, TrafficCone, Siren, MonitorSpeaker, CheckCircle2, AlertTriangle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { Card } from './ui/Card';
import { Badge } from './ui/Badge';
import { ConfirmModal } from './ui/ConfirmModal';
import type { CodigoFase, Emergencia } from '../types/api';

const OPCIONES_FASE: { valor: CodigoFase; etiqueta: string }[] = [
  { valor: 'VERDE_FAUCETT', etiqueta: 'Verde — Eje Faucett' },
  { valor: 'AMBAR_FAUCETT', etiqueta: 'Ámbar — Eje Faucett' },
  { valor: 'VERDE_ARGENTINA', etiqueta: 'Verde — Eje Argentina' },
  { valor: 'AMBAR_ARGENTINA', etiqueta: 'Ámbar — Eje Argentina' },
  { valor: 'ROJO_TOTAL', etiqueta: 'Rojo total' }
];

const COLOR_FASE: Record<CodigoFase, string> = {
  VERDE_FAUCETT: 'var(--status-good)',
  AMBAR_FAUCETT: 'var(--status-warning)',
  VERDE_ARGENTINA: 'var(--status-good)',
  AMBAR_ARGENTINA: 'var(--status-warning)',
  ROJO_TOTAL: 'var(--status-critical)'
};

const PRESETS_VMS = [
  { etiqueta: 'Vía congestionada', mensaje: 'VIA CONGESTIONADA - REDUZCA VELOCIDAD' },
  { etiqueta: 'Obras en la vía', mensaje: 'OBRAS EN LA VIA - PRECAUCION' },
  { etiqueta: 'Restablecer normal', mensaje: 'FLUJO NORMAL - VEL MAX 40 KM/H' }
];

type AccionPendiente =
  | { tipo: 'override'; fase: CodigoFase }
  | { tipo: 'emergencia'; unidad: string; hospital: string }
  | { tipo: 'cancelar' }
  | { tipo: 'vms'; mensaje: string };

interface Props {
  modoEmergencia: boolean;
  faseActual?: CodigoFase;
  emergenciaActiva?: Emergencia | null;
}

export function ControlesOperador({ modoEmergencia, faseActual, emergenciaActiva }: Props) {
  const { isAuthenticated } = useAuth();
  const [pendiente, setPendiente] = useState<AccionPendiente | null>(null);
  const [mensajeVms, setMensajeVms] = useState('');
  const [unidad, setUnidad] = useState('');
  const [hospital, setHospital] = useState('');
  const [resultado, setResultado] = useState<{ texto: string; tipo: 'exito' | 'error' } | null>(null);
  const [ejecutando, setEjecutando] = useState(false);

  async function ejecutar(accion: AccionPendiente) {
    if (ejecutando) return;
    setEjecutando(true);
    try {
      if (accion.tipo === 'override') await api.semaforos.overrideFase(accion.fase);
      if (accion.tipo === 'emergencia') await api.semaforos.alertaEmergencia(accion.unidad, 'AMBULANCIA', accion.hospital || undefined);
      if (accion.tipo === 'cancelar') await api.emergencias.cancelar();
      if (accion.tipo === 'vms') await api.vms.enviarMensajeGlobal(accion.mensaje);

      if (accion.tipo === 'emergencia') {
        setUnidad('');
        setHospital('');
      }
      if (accion.tipo === 'vms') setMensajeVms('');

      setResultado({ texto: 'Acción ejecutada correctamente.', tipo: 'exito' });
      setPendiente(null);
    } catch (err) {
      setResultado({ texto: err instanceof Error ? err.message : 'Error al ejecutar la acción.', tipo: 'error' });
      setPendiente(null);
    } finally {
      setEjecutando(false);
      setTimeout(() => setResultado(null), 4000);
    }
  }

  return (
    <div>
      {resultado && (
        <div
          role="status"
          className="mb-4 flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium"
          style={{
            backgroundColor: resultado.tipo === 'exito' ? 'rgba(12,163,12,0.12)' : 'rgba(208,59,59,0.12)',
            color: resultado.tipo === 'exito' ? 'var(--status-good)' : 'var(--status-critical)'
          }}
        >
          {resultado.tipo === 'exito' ? <CheckCircle2 size={16} /> : <AlertTriangle size={16} />}
          {resultado.texto}
        </div>
      )}

      <div className="relative">
        <div className={`grid grid-cols-1 gap-4 lg:grid-cols-2 ${!isAuthenticated ? 'pointer-events-none opacity-30' : ''}`}>
          <Card
            title="Fase del semáforo"
            subtitle="Override manual"
            icon={<TrafficCone size={16} />}
            accentColor="var(--series-1)"
          >
            <div className="grid grid-cols-2 gap-2">
              {OPCIONES_FASE.map((o) => {
                const esActual = faseActual === o.valor;
                const color = COLOR_FASE[o.valor];
                return (
                  <button
                    key={o.valor}
                    onClick={() => setPendiente({ tipo: 'override', fase: o.valor })}
                    className={`rounded-lg px-3 py-2 text-left text-xs font-semibold transition ${o.valor === 'ROJO_TOTAL' ? 'col-span-2' : ''}`}
                    style={
                      esActual
                        ? { backgroundColor: color, color: '#ffffff' }
                        : { backgroundColor: `color-mix(in srgb, ${color} 14%, transparent)`, color }
                    }
                  >
                    {o.etiqueta}
                    {esActual && <span className="ml-1 font-normal opacity-80">(actual)</span>}
                  </button>
                );
              })}
            </div>
          </Card>

          <Card title="Emergencia" subtitle="Preferencia semafórica" icon={<Siren size={16} />} accentColor="var(--status-critical)">
            {modoEmergencia ? (
              <div className="space-y-3">
                <Badge tono="critical">EMERGENCIA ACTIVA</Badge>
                <div className="text-sm" style={{ color: 'var(--ink-secondary)' }}>
                  <p>
                    Unidad: <strong style={{ color: 'var(--ink-primary)' }}>{emergenciaActiva?.unidad ?? '—'}</strong>
                  </p>
                  <p>Destino: {emergenciaActiva?.hospital_destino ?? '—'}</p>
                </div>
                <button
                  onClick={() => setPendiente({ tipo: 'cancelar' })}
                  className="w-full rounded-lg py-1.5 text-xs font-semibold text-white"
                  style={{ backgroundColor: 'var(--status-good)' }}
                >
                  Cancelar emergencia activa
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                <label htmlFor="control-unidad" className="sr-only">
                  Código de unidad
                </label>
                <input
                  id="control-unidad"
                  placeholder="Unidad (ej: SAMU-07)"
                  value={unidad}
                  onChange={(e) => setUnidad(e.target.value)}
                  className="w-full rounded-lg border px-2 py-1.5 text-xs"
                  style={{ borderColor: 'var(--gridline)', backgroundColor: 'var(--surface-1)', color: 'var(--ink-primary)' }}
                />
                <label htmlFor="control-hospital" className="sr-only">
                  Hospital destino
                </label>
                <input
                  id="control-hospital"
                  placeholder="Hospital destino (opcional)"
                  value={hospital}
                  onChange={(e) => setHospital(e.target.value)}
                  className="w-full rounded-lg border px-2 py-1.5 text-xs"
                  style={{ borderColor: 'var(--gridline)', backgroundColor: 'var(--surface-1)', color: 'var(--ink-primary)' }}
                />
                <button
                  disabled={!unidad}
                  onClick={() => setPendiente({ tipo: 'emergencia', unidad, hospital })}
                  className="w-full rounded-lg py-1.5 text-xs font-semibold text-white disabled:opacity-50"
                  style={{ backgroundColor: 'var(--status-critical)' }}
                >
                  Activar emergencia
                </button>
                {!unidad && (
                  <p className="text-xs" style={{ color: 'var(--ink-muted)' }}>
                    Ingresa el código de unidad para activar.
                  </p>
                )}
              </div>
            )}
          </Card>

          <div className="lg:col-span-2">
            <Card
              title="Mensaje VMS"
              subtitle="Difusión a los 4 paneles de mensajería"
              icon={<MonitorSpeaker size={16} />}
              accentColor="var(--series-1)"
            >
              <div className="mb-3 flex flex-wrap gap-2">
                {PRESETS_VMS.map((p) => (
                  <button
                    key={p.etiqueta}
                    onClick={() => setMensajeVms(p.mensaje)}
                    className="rounded-full border px-3 py-1 text-xs font-medium"
                    style={{ borderColor: 'var(--gridline)', color: 'var(--ink-secondary)' }}
                  >
                    {p.etiqueta}
                  </button>
                ))}
              </div>
              <label htmlFor="control-vms" className="sr-only">
                Mensaje VMS
              </label>
              <div className="flex gap-2">
                <input
                  id="control-vms"
                  maxLength={80}
                  placeholder="Ej: VIA CONGESTIONADA - REDUZCA VELOCIDAD"
                  value={mensajeVms}
                  onChange={(e) => setMensajeVms(e.target.value)}
                  className="flex-1 rounded-lg border px-2 py-1.5 text-xs"
                  style={{ borderColor: 'var(--gridline)', backgroundColor: 'var(--surface-1)', color: 'var(--ink-primary)' }}
                />
                <button
                  disabled={!mensajeVms}
                  onClick={() => setPendiente({ tipo: 'vms', mensaje: mensajeVms })}
                  className="rounded-lg px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-50"
                  style={{ backgroundColor: 'var(--series-1)' }}
                >
                  Enviar
                </button>
              </div>
              {!mensajeVms && (
                <p className="mt-1.5 text-xs" style={{ color: 'var(--ink-muted)' }}>
                  Elige un mensaje rápido o escribe el tuyo.
                </p>
              )}
            </Card>
          </div>
        </div>

        {!isAuthenticated && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 rounded-2xl" style={{ backgroundColor: 'color-mix(in srgb, var(--surface-1) 70%, transparent)' }}>
            <span
              className="flex h-10 w-10 items-center justify-center rounded-full"
              style={{ backgroundColor: 'var(--surface-page)', color: 'var(--ink-secondary)' }}
            >
              <Lock size={18} />
            </span>
            <p className="max-w-[220px] text-center text-sm font-medium" style={{ color: 'var(--ink-primary)' }}>
              Inicia sesión en el panel lateral para desbloquear los controles
            </p>
          </div>
        )}
      </div>

      {pendiente && (
        <ConfirmModal
          titulo="Confirmar acción de operador"
          mensaje={descripcionAccion(pendiente)}
          peligroso={pendiente.tipo === 'emergencia' || pendiente.tipo === 'override'}
          confirmarTexto="Ejecutar"
          cargando={ejecutando}
          onConfirmar={() => ejecutar(pendiente)}
          onCancelar={() => setPendiente(null)}
        />
      )}
    </div>
  );
}

function descripcionAccion(accion: AccionPendiente): string {
  switch (accion.tipo) {
    case 'override':
      return `Se forzará la fase semafórica a "${accion.fase.replace(/_/g, ' ')}" en toda la intersección.`;
    case 'emergencia':
      return `Se activará el modo ROJO TOTAL para la unidad "${accion.unidad}". Esta acción bloquea el paso normal de vehículos.`;
    case 'cancelar':
      return 'Se cerrará la emergencia activa y el sistema volverá al ciclo semafórico normal.';
    case 'vms':
      return `Se difundirá el mensaje "${accion.mensaje}" a los 4 paneles VMS de la intersección.`;
  }
}
