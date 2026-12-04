import {
  forwardRef,
  type InputHTMLAttributes,
  type TextareaHTMLAttributes,
  type SelectHTMLAttributes,
} from 'react';
import { cn } from '@/lib/utils';

// Base styles shared by all form controls
const baseStyles = cn(
  'w-full rounded-md border bg-[var(--bg-color)] text-[var(--text-color)]',
  'transition-all duration-[var(--transition-fast)]',
  'placeholder:text-[var(--text-muted)]/50',
  'focus:outline-none focus:border-[var(--color-primary)] focus:ring-2 focus:ring-[var(--color-primary)]/20',
  'disabled:cursor-not-allowed disabled:opacity-50',
);

const sizeStyles = 'h-11 px-3 text-sm'; // 44px height

// --- Input ---
interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  error?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, error, id, ...props }, ref) => (
    <div className="w-full">
      {props.name && (
        <label
          htmlFor={id || props.name}
          className="mb-1.5 block text-sm font-medium text-[var(--text-color)]"
        >
          {props.name.replace(/([A-Z])/g, ' $1').trim()}
          {props.required && <span className="ml-1 text-[var(--color-error)]">*</span>}
        </label>
      )}
      <input
        id={id || props.name}
        ref={ref}
        className={cn(
          baseStyles,
          sizeStyles,
          error
            ? 'border-[var(--color-error)] focus:border-[var(--color-error)] focus:ring-[var(--color-error)]/20'
            : 'border-[var(--border-color)]',
          className,
        )}
        {...props}
      />
      {error && <p className="mt-1 text-xs text-[var(--color-error)]">{error}</p>}
    </div>
  ),
);
Input.displayName = 'Input';

// --- Textarea ---
interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  error?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, error, id, ...props }, ref) => (
    <div className="w-full">
      {props.name && (
        <label
          htmlFor={id || props.name}
          className="mb-1.5 block text-sm font-medium text-[var(--text-color)]"
        >
          {props.name.replace(/([A-Z])/g, ' $1').trim()}
          {props.required && <span className="ml-1 text-[var(--color-error)]">*</span>}
        </label>
      )}
      <textarea
        id={id || props.name}
        ref={ref}
        className={cn(
          baseStyles,
          'min-h-[120px] resize-y p-3 text-sm leading-relaxed',
          error
            ? 'border-[var(--color-error)] focus:border-[var(--color-error)] focus:ring-[var(--color-error)]/20'
            : 'border-[var(--border-color)]',
          className,
        )}
        {...props}
      />
      {error && <p className="mt-1 text-xs text-[var(--color-error)]">{error}</p>}
    </div>
  ),
);
Textarea.displayName = 'Textarea';

// --- Select ---
interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  options: { value: string; label: string }[];
  error?: string;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, options, error, id, ...props }, ref) => (
    <div className="w-full">
      {props.name && (
        <label
          htmlFor={id || props.name}
          className="mb-1.5 block text-sm font-medium text-[var(--text-color)]"
        >
          {props.name.replace(/([A-Z])/g, ' $1').trim()}
          {props.required && <span className="ml-1 text-[var(--color-error)]">*</span>}
        </label>
      )}
      <select
        id={id || props.name}
        ref={ref}
        className={cn(
          baseStyles,
          sizeStyles,
          'appearance-none bg-[url("data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20fill%3D%22none%22%20viewBox%3D%220%200%2020%2020%22%3E%3Cpath%20stroke%3D%22%236b7280%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%20stroke-width%3D%221.5%22%20d%3D%22m6%208%204%204%204-4%22%2F%3E%3C%2Fsvg%3E")] bg-[length:16px_16px] bg-[right_12px_center] bg-no-repeat pr-10',
          error
            ? 'border-[var(--color-error)] focus:border-[var(--color-error)] focus:ring-[var(--color-error)]/20'
            : 'border-[var(--border-color)]',
          className,
        )}
        {...props}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      {error && <p className="mt-1 text-xs text-[var(--color-error)]">{error}</p>}
    </div>
  ),
);
Select.displayName = 'Select';
