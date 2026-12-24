// VisionCamera zoom uses the device's own scale, with neutralZoom as 1x.
export function getZoomBounds(device) {
  const min = Number.isFinite(device?.minZoom) && device.minZoom > 0 ? device.minZoom : 1;
  const max = Number.isFinite(device?.maxZoom) && device.maxZoom >= min ? device.maxZoom : min;
  const neutral = Math.max(min, Math.min(max, Number.isFinite(device?.neutralZoom) ? device.neutralZoom : 1));
  return {min, max: Math.min(max, neutral * 8), neutral};
}

export function clampZoom(value, bounds) {
  return Math.max(bounds.min, Math.min(bounds.max, Number.isFinite(value) ? value : bounds.neutral));
}

export function stepZoom(value, direction, bounds) {
  return clampZoom(clampZoom(value, bounds) * (direction > 0 ? 1.25 : 0.8), bounds);
}
