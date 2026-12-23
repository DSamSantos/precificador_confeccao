import { Component } from 'preact';

export default function Button({
  variant = 'primary',
  size = 'md',
  children,
  onClick,
  disabled,
  fullWidth,
  'aria-label': ariaLabel,
  type = 'button',
  className = '',
  ...props
}) {
  const baseClass = 'btn';
  const variantClass = `btn-${variant}`;
  const sizeClass = `btn-${size}`;
  const fullClass = fullWidth ? 'btn-full' : '';

  const classNames = [baseClass, variantClass, sizeClass, fullClass, className].filter(Boolean).join(' ');

  return (
    <button
      className={classNames}
      onClick={onClick}
      disabled={disabled}
      aria-label={ariaLabel}
      aria-disabled={disabled}
      type={type}
      {...props}
    >
      {children}
    </button>
  );
}