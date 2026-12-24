/**
 * Normalize UPI payment URIs without double-encoding already-escaped values.
 * Only query values are encoded; the upi://pay scheme and parameter keys stay intact.
 * Never initiate a payment automatically after scanning.
 */
export function normalizeUpiUri(input) {
  if (typeof input !== 'string') return null;
  const uri = input.trim();
  if (!/^upi:\/\/pay\?/i.test(uri)) return null;
  const query = uri.slice(uri.indexOf('?') + 1);
  if (!query) return null;
  // A scanned QR may contain unescaped '&' inside a note. Treat segments
  // without a key=value pair as a continuation of the preceding value.
  const parts = [];
  for (const piece of query.split('&')) {
    if (piece.includes('=')) {
      parts.push(piece);
    } else if (parts.length && piece.trim()) {
      parts[parts.length - 1] += '&' + piece;
    } else if (piece.trim()) {
      return null;
    }
  }
  const normalized = [];
  const seenKeys = new Set();
  let payee = '';
  for (const part of parts) {
    if (!part) continue;
    const separator = part.indexOf('=');
    if (separator <= 0) return null;
    const key = part.slice(0, separator);
    if (!/^[a-z][a-z0-9]*$/i.test(key)) return null;
    const canonicalKey = key.toLowerCase();
    // Duplicate payment parameters can make the review disagree with the
    // receiving app's interpretation. Treat ambiguous links as invalid.
    if (seenKeys.has(canonicalKey)) return null;
    seenKeys.add(canonicalKey);
    const rawValue = part.slice(separator + 1);
    let decoded;
    try {
      // Keep literal + for payment values; convert raw spaces to %20.
      decoded = decodeURIComponent(rawValue);
    } catch (_) {
      decoded = rawValue;
    }
    if (key.toLowerCase() === 'pa') payee = decoded;
    normalized.push(key + '=' + encodeURIComponent(decoded));
  }
  if (!payee || !/^[^\s@&?]+@[^\s@&?]+$/.test(payee)) return null;
  return 'upi://pay?' + normalized.join('&');
}

/** Display-only summary; no account verification is performed. */
export function getUpiSummary(input) {
  const normalized = normalizeUpiUri(input);
  if (!normalized) return null;
  const params = {};
  for (const field of normalized.slice('upi://pay?'.length).split('&')) {
    const index = field.indexOf('=');
    if (index < 0) continue;
    const key = field.slice(0, index).toLowerCase();
    if (['pa', 'pn', 'am', 'cu'].includes(key)) {
      params[key] = decodeURIComponent(field.slice(index + 1));
    }
  }
  return {
    upiId: params.pa,
    payeeName: params.pn || '',
    amount: params.am || '',
    currency: params.cu || 'INR',
  };
}
