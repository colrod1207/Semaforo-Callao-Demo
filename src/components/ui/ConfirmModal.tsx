import { AlertTriangle } from 'lucide-react';

interface Props {
  titulo: string;
  mensaje: string;
  confirmarTexto?: string;
  peligroso?: boolean;
  cargando?: boolean;
  onConfirmar: () => void;
  onCancelar: () => void;
}

export function ConfirmModal({
  titulo,
  mensaje,
  confirmarTexto = 'Confirmar',
  peligroso,
  cargando,
  onConfirmar,
  onCancelar
}: Props) {
  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(11,11,11,0.5)' }}
      onClick={cargando ? undefined : onCancelar}
    >
      <div
        className="w-full max-w-sm rounded-2xl border p-5 shadow-lg"
        style={{ backgroundColor: 'var(--surface-1)', borderColor: 'var(--border-hairline)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-3 flex items-center gap-2">
          <AlertTriangle size={18} style={{ color: peligroso ? 'var(--status-critical)' : 'var(--status-warning)' }} />
          <h3 className="text-sm font-bold" style={{ color: 'var(--ink-primary)' }}>
            {titulo}
          </h3>
        </div>
        <p className="mb-5 text-sm" style={{ color: 'var(--ink-secondary)' }}>
          {mensaje}
        </p>
        <div className="flex justify-end gap-2">
          <button
            onClick={onCancelar}
            disabled={cargando}
            className="rounded-lg px-3 py-1.5 text-sm font-medium disabled:opacity-50"
            style={{ color: 'var(--ink-secondary)' }}
          >
            Cancelar
          </button>
          <button
            onClick={onConfirmar}
            disabled={cargando}
            className="rounded-lg px-3 py-1.5 text-sm font-semibold text-white disabled:opacity-60"
            style={{ backgroundColor: peligroso ? 'var(--status-critical)' : 'var(--series-1)' }}
          >
            {cargando ? 'Ejecutando…' : confirmarTexto}
          </button>
        </div>
      </div>
    </div>
  );
}
