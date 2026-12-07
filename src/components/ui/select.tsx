// Shared Select dropdown component matching the glass form field styling.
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
      <label htmlFor={selectId} className="block text-xs font-bold text-[var(--muted)]">
        {label}
      </label>
      <select
        id={selectId}
        aria-invalid={Boolean(error)}
        className={`min-h-[44px] w-full rounded-[12px] border bg-[var(--field-bg)] px-3.5 py-2.5 text-sm text-[var(--text)] transition-all duration-150 focus:outline-none disabled:opacity-60 ${
          error
            ? "border-[var(--color-danger)]"
            : "border-[var(--line-strong)] focus:border-[var(--orange)] focus:shadow-[0_0_0_3px_var(--focus-ring-soft)]"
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
        <p className="text-xs font-medium text-[var(--color-danger)]">{error}</p>
      ) : (
        helperText && <p className="text-xs text-[var(--muted)]">{helperText}</p>
      )}
    </div>
  );
}
