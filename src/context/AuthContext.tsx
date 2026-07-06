import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { api, setAuthToken, setOnSesionExpirada } from '../services/api';

interface AuthState {
  usuario: string | null;
  isAuthenticated: boolean;
  error: string | null;
  cargando: boolean;
  login: (usuario: string, contrasena: string) => Promise<boolean>;
  logout: () => void;
}

const AuthContext = createContext<AuthState | null>(null);

const CLAVE_SESION = 'semaforo_token';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [usuario, setUsuario] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [cargando, setCargando] = useState(false);

  useEffect(() => {
    const guardado = sessionStorage.getItem(CLAVE_SESION);
    if (guardado) {
      const { token, usuario } = JSON.parse(guardado);
      setAuthToken(token);
      setUsuario(usuario);
    }
  }, []);

  useEffect(() => {
    setOnSesionExpirada(() => {
      setAuthToken(null);
      setUsuario(null);
      sessionStorage.removeItem(CLAVE_SESION);
      setError('Tu sesión expiró. Inicia sesión nuevamente.');
    });
    return () => setOnSesionExpirada(null);
  }, []);

  const login = useCallback(async (usuarioInput: string, contrasena: string) => {
    setCargando(true);
    setError(null);
    try {
      const resp = await api.auth.login(usuarioInput, contrasena);
      setAuthToken(resp.token);
      setUsuario(resp.usuario);
      sessionStorage.setItem(CLAVE_SESION, JSON.stringify({ token: resp.token, usuario: resp.usuario }));
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error de autenticación');
      return false;
    } finally {
      setCargando(false);
    }
  }, []);

  const logout = useCallback(() => {
    setAuthToken(null);
    setUsuario(null);
    sessionStorage.removeItem(CLAVE_SESION);
  }, []);

  return (
    <AuthContext.Provider value={{ usuario, isAuthenticated: !!usuario, error, cargando, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth debe usarse dentro de <AuthProvider>');
  return ctx;
}
