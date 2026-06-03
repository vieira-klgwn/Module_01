// ============================================================================
// RWANDA PHONE VALIDATION — shared regex used by DTOs and services
// Format: +2507XXXXXXXX where prefix is 78, 79, 72, or 73 + 7 digits
// ============================================================================
export const RWANDA_PHONE_REGEX = /^\+250(78|79|72|73)\d{7}$/;

export const RWANDA_PHONE_MESSAGE =
  'Phone must be a valid Rwanda number: +250 followed by 78, 79, 72, or 73 and 7 digits (e.g. +250788600099)';

export function isValidRwandaPhone(value: string): boolean {
  return RWANDA_PHONE_REGEX.test(value);
}
