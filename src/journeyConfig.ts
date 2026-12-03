export const journeyConfig = {
  cardWidth: 358,
  cardHeight: 458,
  cardSpacing: 840,
  spaceDepth: 4800,
  perspective: 1100,
  scrollScreensPerChapter: 1.8,
  cameraSpeed: 1,
  smoothingMs: 115,
  rotationDeg: 7,
  farOpacity: 0.15,
  nearOpacity: 1,
  parallaxPx: 10,
  readingWindow: 0.24,
} as const;

export const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

// Each chapter has a slow reading interval and a continuous transition to the next.
export function cameraPosition(progress: number) {
  const chapter = Math.floor(progress);
  const fraction = progress - chapter;
  const edge = journeyConfig.readingWindow;
  if (fraction < edge) return chapter + fraction * 0.15;
  if (fraction > 1 - edge) return chapter + 1 - (1 - fraction) * 0.15;
  const t = (fraction - edge) / (1 - 2 * edge);
  const eased = t * t * (3 - 2 * t);
  return chapter + edge * 0.15 + eased * (1 - 2 * edge * 0.15);
}
