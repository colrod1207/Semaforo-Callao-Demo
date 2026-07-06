# Redes_front

Dashboard frontend del Sistema de Semáforo Inteligente — Intersección Av. Elmer Faucett × Av. Argentina, Callao (proyecto PC4, UPC).

Consume la API REST y el canal WebSocket de [`Redes_back`](../Redes_back).

## Stack

- React 18 + TypeScript + Vite
- Tailwind CSS
- Recharts (gráficos de tráfico y calidad de aire), paleta y patrones validados con la skill de dataviz
- Socket.IO client (push en tiempo real de fase semafórica y emergencias)
- Nginx 1.25 (producción, HTTPS 443)

## Funcionalidad

- **Dashboard de solo lectura** con 7 paneles: semáforo, sensores IoT, sistema, tráfico, calidad de aire, emergencias, paneles VMS.
- **Overlay de emergencia a pantalla completa** cuando el sistema entra en modo ROJO TOTAL, alimentado por WebSocket (latencia típica <150ms desde el evento en el backend, ver prueba en la sesión de desarrollo).
- **Login de operador + controles**: override de fase, simular/cancelar alerta de emergencia, difundir mensaje en los paneles VMS — todo con modal de confirmación antes de ejecutar.
- **Panel de auditoría** (visible tras iniciar sesión): últimas acciones de operador registradas por el backend.

## Desarrollo

Requiere que `Redes_back` esté corriendo en `localhost:3000` (`npm run dev` en esa carpeta), con su `.env` configurado (ver `Redes_back/.env.example`).

```bash
npm install
npm run dev
```

Abre `http://localhost:5173`. Vite redirige `/api/v1/*` y `/socket.io/*` hacia `localhost:3000` (ver `vite.config.ts`), así que no hay problemas de CORS/WS en desarrollo.

**Credenciales de operador (prototipo):** usuario `operador`, contraseña `operador123`.

## Build de producción

```bash
npm run build
```

Genera `dist/` con los archivos estáticos listos para servir.

## Despliegue con Nginx (HTTPS 443)

1. Genera el build: `npm run build`
2. El certificado autofirmado ya está en `nginx/certs/semaforo.crt` y `nginx/certs/semaforo.key` (válido 365 días desde su generación, uso solo para desarrollo/demo — el navegador mostrará advertencia de certificado no confiable).

   Para regenerarlo:
   ```bash
   cd nginx/certs
   openssl req -x509 -nodes -days 365 -newkey rsa:2048 \
     -keyout semaforo.key -out semaforo.crt \
     -subj "/C=PE/ST=Callao/L=Bellavista/O=UPC-PC4-Redes/CN=semaforo.local"
   ```

3. Copia `nginx/semaforo.conf` a la configuración de Nginx (`sites-available` en Linux, o inclúyelo desde `nginx.conf` en Windows) y ajusta las rutas absolutas de `root` y `ssl_certificate*`.
4. Agrega `semaforo.local` a tu archivo hosts si pruebas localmente.
5. `nginx -t && nginx -s reload`

El server block de `semaforo.conf`:
- Redirige HTTP (80) → HTTPS (443)
- Sirve `dist/` como SPA (`try_files` cae a `index.html`)
- Hace `proxy_pass` de `/api/v1/` hacia el backend Node (`192.168.100.50:3000` en la arquitectura del proyecto)
- Hace `proxy_pass` de `/socket.io/` con soporte de upgrade (WebSocket)

## Estructura

```
src/
├── types/api.ts              Tipos TS que reflejan las respuestas del backend
├── services/api.ts           Cliente fetch por módulo + manejo de token JWT
├── context/AuthContext.tsx   Sesión de operador (login/logout, token en sessionStorage)
├── hooks/usePolling.ts       Hook de refresco periódico (paneles de solo lectura)
├── hooks/useSocket.ts        Cliente WebSocket compartido (semáforo/emergencias en tiempo real)
├── components/               Un panel por módulo + componentes UI base (Card, Badge, StatusDot, ConfirmModal)
│   ├── ControlesOperador.tsx Acciones de operador con confirmación
│   ├── AuditoriaPanel.tsx    Historial de acciones (requiere sesión)
│   └── EmergenciaOverlay.tsx Alerta a pantalla completa en modo ROJO TOTAL
└── pages/Dashboard.tsx       Orquesta estado (REST inicial + WS + reconciliación cada 20s)
```

## Diseño

La paleta de estados (bueno/advertencia/crítico) y las series categóricas de los gráficos siguen la skill de dataviz del proyecto: colores fijos por rol (nunca improvisados), validados con `validate_palette.js` para separación CVD y contraste, con leyenda + tooltip siempre presentes en gráficos multi-serie. Modo claro/oscuro vía `prefers-color-scheme`, tokens en `src/index.css`.
