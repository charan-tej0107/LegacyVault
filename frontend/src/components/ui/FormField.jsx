import { useId } from 'react';
import { cn } from '../../utils/cn';

/** Label + control + error/hint. `children` receives the generated id. */
export function FormField({ label, error, hint, required, className, children }) {
  const id = useId();
  return (
    <div className={cn('space-y-1.5', className)}>
      {label && (
        <label htmlFor={id} className="block text-sm font-medium text-ink">
          {label}
          {required && <span className="ml-0.5 text-red-500">*</span>}
        </label>
      )}
      {children(id)}
      {error ? (
        <p role="alert" className="text-xs font-medium text-red-600">
          {error}
        </p>
      ) : (
        hint && <p className="text-xs text-muted">{hint}</p>
      )}
    </div>
  );
}

export function Input({ label, error, hint, required, className, ref, ...props }) {
  return (
    <FormField label={label} error={error} hint={hint} required={required} className={className}>
      {(id) => (
        <input id={id} ref={ref} aria-invalid={Boolean(error)} className={cn('field', error && 'field-error')} {...props} />
      )}
    </FormField>
  );
}

export function Textarea({ label, error, hint, required, className, rows = 4, ref, ...props }) {
  return (
    <FormField label={label} error={error} hint={hint} required={required} className={className}>
      {(id) => (
        <textarea
          id={id}
          ref={ref}
          rows={rows}
          aria-invalid={Boolean(error)}
          className={cn('field resize-y', error && 'field-error')}
          {...props}
        />
      )}
    </FormField>
  );
}

export function Select({ label, error, hint, required, className, options, placeholder, ref, ...props }) {
  return (
    <FormField label={label} error={error} hint={hint} required={required} className={className}>
      {(id) => (
        <select id={id} ref={ref} aria-invalid={Boolean(error)} className={cn('field pr-8', error && 'field-error')} {...props}>
          {placeholder && <option value="">{placeholder}</option>}
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      )}
    </FormField>
  );
}
