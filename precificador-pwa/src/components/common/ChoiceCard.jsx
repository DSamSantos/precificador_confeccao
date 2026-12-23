import { Component } from 'preact';

export default function ChoiceCard({
  value,
  selected,
  onSelect,
  children,
  variant = 'default', // 'default' | 'tipo' | 'tamanho' | 'dificuldade'
  disabled,
  'aria-label': ariaLabel,
  className = ''
}) {
  const variantClasses = {
    default: '',
    tipo: 'choice-card--tipo',
    tamanho: 'choice-card--tamanho',
    dificuldade: 'choice-card--dificuldade'
  };

  const handleClick = () => {
    if (!disabled) onSelect?.(value);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleClick();
    }
  };

  const classNames = [
    'choice-card',
    variantClasses[variant] || '',
    selected ? 'selected' : '',
    disabled ? 'disabled' : '',
    className
  ].filter(Boolean).join(' ');

  return (
    <button
      type="button"
      className={classNames}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      disabled={disabled}
      aria-pressed={selected}
      aria-label={ariaLabel}
      role="radio"
      aria-checked={selected}
      tabIndex={disabled ? -1 : 0}
    >
      {children}
    </button>
  );
}

// Convenience components for each variant
export function TipoCard({ tipo, selected, onSelect, disabled }) {
  return (
    <ChoiceCard
      value={tipo.nome}
      selected={selected}
      onSelect={onSelect}
      variant="tipo"
      disabled={disabled}
      aria-label={`Tipo de roupa: ${tipo.nome}`}
    >
      <div className="flex items-center gap-3 min-w-0">
        <span className="text-title-sm font-display text-brand">{tipo.nome}</span>
        {tipo.descricao && <span className="text-caption text-secondary hidden sm:block">{tipo.descricao}</span>}
      </div>
    </ChoiceCard>
  );
}

export function TamanhoCard({ tamanho, selected, onSelect, disabled }) {
  return (
    <ChoiceCard
      value={tamanho.nome}
      selected={selected}
      onSelect={onSelect}
      variant="tamanho"
      disabled={disabled}
      aria-label={`Tamanho: ${tamanho.nome}`}
    >
      <div className="flex flex-col items-center gap-1">
        <span className="text-label font-semibold">{tamanho.nome}</span>
        {tamanho.faixaEtaria && <span className="text-overline text-tertiary">{tamanho.faixaEtaria}</span>}
      </div>
    </ChoiceCard>
  );
}

export function DificuldadeCard({ nivel, selected, onSelect, disabled }) {
  const labels = {
    facil: { label: 'Fácil', lucro: '30%', desc: '≤ 1.0' },
    medio: { label: 'Médio', lucro: '40%', desc: '≤ 1.5' },
    alto: { label: 'Alto', lucro: '50%', desc: '≤ 99' }
  };
  const info = labels[nivel] || { label: nivel, lucro: '', desc: '' };

  return (
    <ChoiceCard
      value={nivel}
      selected={selected}
      onSelect={onSelect}
      variant="dificuldade"
      disabled={disabled}
      aria-label={`Dificuldade: ${info.label}, lucro sugerido ${info.lucro}`}
    >
      <div className="flex flex-col items-center gap-1 text-center">
        <span className="text-label font-semibold">{info.label}</span>
        <span className="text-caption text-brand">{info.lucro} lucro</span>
        <span className="text-overline text-tertiary">Fator máx: {info.desc}</span>
      </div>
    </ChoiceCard>
  );
}