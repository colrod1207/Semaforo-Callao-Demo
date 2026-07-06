import { useCallback, useEffect, useState } from 'react';
import { Radio, Car, Gauge, Siren, Clock, TrafficCone, Wind, SlidersHorizontal, ScrollText } from 'lucide-react';
import { api } from '../services/api';
import { usePolling } from '../hooks/usePolling';
import { useSocketEvent, useSocketConectado } from '../hooks/useSocket';
import { useAuth } from '../context/AuthContext';
import { Sidebar } from '../components/Sidebar';
import { SemaforoPanel } from '../components/SemaforoPanel';
import { SensoresPanel } from '../components/SensoresPanel';
import { TraficoPanel } from '../components/TraficoPanel';
import { EmergenciasPanel } from '../components/EmergenciasPanel';
import { CalidadAirePanel } from '../components/CalidadAirePanel';
import { VmsPanel } from '../components/VmsPanel';
import { SistemaPanel } from '../components/SistemaPanel';
import { EmergenciaOverlay } from '../components/EmergenciaOverlay';
import { ControlesOperador } from '../components/ControlesOperador';
import { AuditoriaPanel } from '../components/AuditoriaPanel';
import { StatCard } from '../components/ui/StatCard';
import { SectionHeader } from '../components/ui/SectionHeader';
import type { EstadoSemaforo, Emergencia } from '../types/api';

