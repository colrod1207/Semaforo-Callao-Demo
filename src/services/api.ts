import type {
  EstadoSemaforo,
  FaseSemaforo,
  Sensor,
  TipoSensorResumen,
  FlujoTrafico,
  EstadisticasTrafico,
  Emergencia,
  LecturaCalidadAire,
  PromedioCalidadAire,
  PanelVms,
  InfoInterseccion,
  SaludSistema,
  MetricasSistema,
  RegistroAuditoria,
  CodigoFase
} from '../types/api';

// En dev, Vite redirige /api/v1 al backend (ver vite.config.ts).
// En producción, Nginx hace el mismo proxy_pass (ver nginx/semaforo.conf).
const BASE = '/api/v1';

let authToken: string | null = null;
let onSesionExpirada: (() => void) | null = null;

export function setAuthToken(token: string | null) {
  authToken = token;
}

// Permite que AuthContext reaccione (logout + aviso) cuando el backend rechaza el token por vencido/ inválido.
export function setOnSesionExpirada(callback: (() => void) | null) {
  onSesionExpirada = callback;
}

function headersConAuth(extra?: Record<string, string>): Record<string, string> {
  const headers: Record<string, string> = { ...extra };
  if (authToken) headers.Authorization = `Bearer ${authToken}`;
  return headers;
}

function manejarNoAutorizado(status: number) {
  if (status === 401 && authToken) {
    onSesionExpirada?.();
  }
}

async function getJSON<T>(path: string): Promise<T> {
  const res = await fetch(`${BASE}${path}`, { headers: headersConAuth() });
  if (!res.ok) {
    manejarNoAutorizado(res.status);
    throw new Error(`Error ${res.status} al consultar ${path}`);
  }
  return res.json() as Promise<T>;
}

async function postJSON<T>(path: string, body?: unknown): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    method: 'POST',
    headers: headersConAuth({ 'Content-Type': 'application/json' }),
    body: body ? JSON.stringify(body) : undefined
  });
  if (!res.ok) {
    manejarNoAutorizado(res.status);
    const cuerpo = await res.json().catch(() => ({}));
    throw new Error(cuerpo.error || `Error ${res.status} al enviar a ${path}`);
  }
  return res.json() as Promise<T>;
}

export const api = {
  auth: {
    login: (usuario: string, contrasena: string) =>
      postJSON<{ mensaje: string; token: string; usuario: string; expira_en: string }>('/auth/login', {
        usuario,
        contrasena
      })
  },

  semaforos: {
    getEstado: () => getJSON<{ mensaje: string; datos: EstadoSemaforo }>('/semaforos/estado'),
    getFases: () => getJSON<{ mensaje: string; total: number; fases: FaseSemaforo[] }>('/semaforos/fases'),
    restablecer: () => postJSON('/semaforos/restablecer'),
    overrideFase: (codigo_fase: CodigoFase) => postJSON('/semaforos/override-fase', { codigo_fase }),
    alertaEmergencia: (unidad: string, tipo: string, hospital_destino?: string) =>
      postJSON('/semaforos/alerta-emergencia', { unidad, tipo, hospital_destino })
  },

  sensores: {
    getTodos: () => getJSON<{ mensaje: string; total: number; sensores: Sensor[] }>('/sensores'),
    getTipos: () =>
      getJSON<{ mensaje: string; total_dispositivos: number; tipos: TipoSensorResumen[] }>('/sensores/tipos')
  },

  trafico: {
    getFlujo: () => getJSON<{ mensaje: string; flujo: FlujoTrafico }>('/trafico/flujo'),
    getEstadisticas: () =>
      getJSON<{ mensaje: string; estadisticas: EstadisticasTrafico }>('/trafico/estadisticas')
  },

  emergencias: {
    getHistorial: () =>
      getJSON<{ mensaje: string; total: number; historial: Emergencia[] }>('/emergencias/historial'),
    getActiva: () =>
      getJSON<{ mensaje: string; emergencia_activa: Emergencia | null; modo_emergencia: boolean }>(
        '/emergencias/activa'
      ),
    cancelar: () => postJSON('/emergencias/cancelar')
  },

  calidadAire: {
    getLecturas: () =>
      getJSON<{
        mensaje: string;
        promedio_global: PromedioCalidadAire;
        total_sensores: number;
        lecturas: LecturaCalidadAire[];
      }>('/calidad-aire')
  },

  vms: {
    getEstado: () => getJSON<{ mensaje: string; total: number; paneles: PanelVms[] }>('/vms/estado'),
    enviarMensajeGlobal: (mensaje: string) =>
      postJSON<{ mensaje: string; mensaje_enviado: string }>('/vms/mensaje-global', { mensaje })
  },

  interseccion: {
    getInfo: () => getJSON<{ mensaje: string; interseccion: InfoInterseccion }>('/interseccion/info')
  },

  sistema: {
    getSalud: () => getJSON<{ mensaje: string; salud: SaludSistema }>('/sistema/salud'),
    getMetricas: () => getJSON<{ mensaje: string; metricas: MetricasSistema }>('/sistema/metricas'),
    getAuditoria: () =>
      getJSON<{ mensaje: string; total: number; registros: RegistroAuditoria[] }>('/sistema/auditoria')
  }
};
