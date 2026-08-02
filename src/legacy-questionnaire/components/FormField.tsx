import { ReactNode, useId } from "react";

interface FormFieldProps {
  label: ReactNode;
  help?: ReactNode;
  error?: string;
  children: (id: string) => ReactNode;
}

export function FormField({ label, help, error, children }: FormFieldProps) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="field-label">
        {label}
      </label>
      {help ? <div className="field-help">{help}</div> : null}
      {children(id)}
      {error ? (
        <div role="alert" className="field-error">
          {error}
        </div>
      ) : null}
    </div>
  );
}

interface ChoicePillsProps<T extends string> {
  name: string;
  options: ReadonlyArray<{ value: T; label: string; hint?: string }>;
  value?: T;
  onChange: (value: T) => void;
}

export function ChoicePills<T extends string>({
  name,
  options,
  value,
  onChange,
}: ChoicePillsProps<T>) {
  return (
    <div role="radiogroup" aria-label={name} className="grid gap-3">
      {options.map((opt) => {
        const selected = value === opt.value;
        return (
          <button
            key={opt.value}
            type="button"
            role="radio"
            aria-checked={selected}
            data-selected={selected}
            onClick={() => onChange(opt.value)}
            className="choice-pill"
          >
            <span>
              <span className="block font-medium">{opt.label}</span>
              {opt.hint ? (
                <span className="block text-sm text-ink/60 mt-0.5">{opt.hint}</span>
              ) : null}
            </span>
            <span
              aria-hidden
              className={`h-4 w-4 rounded-full border ${
                selected ? "border-teal-deep bg-teal-deep" : "border-ink/30"
              }`}
            />
          </button>
        );
      })}
    </div>
  );
}
