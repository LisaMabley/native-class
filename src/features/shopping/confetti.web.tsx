type Props = {
  completions: number;
};

/**
 * No confetti on web: Skia there needs CanvasKit loaded first, which the app
 * does not set up yet. See docs/decisions/2026-12-01-progress-sphere-web-fallback.md.
 */
export function Confetti(_props: Props) {
  return null;
}
