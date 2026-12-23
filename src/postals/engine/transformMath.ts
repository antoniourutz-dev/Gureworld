export interface RotationSnapResult {
  angle: number;
  snapped: boolean;
  snapTarget: number | null;
}

export const MAGNETIC_ROTATION_ANGLES = [-180, -135, -90, -45, 0, 45, 90, 135, 180];

/**
 * Normalizes any angle in degrees into the canonical (-180, 180] range.
 */
export function normalizeAngleDeg(deg: number): number {
  let a = deg % 360;
  if (a > 180) a -= 360;
  if (a <= -180) a += 360;
  return Object.is(a, -0) ? 0 : a;
}

/**
 * Computes pointer angle in degrees relative to an element's center (0° = straight down, matching Canva's bottom rotate handle, or general atan2 delta).
 */
export function computePointerAngleDeg(
  centerX: number,
  centerY: number,
  pointerX: number,
  pointerY: number
): number {
  return (Math.atan2(pointerY - centerY, pointerX - centerX) * 180) / Math.PI;
}

/**
 * Applies Canva-style magnetic snapping to a raw rotation angle:
 * - When `step15` (Shift) is true: snaps strictly to 15° increments.
 * - When `disableSnap` (Alt) is true: returns smooth rounded angle.
 * - Default: snaps magnetically within `toleranceDeg` (default 5°) to cardinal/diagonal angles (0°, ±45°, ±90°, ±135°, ±180°).
 */
export function snapRotationAngle(
  rawDeg: number,
  options?: { step15?: boolean; disableSnap?: boolean; toleranceDeg?: number }
): RotationSnapResult {
  const norm = normalizeAngleDeg(rawDeg);
  if (options?.step15) {
    const snappedAngle = normalizeAngleDeg(Math.round(norm / 15) * 15);
    return { angle: snappedAngle, snapped: true, snapTarget: snappedAngle };
  }
  if (options?.disableSnap) {
    return { angle: Math.round(norm), snapped: false, snapTarget: null };
  }

  const tol = options?.toleranceDeg ?? 5;
  for (const target of MAGNETIC_ROTATION_ANGLES) {
    const diff = Math.abs(norm - target);
    if (diff <= tol) {
      return {
        angle: target === -180 ? 180 : target,
        snapped: true,
        snapTarget: target === -180 ? 180 : target,
      };
    }
  }
  return { angle: Math.round(norm), snapped: false, snapTarget: null };
}

/**
 * Rotates an angle by a fixed delta (e.g., -90, -15, +15, +90) and normalizes to (-180, 180].
 */
export function rotateByStep(currentDeg: number, deltaDeg: number): number {
  return Math.round(normalizeAngleDeg(currentDeg + deltaDeg));
}
