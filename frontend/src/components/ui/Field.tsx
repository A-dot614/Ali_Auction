import type { InputHTMLAttributes, TextareaHTMLAttributes } from 'react';

interface FieldProps {
  label: string;
  name: string;
  error?: string;
  hint?: string;
  children: React.ReactNode;
}

export function Field({ label, name, error, hint, children }: FieldProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={name} className="text-[13px] font-semibold text-ink-800">
        {label}
      </label>
      {children}
      {hint && !error && <p className="text-xs text-ink-700/55">{hint}</p>}
      {error && (
        <p className="text-xs font-medium text-red-600" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

type InputProps = InputHTMLAttributes<HTMLInputElement> & { invalid?: boolean };

export function Input({ invalid = false, className = '', ...props }: InputProps) {
  return (
    <input
      className={`min-h-11 rounded-xl border px-3.5 py-2 text-sm shadow-[var(--shadow-inset)] transition placeholder:text-ink-700/40 focus:border-brand-400 focus:ring-2 focus:ring-brand-100 focus:outline-none ${
        invalid ? 'border-red-400' : 'border-cream-300'
      } ${className}`}
      {...props}
    />
  );
}

export function Textarea({
  invalid = false,
  className = '',
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement> & { invalid?: boolean }) {
  return (
    <textarea
      className={`min-h-24 rounded-xl border px-3.5 py-2.5 text-sm shadow-[var(--shadow-inset)] transition placeholder:text-ink-700/40 focus:border-brand-400 focus:ring-2 focus:ring-brand-100 focus:outline-none ${
        invalid ? 'border-red-400' : 'border-cream-300'
      } ${className}`}
      {...props}
    />
  );
}