export function Dashboard() {
  const { isAuthenticated } = useAuth();
  const conectado = useSocketConectado();
  const { data: info } = usePolling(() => api.interseccion.getInfo(), 60000);
  const { data: flujoData } = usePolling(() => api.trafico.getFlujo(), 5000);
  const { data: metricasData } = usePolling(() => api.sistema.getMetricas(), 6000);

  const [semaforo, setSemaforo] = useState<EstadoSemaforo | null>(null);
  const [emergenciaActiva, setEmergenciaActiva] = useState<Emergencia | null>(null);
  const [modoEmergencia, setModoEmergencia] = useState(false);
  const [errorEstado, setErrorEstado] = useState<string | null>(null);

  const refrescar = useCallback(async () => {
    try {
      const [estadoResp, emergenciaResp] = await Promise.all([api.semaforos.getEstado(), api.emergencias.getActiva()]);
      setSemaforo(estadoResp.datos);
      setModoEmergencia(emergenciaResp.modo_emergencia);
      setEmergenciaActiva(emergenciaResp.emergencia_activa);
      setErrorEstado(null);
    } catch (err) {
      setErrorEstado(err instanceof Error ? err.message : 'No se pudo actualizar el estado de la intersección.');
    }
  }, []);

  useEffect(() => {
    refrescar();
    const id = setInterval(refrescar, 20000);
    return () => clearInterval(id);
  }, [refrescar]);

  useSocketEvent<EstadoSemaforo>('semaforo:actualizado', setSemaforo);

  useSocketEvent<{ emergencia: Emergencia; estado: EstadoSemaforo }>('emergencia:activada', ({ emergencia, estado }) => {
    setEmergenciaActiva(emergencia);
    setModoEmergencia(true);
    setSemaforo(estado);
  });

  useSocketEvent<{ emergencia: Emergencia | null; estado: EstadoSemaforo }>('emergencia:cerrada', ({ estado }) => {
    setEmergenciaActiva(null);
    setModoEmergencia(false);
    setSemaforo(estado);
  });

  return (
    <div className="flex min-h-screen" style={{ backgroundColor: 'var(--surface-page)' }}>
      <Sidebar />

      <div className="min-w-0 flex-1">
        <EmergenciaOverlay emergencia={modoEmergencia ? emergenciaActiva : null} />

        <header
          className="sticky top-0 z-10 flex items-center justify-between border-b py-4 pl-16 pr-4 lg:px-8"
          style={{ borderColor: 'var(--gridline)', backgroundColor: 'var(--surface-1)', marginTop: modoEmergencia ? '64px' : 0 }}
        >
          <div>
            <p className="text-xs font-medium" style={{ color: 'var(--ink-muted)' }}>
              {info?.interseccion.distrito ?? 'Bellavista'}, {info?.interseccion.provincia ?? 'Callao'}
            </p>
            <p className="text-sm font-semibold" style={{ color: 'var(--ink-primary)' }}>
              {info?.interseccion.nombre ?? 'Av. Elmer Faucett × Av. Argentina'}
            </p>
          </div>
          <span
            className="flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold"
            style={
              conectado
                ? { color: 'var(--status-good)', backgroundColor: 'rgba(12,163,12,0.12)' }
                : { color: 'var(--status-critical)', backgroundColor: 'rgba(208,59,59,0.12)' }
            }
          >
            <Radio size={13} /> {conectado ? 'En línea — tiempo real' : 'Desconectado'}
          </span>
        </header>

        <main className="space-y-14 p-8">
          <section id="resumen" className="seccion-dashboard">
            <SectionHeader
              icon={<Gauge size={16} />}
              title="Resumen"
              subtitle="Indicadores clave de la intersección en este momento"
            />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <StatCard
                icon={<Car size={16} />}
                label="Vehículos por minuto"
                value={flujoData ? String(flujoData.flujo.vehiculos_por_minuto) : '—'}
              />
              <StatCard
                icon={<Gauge size={16} />}
                label="Velocidad promedio"
                value={flujoData ? `${flujoData.flujo.velocidad_promedio_kmh} km/h` : '—'}
              />
              <StatCard
                icon={<Siren size={16} />}
                label="Emergencias hoy"
                value={metricasData ? String(metricasData.metricas.emergencias_hoy) : '—'}
              />
              <StatCard
                icon={<Clock size={16} />}
                label="Uptime del sistema"
                value={metricasData?.metricas.uptime_formateado ?? '—'}
              />
            </div>
          </section>

          <section id="semaforo" className="seccion-dashboard">
            <SectionHeader
              icon={<TrafficCone size={16} />}
              title="Semáforo y emergencias"
              subtitle="Estado del ciclo semafórico y alertas de vehículos de emergencia"
            />
            <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
              <div className="xl:col-span-1">
                <SemaforoPanel estado={semaforo} error={errorEstado} onReintentar={refrescar} />
              </div>
              <div className="xl:col-span-2">
                <EmergenciasPanel activa={emergenciaActiva} modoEmergencia={modoEmergencia} error={errorEstado} />
              </div>
            </div>
          </section>

          <section id="trafico" className="seccion-dashboard">
            <SectionHeader
              icon={<Wind size={16} />}
              title="Tráfico y calidad de aire"
              subtitle="Flujo vehicular por punto cardinal y lecturas ambientales"
            />
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              <TraficoPanel />
              <CalidadAirePanel />
            </div>
          </section>

          <section id="infraestructura" className="seccion-dashboard">
            <SectionHeader
              icon={<Radio size={16} />}
              title="Infraestructura"
              subtitle="Dispositivos IoT, salud del servidor y paneles de mensajería"
            />
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
              <SensoresPanel />
              <SistemaPanel />
              <VmsPanel />
            </div>
          </section>

          <section id="control" className="seccion-dashboard">
            <SectionHeader
              icon={<SlidersHorizontal size={16} />}
              title="Control de operador"
              subtitle="Acciones que modifican el estado real de la intersección — requieren sesión"
            />
            <ControlesOperador
              modoEmergencia={modoEmergencia}
              faseActual={semaforo?.fase_actual}
              emergenciaActiva={emergenciaActiva}
            />
          </section>

          {isAuthenticated && (
            <section id="auditoria" className="seccion-dashboard">
              <SectionHeader
                icon={<ScrollText size={16} />}
                title="Auditoría"
                subtitle="Registro inmutable de las últimas acciones de operador"
              />
              <AuditoriaPanel />
            </section>
          )}
        </main>
      </div>
    </div>
  );
}
