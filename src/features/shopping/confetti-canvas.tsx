import { Canvas, Group, Path, usePathValue, type SkPathBuilder } from '@shopify/react-native-skia';
import { useEffect, useEffectEvent, useState } from 'react';
import { Platform, StyleSheet, useWindowDimensions, View } from 'react-native';
import {
  Easing,
  useDerivedValue,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';

import { useTheme } from '@/hooks/use-theme';

const DURATION_MS = 2800;
const FADE_S = 0.7;
const PIECES_PER_COLOR = 30;
/** Air drag, per second. Higher stops the burst sooner. */
const DRAG = 1.8;
/** The speed pieces settle at as they fall, in points per second. */
const FALL_SPEED = 380;
/** On web the tab bar sits above the screen and pushes the sphere down this far (measured in the browser). */
const WEB_TAB_BAR_HEIGHT = 88;

type Piece = {
  x0: number;
  y0: number;
  vx: number;
  vy: number;
  halfW: number;
  halfH: number;
  angle: number;
  spin: number;
  flutter: number;
  phase: number;
  sway: number;
};

/** Small seeded random generator (mulberry32), so render stays pure. */
function random(seed: number) {
  let a = seed * 0x9e3779b9;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makePieces(seed: number, originX: number, originY: number): Piece[] {
  const rand = random(seed);
  return Array.from({ length: PIECES_PER_COLOR }, () => {
    // Fired upward in a fan, between 30° and 150° from the horizontal.
    const direction = Math.PI * (1.17 + 0.66 * rand());
    // Capped so the highest pieces peak near the top edge, not above it.
    const speed = 300 + 400 * rand();
    return {
      x0: originX + (rand() - 0.5) * 40,
      y0: originY + (rand() - 0.5) * 20,
      vx: Math.cos(direction) * speed,
      vy: Math.sin(direction) * speed,
      halfW: 3 + 2 * rand(),
      halfH: 5 + 3 * rand(),
      angle: rand() * Math.PI * 2,
      spin: (rand() - 0.5) * 12,
      flutter: 6 + 8 * rand(),
      phase: rand() * Math.PI * 2,
      sway: 10 + 20 * rand(),
    };
  });
}

/** Adds one piece of confetti at time t (seconds) to the path. */
function addPiece(builder: SkPathBuilder, p: Piece, t: number) {
  'worklet';
  const decay = (1 - Math.exp(-DRAG * t)) / DRAG;
  const x = p.x0 + p.vx * decay + p.sway * Math.sin(t * 3 + p.phase);
  const y = p.y0 + FALL_SPEED * t + (p.vy - FALL_SPEED) * decay;
  const angle = p.angle + p.spin * t;
  // Turning over in the air: the piece narrows and widens.
  const hw = p.halfW * Math.cos(t * p.flutter + p.phase);
  const hh = p.halfH;
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  builder.moveTo(x + c * -hw - s * -hh, y + s * -hw + c * -hh);
  builder.lineTo(x + c * hw - s * -hh, y + s * hw + c * -hh);
  builder.lineTo(x + c * hw - s * hh, y + s * hw + c * hh);
  builder.lineTo(x + c * -hw - s * hh, y + s * -hw + c * hh);
  builder.close();
}

type BurstProps = {
  seed: number;
  onDone: () => void;
};

function Burst({ seed, onDone }: BurstProps) {
  const theme = useTheme();
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();

  // Bursts from about where the sphere sits at the top of the screen.
  const originX = width / 2;
  const originY = insets.top + 110 + (Platform.OS === 'web' ? WEB_TAB_BAR_HEIGHT : 0);
  const blue = makePieces(seed * 3 + 1, originX, originY);
  const light = makePieces(seed * 3 + 2, originX, originY);
  const gray = makePieces(seed * 3 + 3, originX, originY);

  const time = useSharedValue(0);
  const finish = useEffectEvent(() => onDone());

  // Starts once per burst; the burst is keyed by its number.
  useEffect(() => {
    time.set(
      withTiming(DURATION_MS / 1000, { duration: DURATION_MS, easing: Easing.linear }, (finished) => {
        if (finished) scheduleOnRN(finish);
      }),
    );
  }, [time]);

  // One path per color, rebuilt on the UI thread each frame.
  const bluePath = usePathValue((builder) => {
    'worklet';
    for (const p of blue) addPiece(builder, p, time.get());
  });
  const lightPath = usePathValue((builder) => {
    'worklet';
    for (const p of light) addPiece(builder, p, time.get());
  });
  const grayPath = usePathValue((builder) => {
    'worklet';
    for (const p of gray) addPiece(builder, p, time.get());
  });

  const opacity = useDerivedValue(() => {
    const left = DURATION_MS / 1000 - time.get();
    return Math.min(1, left / FADE_S);
  });

  return (
    <Canvas style={StyleSheet.absoluteFill}>
      <Group opacity={opacity}>
        <Path path={bluePath} color={theme.liquid} />
        <Path path={lightPath} color={theme.liquidLight} />
        <Path path={grayPath} color={theme.textSecondary} />
      </Group>
    </Canvas>
  );
}

type Props = {
  /** How many times the last item has been ticked off. Each new value plays one burst. */
  completions: number;
};

/** Full-screen confetti over the list. Never takes taps, and is skipped under reduce motion. */
export function Confetti({ completions }: Props) {
  const reducedMotion = useReducedMotion();
  const [finished, setFinished] = useState(0);

  if (completions === 0 || finished === completions || reducedMotion) return null;

  return (
    <View style={styles.overlay} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Burst key={completions} seed={completions} onDone={() => setFinished(completions)} />
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFill,
    pointerEvents: 'none',
  },
});
