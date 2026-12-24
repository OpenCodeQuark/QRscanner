// null means picker cancellation; an array contains decoded QR values.
export function interpretGalleryScan(result) {
  if (result === null) return {status: 'cancelled'};
  if (!Array.isArray(result)) throw new Error('Invalid gallery scan result');
  const values = [...new Set(result.filter(value => typeof value === 'string' && value.trim()))];
  if (!values.length) return {status: 'not-found'};
  if (values.length > 1) return {status: 'multiple'};
  return {status: 'success', value: values[0]};
}
