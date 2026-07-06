import type { ReactNode } from 'react';

interface CardProps {
  title: string;
  subtitle?: string;
  icon?: ReactNode;
  children: ReactNode;
  className?: string;
  headerRight?: ReactNode;
  footer?: ReactNode;
  accentColor?: string;
}

export function Card({ title, subtitle, icon, children, className = '', headerRight, footer, accentColor }: CardProps) {
  return (
    <section
      className={`relative rounded-2xl p-5 ${className}`}
      style={{
        backgroundColor: 'var(--surface-1)',
        boxShadow: 'var(--card-shadow)',
        border: '1px solid var(--border-hairline)',
        borderLeft: accentColor ? `3px solid ${accentColor}` : undefined
      }}
    >
      <header className="mb-4 flex items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          {icon && (
            <span
              className="flex h-7 w-7 items-center justify-center rounded-lg"
              style={{ backgroundColor: 'var(--surface-page)', color: 'var(--ink-secondary)' }}
            >
              {icon}
            </span>
          )}
          <div>
            <h2 className="text-sm font-bold" style={{ color: 'var(--ink-primary)' }}>
              {title}
            </h2>
            {subtitle && (
              <p className="text-xs" style={{ color: 'var(--ink-muted)' }}>
                {subtitle}
              </p>
            )}
          </div>
        </div>
        {headerRight}
      </header>
      {children}
      {footer && (
        <footer className="mt-4 flex items-center justify-between border-t pt-3" style={{ borderColor: 'var(--gridline)' }}>
          {footer}
        </footer>
      )}
    </section>
  );
}
