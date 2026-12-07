// Shared TextField input component matching the glass form field styling.
import type { InputHTMLAttributes } from "react";

export interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  helperText?: string;
  error?: string;
}

export function TextField({
  label,
  helperText,
  error,
  id,
  className = "",
  ...props
}: TextFieldProps) {
  const inputId = id ?? label.toLowerCase().replace(/\s+/g, "-");

  return (
    <div className="space-y-1.5">
      <label htmlFor={inputId} className="block text-xs font-bold text-[var(--muted)]">
        {label}
      </label>
      <input
        id={inputId}
        aria-invalid={Boolean(error)}
        className={`min-h-[44px] w-full rounded-[12px] border bg-[var(--field-bg)] px-3.5 py-2.5 text-sm text-[var(--text)] placeholder:text-[var(--muted-2)] transition-all duration-150 focus:outline-none disabled:opacity-60 ${
          error
            ? "border-[var(--color-danger)]"
            : "border-[var(--line-strong)] focus:border-[var(--orange)] focus:shadow-[0_0_0_3px_var(--focus-ring-soft)]"
        } ${className}`}
        {...props}
      />
      {error ? (
        <p className="text-xs font-medium text-[var(--color-danger)]">{error}</p>
      ) : (
        helperText && <p className="text-xs text-[var(--muted)]">{helperText}</p>
      )}
    </div>
  );
}
