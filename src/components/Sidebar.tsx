import { useEffect, useState } from 'react';
import {
  Gauge,
  TrafficCone,
  Car,
  Radio,
  SlidersHorizontal,
  ScrollText,
  LogIn,
  LogOut,
  ShieldCheck,
  Menu,
  X
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const NAV = [
  { href: '#resumen', label: 'Resumen', icon: Gauge },
  { href: '#semaforo', label: 'Semáforo', icon: TrafficCone },
  { href: '#trafico', label: 'Tráfico y aire', icon: Car },
  { href: '#infraestructura', label: 'Infraestructura', icon: Radio },
  { href: '#control', label: 'Control', icon: SlidersHorizontal }
];

function iniciales(usuario: string) {
  return usuario.slice(0, 2).toUpperCase();
}

function FormularioLogin() {
  const { login, error, cargando } = useAuth();
  const [usuario, setUsuario] = useState('');
  const [contrasena, setContrasena] = useState('');

  return (
    <form
      className="space-y-2.5"
      onSubmit={(e) => {
        e.preventDefault();
        login(usuario, contrasena);
      }}
    >
      <label htmlFor="login-usuario" className="sr-only">
        Usuario
      </label>
      <input
        id="login-usuario"
        value={usuario}
        onChange={(e) => setUsuario(e.target.value)}
        placeholder="Usuario"
        autoComplete="username"
        className="w-full rounded-lg border bg-transparent px-3 py-1.5 text-sm"
        style={{ borderColor: 'var(--sidebar-border)', color: 'var(--sidebar-ink)' }}
      />
      <label htmlFor="login-contrasena" className="sr-only">
        Contraseña
      </label>
      <input
        id="login-contrasena"
        type="password"
        value={contrasena}
        onChange={(e) => setContrasena(e.target.value)}
        placeholder="Contraseña"
        autoComplete="current-password"
        className="w-full rounded-lg border bg-transparent px-3 py-1.5 text-sm"
        style={{ borderColor: 'var(--sidebar-border)', color: 'var(--sidebar-ink)' }}
      />
      {error && (
        <p role="alert" className="text-xs" style={{ color: 'var(--status-critical)' }}>
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={cargando}
        className="flex w-full items-center justify-center gap-1.5 rounded-lg py-1.5 text-sm font-semibold text-white disabled:opacity-60"
        style={{ backgroundColor: 'var(--series-1)' }}
      >
        <LogIn size={14} /> {cargando ? 'Ingresando…' : 'Ingresar'}
      </button>
    </form>
  );
}

function useSeccionActiva(ids: string[]) {
  const [activa, setActiva] = useState(ids[0]);

  useEffect(() => {
    const elementos = ids.map((id) => document.getElementById(id.slice(1))).filter(Boolean) as HTMLElement[];
    if (elementos.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visibles = entries.filter((e) => e.isIntersecting);
        if (visibles.length > 0) {
          const primero = visibles.sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
          setActiva(`#${primero.target.id}`);
        }
      },
      { rootMargin: '-15% 0px -70% 0px', threshold: 0 }
    );

    elementos.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [ids]);

  return activa;
}

export function Sidebar() {
  const { isAuthenticated, usuario, logout } = useAuth();
  const idsNav = NAV.map((n) => n.href);
  const activa = useSeccionActiva(isAuthenticated ? [...idsNav, '#auditoria'] : idsNav);
  const [abierto, setAbierto] = useState(false);

  return (
    <>
      <button
        onClick={() => setAbierto((v) => !v)}
        aria-label={abierto ? 'Cerrar menú' : 'Abrir menú'}
        aria-expanded={abierto}
        className="fixed left-3 top-3 z-50 flex h-9 w-9 items-center justify-center rounded-lg shadow-lg lg:hidden"
        style={{ backgroundColor: 'var(--sidebar-bg)', color: 'var(--sidebar-ink)' }}
      >
        {abierto ? <X size={18} /> : <Menu size={18} />}
      </button>

      {abierto && (
        <div
          className="fixed inset-0 z-30 lg:hidden"
          style={{ backgroundColor: 'rgba(11,11,11,0.5)' }}
          onClick={() => setAbierto(false)}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex h-screen w-64 shrink-0 flex-col gap-6 overflow-y-auto border-r px-5 py-6 transition-transform duration-200 lg:sticky lg:top-0 lg:translate-x-0 ${abierto ? 'translate-x-0' : '-translate-x-full'}`}
        style={{ backgroundColor: 'var(--sidebar-bg)', borderColor: 'var(--sidebar-border)' }}
      >
        <div className="flex items-center gap-2 px-1">
          <span
            className="flex h-8 w-8 items-center justify-center rounded-lg text-lg"
            style={{ backgroundColor: 'var(--series-1)' }}
          >
            🚦
          </span>
          <div>
            <p className="text-sm font-bold" style={{ color: 'var(--sidebar-ink)' }}>
              Semáforo Callao
            </p>
            <p className="text-[11px]" style={{ color: 'var(--sidebar-ink-muted)' }}>
              Faucett × Argentina
            </p>
          </div>
        </div>

        <div className="rounded-xl border p-3.5" style={{ borderColor: 'var(--sidebar-border)' }}>
          {isAuthenticated ? (
            <div>
              <div className="mb-3 flex items-center gap-2.5">
                <span
                  className="flex h-9 w-9 items-center justify-center rounded-full text-xs font-bold"
                  style={{ backgroundColor: 'var(--sidebar-active)', color: 'var(--sidebar-ink)' }}
                >
                  {iniciales(usuario ?? '??')}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold" style={{ color: 'var(--sidebar-ink)' }}>
                    {usuario}
                  </p>
                  <p className="flex items-center gap-1 text-[11px]" style={{ color: 'var(--sidebar-ink-muted)' }}>
                    <ShieldCheck size={11} /> Operador
                  </p>
                </div>
              </div>
              <button
                onClick={logout}
                className="flex w-full items-center justify-center gap-1.5 rounded-lg border py-1.5 text-xs font-medium"
                style={{ borderColor: 'var(--sidebar-border)', color: 'var(--sidebar-ink-muted)' }}
              >
                <LogOut size={13} /> Cerrar sesión
              </button>
            </div>
          ) : (
            <div>
              <p className="mb-3 text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--sidebar-ink-muted)' }}>
                Acceso de operador
              </p>
              <FormularioLogin />
            </div>
          )}
        </div>

        <nav className="flex flex-1 flex-col gap-0.5">
          {NAV.map(({ href, label, icon: Icon }) => {
            const esActiva = activa === href;
            return (
              <a
                key={href}
                href={href}
                onClick={() => setAbierto(false)}
                className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium"
                style={{
                  color: esActiva ? 'var(--sidebar-ink)' : 'var(--sidebar-ink-muted)',
                  backgroundColor: esActiva ? 'var(--sidebar-active)' : 'transparent'
                }}
              >
                <Icon size={16} />
                {label}
              </a>
            );
          })}
          {isAuthenticated && (
            <a
              href="#auditoria"
              onClick={() => setAbierto(false)}
              className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium"
              style={{
                color: activa === '#auditoria' ? 'var(--sidebar-ink)' : 'var(--sidebar-ink-muted)',
                backgroundColor: activa === '#auditoria' ? 'var(--sidebar-active)' : 'transparent'
              }}
            >
              <ScrollText size={16} />
              Auditoría
            </a>
          )}
        </nav>
      </aside>
    </>
  );
}
