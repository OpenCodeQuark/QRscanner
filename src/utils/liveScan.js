// Preserve the exact decoded payload; ignore empty or invalid native values.
export function firstScannableValue(codes) {
  if (!Array.isArray(codes)) return null;
  return codes.find(code => typeof code?.value === 'string' && code.value.length > 0)?.value ?? null;
}
