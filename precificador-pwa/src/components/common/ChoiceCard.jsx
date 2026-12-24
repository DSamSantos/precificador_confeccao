import { Component } from 'preact';

/**
 * ChoiceCard — Card estilizado que se comporta como radio.
 * Acessibilidade: tabIndex, Enter/Space, aria-checked (sem aria-pressed redundante).
 * O pai deve gerenciar o roving tabindex (apenas o selecionado recebe tabIndex=0).
 */

const variantClasses = {
  default: '',
  tipo: 'choice-card--tipo',
  tamanho: 'choice-card--tamanho',
  dificuldade: 'choice-card--dificuldade'
};

export default function ChoiceCard({
  value,
  selected,
  onSelect,
  children,
  variant = 'default',
  disabled,
  'aria-label': ariaLabel,
  className = '',
  // Roving tabindex props (injetado pelo pai quando usado em grupo)
  tabIndex = 0,
  'aria-checked': ariaChecked = selected || false,
  onKeyDown
}) {
  const classNames = [
    'choice-card',
    variantClasses[variant] || '',
    selected ? 'selected' : '',
    disabled ? 'disabled' : '',
    className
  ].filter(Boolean).join(' ');

  const handleClick = () => {
    if (!disabled) onSelect?.(value);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (!selected) onSelect?.(value);
    }
    onKeyDown?.(e);
  };

  return (
    <button
      type="button"
      className={classNames}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      disabled={disabled}
      aria-checked={ariaChecked}
      aria-label={ariaLabel}
      role="radio"
      tabIndex={disabled ? -1 : tabIndex}
    >
      {children}
    </button>
  );
}

// Convenience components for each variant
export function TipoCard({ tipo, selected, onSelect, disabled, ...rest }) {
  return (
    <ChoiceCard
      value={tipo.nome}
      selected={selected}
      onSelect={onSelect}
      variant="tipo"
      disabled={disabled}
      aria-label={`Tipo de roupa: ${tipo.nome}`}
      {...rest}
    >
      <div className="flex items-center gap-3 min-w-0">
        <span className="text-title-sm font-display text-brand">{tipo.nome}</span>
        {tipo.descricao && <span className="text-caption text-secondary hidden sm:block">{tipo.descricao}</span>}
      </div>
    </ChoiceCard>
  );
}

export function TamanhoCard({ tamanho, selected, onSelect, disabled, ...rest }) {
  return (
    <ChoiceCard
      value={tamanho.nome}
      selected={selected}
      onSelect={onSelect}
      variant="tamanho"
      disabled={disabled}
      aria-label={`Tamanho: ${tamanho.nome}`}
      {...rest}
    >
      <div className="flex flex-col items-center gap-1">
        <span className="text-label font-semibold">{tamanho.nome}</span>
        {tamanho.faixaEtaria && <span className="text-overline text-tertiary">{tamanho.faixaEtaria}</span>}
      </div>
    </ChoiceCard>
  );
}

export function DificuldadeCard({ nivel, selected, onSelect, disabled, ...rest }) {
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
      {...rest}
    >
      <div className="flex flex-col items-center gap-1 text-center">
        <span className="text-label font-semibold">{info.label}</span>
        <span className="text-caption text-brand">{info.lucro} lucro</span>
        <span className="text-overline text-tertiary">Fator máx: {info.desc}</span>
      </div>
    </ChoiceCard>
  );
}
