import { Component } from 'preact';

/**
 * NotebookCard — Grid 8px + ink rules, for lists and summaries
 */
export function NotebookCard({ children, className = '', ruled = true, ...props }) {
  return (
    <div className={`notebook-card ${ruled ? 'notebook' : ''} ${className}`} {...props}>
      <div className={ruled ? 'ruled' : ''}>{children}</div>
    </div>
  );
}

/**
 * EntryCard — Lift shadow, for "open" items (preview, last piece)
 */
export function EntryCard({ children, open = false, className = '', onClick, ...props }) {
  return (
    <div
      className={`entry-card ${open ? 'open' : ''} ${className}`}
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={(e) => { if (onClick && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); onClick(); } }}
      {...props}
    >
      {children}
    </div>
  );
}

/**
 * ReceiptCard — Ruled lines, 2px total rule, mono prices, for pricing preview
 */
export function ReceiptCard({ children, className = '', ...props }) {
  return (
    <div className={`receipt-card ${className}`} {...props}>
      {children}
    </div>
  );
}

/**
 * Card Header helper
 */
export function CardHeader({ title, subtitle, actions, align = 'start', className = '' }) {
  const alignClass = align === 'center' ? 'card-header--center' : '';
  return (
    <div className={`card-header ${alignClass} ${className}`.trim()}>
      <div className="card-header-text">
        {title && <h3 className="card-title">{title}</h3>}
        {subtitle && <p className="card-subtitle">{subtitle}</p>}
      </div>
      {actions && <div className="card-actions">{actions}</div>}
    </div>
  );
}

/**
 * Card Badge
 */
export function CardBadge({ children, className = '' }) {
  return (
    <span className={`card-badge ${className}`}>{children}</span>
  );
}

/**
 * Generic Card — Simple wrapper with Furrow styling
 */
export function Card({ children, className = '', ...props }) {
  return (
    <div className={`notebook-card ${className}`} {...props}>
      {children}
    </div>
  );
}