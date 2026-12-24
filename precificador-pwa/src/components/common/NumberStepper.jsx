import { Component } from 'preact';
import { useState } from 'preact/hooks';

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
  const [inputValue, setInputValue] = useState(String(value));

  const handleIncrement = () => {
    if (disabled) return;
    const newVal = Math.min(Number(value) + step, max);
    onChange?.(newVal);
    setInputValue(String(newVal));
  };

  const handleDecrement = () => {
    if (disabled) return;
    const newVal = Math.max(Number(value) - step, min);
    onChange?.(newVal);
    setInputValue(String(newVal));
  };

  const handleInputChange = (e) => {
    setInputValue(e.target.value);
    const num = Number(e.target.value.replace(',', '.'));
    if (!isNaN(num)) {
      onChange?.(num);
    }
  };

  const handleInputBlur = () => {
    const num = Number(inputValue.replace(',', '.'));
    if (isNaN(num) || num < min) {
      setInputValue(String(min));
      onChange?.(min);
    } else if (num > max) {
      setInputValue(String(max));
      onChange?.(max);
    } else {
      setInputValue(String(num));
    }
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
          disabled={disabled || Number(value) <= min}
          aria-label="Diminuir"
        >
          −
        </button>
        <input
          type="text"
          value={inputValue}
          aria-label={ariaLabel}
          aria-valuemin={min}
          aria-valuemax={max}
          aria-valuenow={value}
          inputmode="decimal"
          onChange={handleInputChange}
          onBlur={handleInputBlur}
          onKeyDown={handleKeyDown}
          disabled={disabled}
        />
        <button
          type="button"
          onClick={handleIncrement}
          onKeyDown={handleKeyDown}
          disabled={disabled || Number(value) >= max}
          aria-label="Aumentar"
        >
          +
        </button>
      </div>
    </div>
  );
}
