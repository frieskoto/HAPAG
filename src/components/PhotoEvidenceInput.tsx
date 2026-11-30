import { useRef, useState } from 'react';
import { Camera, Trash2 } from 'lucide-react';
import { photoFileToDataUrl } from '../utils/photoEvidence';

interface PhotoEvidenceInputProps {
  label: string;
  value: string | null;
  onChange: (value: string | null) => void;
  hint?: string;
  disabled?: boolean;
  required?: boolean;
}

/** File/camera picker with a compressed preview, used for pickup and delivery proof. */
export function PhotoEvidenceInput({ label, value, onChange, hint, disabled, required }: PhotoEvidenceInputProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const choose = async (file: File | undefined) => {
    if (!file) return;
    setBusy(true);
    setError('');
    try {
      onChange(await photoFileToDataUrl(file));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'That photo could not be added.');
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-2">
      <span className="form-label">
        {label}
        {required ? ' *' : ''}
      </span>

      {value ? (
        <div className="relative overflow-hidden rounded-xl border border-[var(--line)]">
          <img src={value} alt={label} className="h-36 w-full object-cover" />
          {!disabled && (
            <button
              type="button"
              onClick={() => onChange(null)}
              className="absolute right-2 top-2 inline-flex min-h-11 items-center gap-1.5 rounded-lg bg-[var(--card)]/95 px-3 py-2 text-xs font-semibold text-[var(--ink)] shadow-sm"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              Remove
            </button>
          )}
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={disabled || busy}
          className="btn-secondary min-h-11 w-full px-3 py-2.5 text-xs disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Camera className="h-4 w-4" aria-hidden="true" />
          {busy ? 'Preparing photo…' : 'Take or choose photo'}
        </button>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="sr-only"
        onChange={(event) => void choose(event.target.files?.[0])}
      />
      {hint && <p className="text-xs leading-relaxed text-[var(--muted)]">{hint}</p>}
      {error && <p role="alert" className="form-error">{error}</p>}
    </div>
  );
}
