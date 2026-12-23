import { Component } from 'preact';

export default function Chip({
  children,
  active = false,
  onClick,
  disabled,
  'aria-label': ariaLabel,
  className = '',
  ...props
}) {
  const handleClick = () => { if (!disabled) onClick?.(); };
  const handleKeyDown = (e) => { if ((e.key === 'Enter' || e.key === ' ') && !disabled) { e.preventDefault(); onClick?.(); } };

  return (
    <button
      type="button"
      className={`filter-chip ${active ? 'active' : ''} ${disabled ? 'disabled' : ''} ${className}`}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      disabled={disabled}
      aria-pressed={active}
      aria-label={ariaLabel}
      role={active || onClick ? 'radio' : undefined}
      {...props}
    >
      {children}
    </button>
  );
}