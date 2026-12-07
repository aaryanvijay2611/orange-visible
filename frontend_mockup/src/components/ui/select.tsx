// Shared Select dropdown component with label, helper text, and error message.
import type { SelectHTMLAttributes } from "react";

export interface SelectOption {
  value: string;
  label: string;
}

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  options: SelectOption[];
  helperText?: string;
  error?: string;
}

export function Select({
  label,
  options,
  helperText,
  error,
  id,
  className = "",
  ...props
}: SelectProps) {
  const selectId = id ?? label.toLowerCase().replace(/\s+/g, "-");

  return (
    <div className="space-y-1.5">
      <label htmlFor={selectId} className="block text-sm font-medium text-ink">
        {label}
      </label>
      <select
        id={selectId}
        aria-invalid={Boolean(error)}
        className={`min-h-[44px] w-full rounded-xl border bg-cream px-3.5 py-2.5 text-base text-ink transition-colors duration-150 disabled:opacity-60 ${
          error ? "border-danger" : "border-line focus:border-accent-fill"
        } ${className}`}
        {...props}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      {error ? (
        <p className="text-xs font-medium text-danger">{error}</p>
      ) : (
        helperText && <p className="text-xs text-muted">{helperText}</p>
      )}
    </div>
  );
}
