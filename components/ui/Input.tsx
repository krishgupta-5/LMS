type InputProps = {
  id?: string;
  name?: string;
  type?: string;
  label?: string;
  placeholder: string;
  autoComplete?: string;
  error?: string;
  hint?: string;
  required?: boolean;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
};

export default function Input({
  id,
  name,
  type = "text",
  label,
  placeholder,
  autoComplete,
  error,
  hint,
  required = true,
  onChange,
}: InputProps) {
  const inputId = id ?? name;
  const describedBy = error
    ? `${inputId ?? "field"}-error`
    : hint
      ? `${inputId ?? "field"}-hint`
      : undefined;

  return (
    <div className="space-y-2">
      {label ? (
        <label
          htmlFor={inputId}
          className="block text-sm font-medium text-foreground"
        >
          {label}
        </label>
      ) : null}

      <input
        id={inputId}
        name={name}
        type={type}
        placeholder={placeholder}
        autoComplete={autoComplete}
        onChange={onChange}
        required={required}
        aria-invalid={Boolean(error)}
        aria-describedby={describedBy}
        className={`block w-full rounded-md border bg-background px-3 py-2 text-sm text-foreground shadow-sm outline-none placeholder:text-muted-foreground focus:ring-2 focus:ring-ring focus:ring-offset-2 ${
          error ? "border-red-500 focus:ring-red-500" : "border-input"
        }`}
      />

      {error ? (
        <p id={`${inputId ?? "field"}-error`} className="text-sm text-red-500 dark:text-red-400">
          {error}
        </p>
      ) : hint ? (
        <p id={`${inputId ?? "field"}-hint`} className="text-sm text-muted-foreground">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
