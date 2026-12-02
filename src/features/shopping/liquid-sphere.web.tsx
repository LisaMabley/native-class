import { StyleSheet, View } from 'react-native';

import { useSkiaWebModule } from '@/hooks/use-skia-web';
import { useTheme } from '@/hooks/use-theme';

import { SPHERE_SIZE, sphereLabel } from './liquid-level';

type Props = {
  ticked: number;
  total: number;
  completions: number;
};

const loadCanvas = () => import('./liquid-sphere-canvas');

/**
 * The same Skia sphere as on the phone, once CanvasKit has loaded. Until then
 * (and in the server-rendered page) it shows the plain circle.
 */
export function LiquidSphere(props: Props) {
  const theme = useTheme();
  const canvas = useSkiaWebModule(loadCanvas);

  if (canvas) return <canvas.LiquidSphere {...props} />;

  return (
    <View
      accessible
      accessibilityLabel={sphereLabel(props.ticked, props.total)}
      style={[styles.sphere, { backgroundColor: theme.backgroundElement }]}
    />
  );
}

const styles = StyleSheet.create({
  sphere: {
    width: SPHERE_SIZE,
    height: SPHERE_SIZE,
    borderRadius: SPHERE_SIZE / 2,
    alignSelf: 'center',
  },
});
