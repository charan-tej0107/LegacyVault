import { X } from 'lucide-react';
import { useState } from 'react';

/** Free-text chips input: type and press Enter (or comma) to add. */
export function TagInput({ value = [], onChange, placeholder, label, max = 30 }) {
  const [draft, setDraft] = useState('');

  const add = () => {
    const item = draft.trim().replace(/,$/, '');
    if (item && !value.includes(item) && value.length < max) onChange([...value, item]);
    setDraft('');
  };

  return (
    <div>
      {label && <p className="mb-1.5 text-sm font-medium text-ink">{label}</p>}
      <div className="field flex min-h-11 flex-wrap items-center gap-1.5 py-2">
        {value.map((item) => (
          <span key={item} className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2 py-1 text-xs font-medium text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300">
            {item}
            <button type="button" onClick={() => onChange(value.filter((v) => v !== item))} aria-label={`Remove ${item}`}>
              <X className="h-3 w-3" />
            </button>
          </span>
        ))}
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ',') {
              e.preventDefault();
              add();
            } else if (e.key === 'Backspace' && !draft && value.length) {
              onChange(value.slice(0, -1));
            }
          }}
          onBlur={add}
          placeholder={value.length ? '' : placeholder}
          aria-label={label}
          className="min-w-24 flex-1 bg-transparent text-sm outline-none placeholder:text-muted/70"
        />
      </div>
      <p className="mt-1 text-xs text-muted">Press Enter to add</p>
    </div>
  );
}
