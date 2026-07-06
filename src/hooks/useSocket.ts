import { io, Socket } from 'socket.io-client';
import { useEffect, useState } from 'react';

let socket: Socket | null = null;

// Conexión única compartida por toda la app — evita abrir un socket por componente.
function getSocket(): Socket {
  if (!socket) {
    socket = io({ path: '/socket.io' });
  }
  return socket;
}

export function useSocketEvent<T>(evento: string, callback: (data: T) => void) {
  useEffect(() => {
    const s = getSocket();
    s.on(evento, callback);
    return () => {
      s.off(evento, callback);
    };
  }, [evento, callback]);
}

export function useSocketConectado(): boolean {
  const [conectado, setConectado] = useState(() => getSocket().connected);

  useEffect(() => {
    const s = getSocket();
    const onConnect = () => setConectado(true);
    const onDisconnect = () => setConectado(false);
    s.on('connect', onConnect);
    s.on('disconnect', onDisconnect);
    return () => {
      s.off('connect', onConnect);
      s.off('disconnect', onDisconnect);
    };
  }, []);

  return conectado;
}
