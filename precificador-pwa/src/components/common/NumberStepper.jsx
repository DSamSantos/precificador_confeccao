import { Component } from 'preact';

export default function NumberStepper({
  label,
  value = 1,
  onChange,
  min = 1,
  max = 999,
  step = 1,
  'aria-label': ariaLabel = label || 'Quantidade',
  disabled,
  className = ''
}) {
  const handleIncrement = () => {
    if (disabled) return;
    const newVal = Math.min(value + step, max);
    onChange?.(newVal);
  };

  const handleDecrement = () => {
    if (disabled) return;
    const newVal = Math.max(value - step, min);
    onChange?.(newVal);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowUp') { e.preventDefault(); handleIncrement(); }
    if (e.key === 'ArrowDown') { e.preventDefault(); handleDecrement(); }
  };

  return (
    <div className="number-stepper-field">
      {label && <span className="field-label number-stepper-label">{label}</span>}
      <div className={`number-stepper ${className}`.trim()} role="group" aria-label={ariaLabel}>
        <button
          type="button"
          onClick={handleDecrement}
          onKeyDown={handleKeyDown}
          disabled={disabled || value <= min}
          aria-label="Diminuir"
        >
          −
        </button>
        <input
          type="text"
          value={value}
          readOnly
          aria-label={ariaLabel}
          aria-valuemin={min}
          aria-valuemax={max}
          aria-valuenow={value}
          onKeyDown={handleKeyDown}
        />
        <button
          type="button"
          onClick={handleIncrement}
          onKeyDown={handleKeyDown}
          disabled={disabled || value >= max}
          aria-label="Aumentar"
        >
          +
        </button>
      </div>
    </div>
  );
}