import { Canvas, Circle, Shader, Skia } from '@shopify/react-native-skia';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import {
  Easing,
  useDerivedValue,
  useFrameCallback,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { useTheme } from '@/hooks/use-theme';

import { fillLevel, SPHERE_SIZE as SIZE, sphereLabel } from './liquid-level';
import { getLiquidEffect } from './liquid-shader';

const LEVEL_SPRING = { duration: 400, dampingRatio: 0.8 } as const;
const EASE_OUT = Easing.bezier(0.23, 1, 0.32, 1);
/** How much faster the bubbles rise at the peak of the "all done" moment. */
const BUBBLE_BOOST = 4;

type Props = {
  ticked: number;
  total: number;
  /** How many times the last item has been ticked off. Each new value rushes the bubbles. */
  completions: number;
};

/** A sphere that fills with liquid as items are ticked off. No number on it: the label is for screen readers. */
export function LiquidSphere({ ticked, total, completions }: Props) {
  const theme = useTheme();
  const effect = getLiquidEffect();
  const label = sphereLabel(ticked, total);

  if (effect === null) {
    return (
      <View
        accessible
        accessibilityLabel={label}
        style={[styles.sphere, { backgroundColor: theme.backgroundElement }]}
      />
    );
  }

  return (
    <View accessible accessibilityLabel={label} style={styles.sphere}>
      <LiquidCanvas
        ticked={ticked}
        total={total}
        completions={completions}
        effect={effect}
        liquid={Array.from(Skia.Color(theme.liquid))}
        liquidLight={Array.from(Skia.Color(theme.liquidLight))}
        glass={theme.backgroundElement}
      />
    </View>
  );
}

type CanvasProps = Props & {
  effect: NonNullable<ReturnType<typeof getLiquidEffect>>;
  liquid: number[];
  liquidLight: number[];
  glass: string;
};

function LiquidCanvas({ ticked, total, completions, effect, liquid, liquidLight, glass }: CanvasProps) {
  const reducedMotion = useReducedMotion();
  const target = fillLevel(ticked, total);

  const level = useSharedValue(target);
  const time = useSharedValue(0);
  const bubbleTime = useSharedValue(0);
  const boost = useSharedValue(0);

  // Waves and bubbles run on the UI thread; React never re-renders per frame.
  const clock = useFrameCallback((frame) => {
    const dt = (frame.timeSincePreviousFrame ?? 0) / 1000;
    time.set(time.get() + dt);
    bubbleTime.set(bubbleTime.get() + dt * (1 + BUBBLE_BOOST * boost.get()));
  }, false);

  useEffect(() => {
    clock.setActive(!reducedMotion);
  }, [clock, reducedMotion]);

  useEffect(() => {
    level.set(reducedMotion ? target : withSpring(target, LEVEL_SPRING));
  }, [level, target, reducedMotion]);

  // When the last item gets ticked off, the bubbles rise faster for a moment,
  // on the same tap that plays the confetti.
  useEffect(() => {
    if (completions === 0) return;
    boost.set(
      withSequence(
        withTiming(1, { duration: 150, easing: EASE_OUT }),
        withTiming(0, { duration: 1800, easing: EASE_OUT }),
      ),
    );
  }, [completions, boost]);

  const uniforms = useDerivedValue(() => ({
    uSize: [SIZE, SIZE],
    uTime: time.get(),
    uBubbleTime: bubbleTime.get(),
    uLevel: level.get(),
    uLiquid: liquid,
    uLiquidLight: liquidLight,
  }));

  return (
    <Canvas style={styles.canvas}>
      <Circle cx={SIZE / 2} cy={SIZE / 2} r={SIZE / 2} color={glass} />
      {/* Drawing the liquid as a circle clips the waves, glow and bubbles to it. */}
      <Circle cx={SIZE / 2} cy={SIZE / 2} r={SIZE / 2}>
        <Shader source={effect} uniforms={uniforms} />
      </Circle>
    </Canvas>
  );
}

const styles = StyleSheet.create({
  sphere: {
    width: SIZE,
    height: SIZE,
    borderRadius: SIZE / 2,
    alignSelf: 'center',
  },
  canvas: {
    width: SIZE,
    height: SIZE,
  },
});
