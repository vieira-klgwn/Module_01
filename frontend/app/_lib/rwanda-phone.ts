// ============================================================================
// RWANDA PHONE VALIDATION — frontend mirror of backend rules
// Must: +250 + (78|79|72|73) + exactly 7 digits
// ============================================================================
export const RWANDA_PHONE_REGEX = /^\+250(78|79|72|73)\d{7}$/;

export const RWANDA_PHONE_MESSAGE =
  'Enter a valid Rwanda number: +250 followed by 78, 79, 72, or 73 and 7 digits (e.g. +250788600099)';

export function isValidRwandaPhone(value: string): boolean {
  return RWANDA_PHONE_REGEX.test(value.trim());
}

/** Strip non-digit/plus chars as user types — keeps + at start only */
export function sanitizePhoneInput(raw: string): string {
  const cleaned = raw.replace(/[^\d+]/g, '');
  if (!cleaned.startsWith('+')) {
    return cleaned.replace(/\D/g, '').slice(0, 12);
  }
  return '+' + cleaned.slice(1).replace(/\D/g, '').slice(0, 12);
}
