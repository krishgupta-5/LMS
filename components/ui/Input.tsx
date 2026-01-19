import { forwardRef } from 'react';

// Extend standard HTML Input attributes
interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string; // [FIX] Added hint property here
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, label, error, hint, ...props }, ref) => {
    return (
      <div className="w-full space-y-2">
        {label && (
          <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider">
            {label}
          </label>
        )}
        <input
          type={type}
          className={`flex h-12 w-full rounded-xl border border-zinc-700 bg-black px-4 py-3 text-base text-white placeholder:text-zinc-500 focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/20 transition-all ${
            type === 'date' || type === 'time' ? 'min-w-[140px]' : ''
          } ${className}`}
          ref={ref}
          {...props}
        />
        {/* [FIX] Render the hint if provided, unless there is an error (error takes priority) */}
        {hint && !error && <p className="text-xs text-muted-foreground">{hint}</p>}
        {error && <p className="text-xs text-red-500">{error}</p>}
      </div>
    );
  }
);

Input.displayName = 'Input';

export default Input;
