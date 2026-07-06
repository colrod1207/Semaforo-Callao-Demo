// Tipos generados a partir de las formas reales de datos devueltas por
// Redes_back (data/estado.js y repositories/*), no son un contrato formal
// de OpenAPI sino un espejo del prototipo en memoria.

export type CodigoFase =
  | 'VERDE_FAUCETT'
  | 'AMBAR_FAUCETT'
  | 'VERDE_ARGENTINA'
  | 'AMBAR_ARGENTINA'
  | 'ROJO_TOTAL';

export interface EstadoSemaforo {
  interseccion: string;
  fase_actual: CodigoFase;
  modo_emergencia: boolean;
  tiempo_restante_fase: number;
  vehiculos_por_minuto: number;
  ciclo_activo: boolean;
  ultimo_ajuste: string;
}

export interface FaseSemaforo {
  id_fase: number;
  codigo: CodigoFase;
  descripcion: string;
  duracion_segundos: number;
  orden: number;
}

export type TipoSensor =
  | 'CAMARA_IP'
  | 'SENSOR_INDUCTIVO'
  | 'CONTROLADOR_SWARCO'
  | 'SEMAFORO_PEATONAL'
  | 'SENSOR_ACUSTICO'
  | 'SENSOR_CALIDAD_AIRE'
  | 'PANEL_VMS';

export interface Sensor {
  id_sensor: number;
  tipo: TipoSensor;
  ubicacion: string;
  ip: string;
  estado: 'ACTIVO' | 'INACTIVO';
  ultima_lectura: string;
  datos: Record<string, unknown>;
}

export interface TipoSensorResumen {
  tipo: TipoSensor;
  cantidad: number;
  activos: number;
}

export interface VehiculosPorPunto {
  punto: string;
  total: number;
  motos: number;
  autos: number;
  camiones: number;
}

export interface FlujoTrafico {
  vehiculos_por_minuto: number;
  carriles_con_vehiculo: number;
  velocidad_promedio_kmh: number;
  nivel_congestion: 'BAJO' | 'MEDIO' | 'ALTO';
  detalle_por_punto: VehiculosPorPunto[];
  timestamp: string;
}

export interface EstadisticasTrafico {
  fecha: string;
  vehiculos_total: number;
  vehiculos_hora_punta_manana: number;
  vehiculos_hora_punta_tarde: number;
  tiempo_espera_promedio_seg: number;
  ajustes_de_fase: number;
  emergencias_procesadas: number;
  mensajes_mqtt_enviados: number;
}

export interface Emergencia {
  id_emergencia: number;
  unidad: string;
  tipo: string;
  hospital_destino: string | null;
  distancia_km: number | null;
  detectado_en: string;
  restablecido_en: string | null;
  duracion_segundos: number | null;
  sensor_detector: string;
}

export interface LecturaCalidadAire {
  ubicacion: string;
  ip: string;
  estado_sensor?: 'ACTIVO' | 'INACTIVO';
  ultima_lectura: string;
  co2_ppm: number;
  pm25_ugm3: number;
  no2_ugm3: number;
  indice_aqi: 'BUENO' | 'MODERADO' | 'MALO';
}

export interface PromedioCalidadAire {
  co2_ppm_promedio: number;
  pm25_ugm3_promedio: number;
  no2_ugm3_promedio: number;
}

export interface PanelVms {
  id_sensor: number;
  ubicacion: string;
  ip: string;
  estado_panel: 'ACTIVO' | 'INACTIVO';
  ultima_lectura: string;
  mensaje_actual: string;
  brillo: number;
}

export interface InfoInterseccion {
  id_interseccion: number;
  nombre: string;
  distrito: string;
  provincia: string;
  latitud: number;
  longitud: number;
  velocidad_maxima_kmh: number;
  flujo_diario_estimado: number;
  estado: string;
  creado_en: string;
}

export interface SaludSistema {
  estado_general: 'SALUDABLE' | 'DEGRADADO';
  servidor_app: { ip: string; estado: string; puerto: number };
  base_datos: { ip: string; motor: string; estado: string };
  greengrass: { ip: string; estado: string };
  dns: { ip: string; estado: string };
  sensores_iot: { activos: number; total: number; cobertura_pct: number };
  modo_emergencia: boolean;
  aws_iot_core: { region: string; estado: string; latencia_ms: number };
  timestamp: string;
}

export interface RegistroAuditoria {
  timestamp: string;
  usuario: string;
  accion: string;
  detalle: Record<string, unknown>;
  ip: string | null;
}

export interface MetricasSistema {
  version: string;
  uptime_segundos: number;
  uptime_formateado: string;
  inicio_servidor: string;
  mensajes_mqtt_sesion: number;
  mensajes_mqtt_hoy: number;
  emergencias_hoy: number;
  ajustes_fase_hoy: number;
  vehiculos_registrados: number;
  fase_actual: CodigoFase;
  modo_emergencia: boolean;
  frecuencia_recalculo: string;
  latencia_emergencia_ms: number;
  umbral_latencia_ms: number;
  timestamp: string;
}
