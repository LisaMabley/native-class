import { useSkiaWebModule } from '@/hooks/use-skia-web';

type Props = {
  completions: number;
};

const loadCanvas = () => import('./confetti-canvas');

/** The same Skia confetti as on the phone, once CanvasKit has loaded. Nothing before that. */
export function Confetti(props: Props) {
  const canvas = useSkiaWebModule(loadCanvas);
  if (!canvas) return null;
  return <canvas.Confetti {...props} />;
}
