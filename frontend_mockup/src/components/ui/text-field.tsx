// Shared TextField input component with label, helper text, and error message.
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
      <label htmlFor={inputId} className="block text-sm font-medium text-ink">
        {label}
      </label>
      <input
        id={inputId}
        aria-invalid={Boolean(error)}
        className={`min-h-[44px] w-full rounded-xl border bg-cream px-3.5 py-2.5 text-base text-ink placeholder:text-muted transition-colors duration-150 disabled:opacity-60 ${
          error ? "border-danger" : "border-line focus:border-accent-fill"
        } ${className}`}
        {...props}
      />
      {error ? (
        <p className="text-xs font-medium text-danger">{error}</p>
      ) : (
        helperText && <p className="text-xs text-muted">{helperText}</p>
      )}
    </div>
  );
}
