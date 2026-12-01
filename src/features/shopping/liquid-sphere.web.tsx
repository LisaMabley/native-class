import { StyleSheet, View } from 'react-native';

import { useTheme } from '@/hooks/use-theme';

import { SPHERE_SIZE, sphereLabel } from './liquid-level';

type Props = {
  ticked: number;
  total: number;
  /** Unused on web; there are no bubbles to rush. */
  completions: number;
};

/**
 * Web shows the plain circle. Skia on web needs CanvasKit loaded before the
 * first import, which this app does not set up yet.
 */
export function LiquidSphere({ ticked, total }: Props) {
  const theme = useTheme();

  return (
    <View
      accessible
      accessibilityLabel={sphereLabel(ticked, total)}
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
