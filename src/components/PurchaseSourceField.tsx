import { useState } from "react";

const PRESETS = ["Local", "Japan", "Germany"] as const;
const OTHER = "__other__";

function initialChoice(value: string | null | undefined) {
  const trimmed = value?.trim() ?? "";
  if (!trimmed) return { choice: "", other: "" };
  const preset = PRESETS.find(
    (name) => name.toLowerCase() === trimmed.toLowerCase(),
  );
  return preset
    ? { choice: preset, other: "" }
    : { choice: OTHER, other: trimmed };
}

/** Where the vehicle was bought. Submits a single `sourceCountry` form value. */
export function PurchaseSourceField({
  defaultValue,
  required = false,
  className = "",
}: {
  defaultValue?: string | null | undefined;
  required?: boolean;
  className?: string;
}) {
  const initial = initialChoice(defaultValue);
  const [choice, setChoice] = useState(initial.choice);
  const [other, setOther] = useState(initial.other);
  const value = choice === OTHER ? other.trim() : choice;
  const fieldClass =
    "h-10 w-full rounded-lg border bg-background px-3 font-normal";

  return (
    <div className={`space-y-1 text-sm font-medium ${className}`}>
      <label className="block">
        Purchased from
        <select
          value={choice}
          required={required}
          onChange={(event) => setChoice(event.target.value)}
          className={`${fieldClass} mt-1`}
        >
          <option value="">Select where it was bought…</option>
          <option value="Local">Local (bought in Kenya)</option>
          <option value="Japan">Japan</option>
          <option value="Germany">Germany</option>
          <option value={OTHER}>Other country / place</option>
        </select>
      </label>
      {choice === OTHER && (
        <input
          value={other}
          onChange={(event) => setOther(event.target.value)}
          required
          maxLength={80}
          placeholder="Where was it bought? e.g. United Kingdom"
          aria-label="Other place the vehicle was purchased from"
          className={fieldClass}
        />
      )}
      <input type="hidden" name="sourceCountry" value={value} />
    </div>
  );
}
