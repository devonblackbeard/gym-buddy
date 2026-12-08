import type { Unit } from "../../shared/types";

export const fmtWeight = (n: number) => String(Math.round(n * 100) / 100);

export const weightStep = (unit: Unit) => (unit === "kg" ? 2.5 : 5);

export const defaultWeight = (unit: Unit) => (unit === "kg" ? 20 : 45);

/** A weight expressed in another unit, rounded to the nearest 0.5. No weight stays no weight. */
export function convertWeight(weight: number | null, from: Unit, to: Unit): number | null {
  if (weight === null || from === to) return weight;
  const converted = to === "kg" ? weight / 2.20462 : weight * 2.20462;
  return Math.round(converted * 2) / 2;
}

export function haptic(ms = 10) {
  try {
    navigator.vibrate?.(ms);
  } catch {
    // unsupported (e.g. iOS Safari)
  }
}
