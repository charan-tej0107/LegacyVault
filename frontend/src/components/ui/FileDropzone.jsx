import { CloudUpload, FileText, X } from 'lucide-react';
import { useRef, useState } from 'react';
import { cn } from '../../utils/cn';
import { formatBytes } from '../../utils/format';

/**
 * Drag-and-drop file picker with client-side type/size validation.
 * Reports problems through `onError` so the parent form can show them.
 */
export function FileDropzone({ file, onChange, accept, maxSizeMb, error, onError, hint }) {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);
  const allowed = accept.split(',').map((ext) => ext.trim().toLowerCase());

  const pick = (selected) => {
    if (!selected) return;
    const ext = `.${selected.name.split('.').pop().toLowerCase()}`;
    if (!allowed.includes(ext)) return onError?.(`Unsupported file type. Allowed: ${allowed.join(', ')}`);
    if (selected.size > maxSizeMb * 1024 * 1024) return onError?.(`File must be ${maxSizeMb} MB or smaller`);
    onError?.(null);
    onChange(selected);
  };

  if (file) {
    return (
      <div className="flex items-center gap-3 rounded-xl border border-line bg-subtle px-4 py-3">
        <FileText className="h-5 w-5 shrink-0 text-emerald-600" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-ink">{file.name}</p>
          <p className="text-xs text-muted">{formatBytes(file.size)}</p>
        </div>
        <button type="button" onClick={() => onChange(null)} className="rounded p-1 text-muted hover:text-ink" aria-label="Remove file">
          <X className="h-4 w-4" />
        </button>
      </div>
    );
  }

  return (
    <div>
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          pick(e.dataTransfer.files?.[0]);
        }}
        className={cn(
          'flex w-full flex-col items-center justify-center rounded-xl border-2 border-dashed px-4 py-8 text-center transition',
          dragging ? 'border-emerald-500 bg-emerald-50/60 dark:bg-emerald-500/5' : 'border-line hover:border-emerald-400 hover:bg-subtle',
          error && 'border-red-400',
        )}
      >
        <CloudUpload className="mb-2 h-7 w-7 text-emerald-600" />
        <span className="text-sm font-medium text-ink">
          Drop a file here or <span className="text-emerald-600">browse</span>
        </span>
        <span className="mt-1 text-xs text-muted">{hint ?? `PDF, images or Word documents up to ${maxSizeMb} MB`}</span>
      </button>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        className="hidden"
        onChange={(e) => {
          pick(e.target.files?.[0]);
          e.target.value = '';
        }}
      />
      {error && (
        <p role="alert" className="mt-1.5 text-xs font-medium text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}
