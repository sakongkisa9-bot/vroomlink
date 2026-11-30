import {
  useLayoutEffect,
  useRef,
  useState,
  type ChangeEvent,
  type ReactNode,
} from "react";

export const inputClass =
  "h-10 w-full rounded-lg border bg-background px-3 font-normal";

export function Field({
  label,
  hint,
  wide = false,
  children,
}: {
  label: string;
  hint?: string | undefined;
  wide?: boolean;
  children: ReactNode;
}) {
  return (
    <label
      className={`space-y-1.5 text-sm font-medium ${wide ? "sm:col-span-2" : ""}`}
    >
      {label}
      {children}
      {hint && (
        <span className="block text-xs font-normal text-muted-foreground">
          {hint}
        </span>
      )}
    </label>
  );
}

const onlyDigits = (value: string) => value.replace(/\D/g, "");
const groupDigits = (digits: string) =>
  digits.replace(/\B(?=(\d{3})+(?!\d))/g, ",");

/**
 * Whole-number input that shows thousands separators while typing.
 * Submits the plain digits through a hidden input named `name`.
 */
export function MoneyInput({
  name,
  value,
  defaultValue = "",
  onValueChange,
  required,
  placeholder,
}: {
  name?: string;
  value?: string;
  defaultValue?: string;
  onValueChange?: (digits: string) => void;
  required?: boolean;
  placeholder?: string;
}) {
  const [inner, setInner] = useState(onlyDigits(defaultValue));
  const digits = value ?? inner;
  const inputRef = useRef<HTMLInputElement>(null);
  const caret = useRef<number | null>(null);

  // Keep the caret next to the digit being edited after commas are re-inserted.
  useLayoutEffect(() => {
    if (caret.current !== null && inputRef.current) {
      inputRef.current.setSelectionRange(caret.current, caret.current);
      caret.current = null;
    }
  });

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const raw = event.target.value;
    const position = event.target.selectionStart ?? raw.length;
    const digitsBeforeCaret = onlyDigits(raw.slice(0, position)).length;
    const next = onlyDigits(raw)
      .replace(/^0+(?=\d)/, "")
      .slice(0, 12);
    const formatted = groupDigits(next);
    let seen = 0;
    let index = 0;
    while (index < formatted.length && seen < digitsBeforeCaret) {
      if (/\d/.test(formatted.charAt(index))) seen += 1;
      index += 1;
    }
    caret.current = index;
    setInner(next);
    onValueChange?.(next);
  }

  return (
    <>
      <input
        ref={inputRef}
        type="text"
        inputMode="numeric"
        autoComplete="off"
        required={required}
        placeholder={placeholder}
        value={groupDigits(digits)}
        onChange={handleChange}
        className={inputClass}
      />
      {name && <input type="hidden" name={name} value={digits} />}
    </>
  );
}

/** Dropdown that also keeps an existing value that is not in the standard list. */
export function OptionSelect({
  name,
  options,
  defaultValue,
  required = false,
  placeholder = "Not specified",
}: {
  name: string;
  options: readonly string[];
  defaultValue?: string | null | undefined;
  required?: boolean;
  placeholder?: string;
}) {
  const current = defaultValue ?? "";
  const extra = current && !options.includes(current) ? [current] : [];
  return (
    <select
      name={name}
      defaultValue={current}
      required={required}
      className={inputClass}
    >
      {!required && <option value="">{placeholder}</option>}
      {[...options, ...extra].map((option) => (
        <option key={option} value={option}>
          {option}
        </option>
      ))}
    </select>
  );
}
