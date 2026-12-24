import { Component } from 'preact';

/**
 * DataTable — Responsive: Ruled table on desktop, Card list on mobile
 */
export default function DataTable({
  columns = [],
  data = [],
  keyField = 'id',
  onRowClick,
  renderRowActions,
  emptyMessage = 'Nenhum registro encontrado',
  className = '',
  striped = true
}) {
  if (!data.length) {
    return (
      <div className={`notebook-card text-center py-8 ${className}`}>
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="mx-auto mb-3 text-tertiary">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <polyline points="14 2 14 8 20 8" />
          <line x1="16" y1="13" x2="8" y2="13" />
          <line x1="16" y1="17" x2="8" y2="17" />
        </svg>
        <p className="text-body text-secondary">{emptyMessage}</p>
      </div>
    );
  }

  const renderRow = (row, rowIndex) => {
    const rowKey = row[keyField] || rowIndex;
    const isClickable = !!onRowClick;
    return (
      <tr
        key={rowKey}
        onClick={isClickable ? () => onRowClick(row) : undefined}
        onKeyDown={isClickable ? (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onRowClick(row);
          }
        } : undefined}
        className={isClickable ? 'cursor-pointer' : ''}
        tabIndex={isClickable ? 0 : -1}
        role="row"
        aria-label={isClickable ? `Linha ${rowKey}` : undefined}
      >
        {columns.map(col => (
          <td key={col.key} className={col.className} style={col.style} data-label={col.label}>
            {col.render ? col.render(row[col.key], row) : row[col.key]}
          </td>
        ))}
        {renderRowActions && (
          <td className="text-center">
            {renderRowActions(row)}
          </td>
        )}
      </tr>
    );
  };

  return (
    <div className={`overflow-x-auto ${className}`}>
      <table className="data-table" role="grid">
        <thead>
          <tr>
            {columns.map(col => (
              <th key={col.key} className={col.className} style={col.style}>
                {col.label}
              </th>
            ))}
            {renderRowActions && <th className="text-center" style={{ width: '80px' }}>Ações</th>}
          </tr>
        </thead>
        <tbody>
          {data.map(renderRow)}
        </tbody>
      </table>
    </div>
  );
}

/**
 * Column helper
 */
export function createColumn({ key, label, render, className, style, width }) {
  return { key, label, render, className, style: { ...style, width } };
}

/**
 * Currency formatter for columns
 */
export function currencyRenderer(value) {
  if (value == null) return '—';
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
}

/**
 * Date formatter for columns
 */
export function dateRenderer(value) {
  if (!value) return '—';
  const date = new Date(value);
  return date.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

/**
 * Status badge renderer
 */
export function statusRenderer(value, options = {}) {
  const config = {
    ativo: { label: 'Ativo', class: 'bg-success' },
    inativo: { label: 'Inativo', class: 'bg-warning' },
    pendente: { label: 'Pendente', class: 'bg-warning' },
    concluido: { label: 'Concluído', class: 'bg-success' },
    ...options
  };
  const cfg = config[value] || { label: value, class: '' };
  return <span className={`chip ${cfg.class}`}>{cfg.label}</span>;
}
