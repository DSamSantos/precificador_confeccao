import { useId } from 'preact/hooks';

export default function Field({
  label,
  type = 'text',
  value,
  onChange,
  onBlur,
  placeholder,
  disabled,
  required,
  error,
  helperText,
  as = 'input',
  rows,
  name,
  id,
  children,
  'aria-label': ariaLabel,
  'aria-describedby': ariaDescribedBy,
  className = '',
  ...props
}) {
  const generatedId = useId();
  const baseId = (label || name || 'input').toLowerCase().replace(/\s+/g, '-');
  const fieldId = id || `field-${baseId}-${generatedId}`;
  const errorId = error ? `${fieldId}-error` : undefined;
  const helperId = helperText ? `${fieldId}-helper` : undefined;
  const describedBy = [ariaDescribedBy, errorId, helperId].filter(Boolean).join(' ') || undefined;
  const inputClass = `field-input${type === 'number' ? ' num' : ''} ${className}`.trim();
  const fieldClass = `field${label ? ' field--labeled' : ''} ${className}`.trim();

  if (children) {
    return (
      <div className={fieldClass}>
        {label && <span className="field-label">{label}</span>}
        {children}
        {error && (
          <p id={errorId} className="text-caption text-error" role="alert">{error}</p>
        )}
        {helperText && !error && (
          <p id={helperId} className="text-caption text-tertiary">{helperText}</p>
        )}
      </div>
    );
  }

  const controlProps = {
    id: fieldId,
    name,
    placeholder,
    disabled,
    required,
    value: value ?? '',
    onBlur,
    'aria-label': ariaLabel,
    'aria-invalid': error ? 'true' : 'false',
    'aria-describedby': describedBy,
    ...props
  };

  return (
    <div className={fieldClass}>
      {label && (
        <label htmlFor={fieldId} className="field-label">
          {label}
        </label>
      )}
      {as === 'textarea' ? (
        <textarea
          {...controlProps}
          rows={rows}
          className={`${inputClass} field-textarea`}
          onInput={(e) => onChange?.(e.target.value, e)}
        />
      ) : (
        <input
          {...controlProps}
          type={type}
          className={inputClass}
          onInput={(e) => onChange?.(e.target.value, e)}
        />
      )}
      {error && (
        <p id={errorId} className="text-caption text-error" role="alert">{error}</p>
      )}
      {helperText && !error && (
        <p id={helperId} className="text-caption text-tertiary">{helperText}</p>
      )}
    </div>
  );
}

// Number field variant with mono font
export function NumberField({ label, value, onChange, min, max, step, ...props }) {
  return (
    <Field
      label={label}
      type="number"
      value={value}
      onChange={onChange}
      min={min}
      max={max}
      step={step}
      className="num"
      {...props}
    />
  );
}

// Select field
export function SelectField({
  label,
  value,
  onChange,
  options = [],
  placeholder,
  disabled,
  required,
  error,
  helperText,
  name,
  id,
  'aria-label': ariaLabel,
  'aria-describedby': ariaDescribedBy,
  className = '',
  ...props
}) {
  const generatedId = useId();
  const baseId = (label || name || 'select').toLowerCase().replace(/\s+/g, '-');
  const fieldId = id || `select-${baseId}-${generatedId}`;
  const errorId = error ? `${fieldId}-error` : undefined;
  const helperId = helperText ? `${fieldId}-helper` : undefined;
  const describedBy = [ariaDescribedBy, errorId, helperId].filter(Boolean).join(' ') || undefined;
  const hasEmptyOption = options.some(opt => opt.value === '');

  const fieldClass = `field${label ? ' field--labeled' : ''} ${className}`.trim();

  return (
    <div className={fieldClass}>
      {label && (
        <label htmlFor={fieldId} className="field-label">{label}</label>
      )}
      <div className="field-select-wrap">
        <select
          id={fieldId}
          name={name}
          value={value ?? ''}
          onChange={(e) => onChange?.(e.target.value, e)}
          disabled={disabled}
          required={required}
          aria-label={ariaLabel}
          aria-invalid={error ? 'true' : 'false'}
          aria-describedby={describedBy}
          className="field-select"
          {...props}
        >
          {placeholder && !hasEmptyOption && (
            <option value="" disabled>{placeholder}</option>
          )}
          {options.map(opt => (
            <option key={String(opt.value)} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>
      {error && <p id={errorId} className="text-caption text-error" role="alert">{error}</p>}
      {helperText && !error && <p id={helperId} className="text-caption text-tertiary">{helperText}</p>}
    </div>
  );
}
