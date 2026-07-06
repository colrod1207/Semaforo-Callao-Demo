export function StatusDot({ activo }: { activo: boolean }) {
  return (
    <span
      className="inline-block h-2.5 w-2.5 rounded-full"
      style={{ backgroundColor: activo ? 'var(--status-good)' : 'var(--status-critical)' }}
      aria-label={activo ? 'Activo' : 'Inactivo'}
    />
  );
}
