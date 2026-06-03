"use client";
import { useState } from "react";
import { isValidRwandaPhone, RWANDA_PHONE_MESSAGE, sanitizePhoneInput } from "../_lib/rwanda-phone";

/** Rwanda phone input with live validation (+25078/79/72/73XXXXXXX) */
export default function PhoneInput({
  value,
  onChange,
  required,
  className = "",
}: {
  value: string;
  onChange: (v: string) => void;
  required?: boolean;
  className?: string;
}) {
  const [touched, setTouched] = useState(false);
  const invalid = touched && value.length > 0 && !isValidRwandaPhone(value);

  return (
    <div>
      <input
        type="tel"
        inputMode="tel"
        autoComplete="tel"
        value={value}
        onChange={(e) => onChange(sanitizePhoneInput(e.target.value))}
        onBlur={() => setTouched(true)}
        required={required}
        placeholder="+250788600099"
        pattern="\+250(78|79|72|73)[0-9]{7}"
        className={`input-field ${invalid ? "!border-red-400 focus:!ring-red-200" : ""} ${className}`}
        aria-invalid={invalid}
        aria-describedby={invalid ? "phone-error" : undefined}
      />
      {invalid && (
        <p id="phone-error" className="mt-1 text-xs text-red-600">{RWANDA_PHONE_MESSAGE}</p>
      )}
      {!invalid && (
        <p className="mt-1 text-xs text-[var(--muted)]">Format: +250 followed by 78, 79, 72, or 73 and 7 digits</p>
      )}
    </div>
  );
}
