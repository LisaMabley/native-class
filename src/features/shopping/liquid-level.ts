export const SPHERE_SIZE = 140;
const MIN_LEVEL = 0.01;

/** The fill height, 0..1: a thin layer when nothing is ticked off, full when everything is. */
export function fillLevel(ticked: number, total: number): number {
  if (total === 0) return MIN_LEVEL;
  return MIN_LEVEL + (1 - MIN_LEVEL) * (ticked / total);
}

/** What a screen reader says for the sphere, e.g. "2 of 5 ticked off". */
export function sphereLabel(ticked: number, total: number): string {
  return `${ticked} of ${total} ticked off`;
}
