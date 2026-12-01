import { Skia, type SkRuntimeEffect } from '@shopify/react-native-skia';

/**
 * Liquid inside a circle, in SkSL. Coordinates are the canvas's local pixels,
 * y pointing down. Output is premultiplied, as Skia expects.
 *
 * Uniforms:
 * - uSize: canvas width and height in points
 * - uTime: seconds, drives the waves (frozen under reduce motion)
 * - uBubbleTime: seconds, drives the bubbles; runs faster for a moment when the list is done
 * - uLevel: 0..1 fill height (a spring may overshoot a little; it is clamped here)
 * - uLiquid, uLiquidLight: RGBA colors from the app theme
 */
const SKSL = `
uniform float2 uSize;
uniform float uTime;
uniform float uBubbleTime;
uniform float uLevel;
uniform float4 uLiquid;
uniform float4 uLiquidLight;

const float TAU = 6.2831853;
const int BUBBLES = 7;

float hash(float n) {
  return fract(sin(n * 12.9898) * 43758.5453);
}

// Height of the surface, as a y in 0..1 (0 = top), at x in 0..1.
float frontWave(float x, float base, float amp) {
  return base
    + amp * sin(x * TAU * 1.1 + uTime * 1.3)
    + amp * 0.45 * sin(x * TAU * 2.3 - uTime * 0.9);
}

float backWave(float x, float base, float amp) {
  return base - amp * 0.7
    + amp * sin(x * TAU * 0.8 - uTime * 1.0 + 1.7)
    + amp * 0.35 * sin(x * TAU * 1.9 + uTime * 0.6);
}

half4 main(float2 pos) {
  float2 uv = pos / uSize;
  float level = clamp(uLevel, 0.0, 1.0);
  float base = 1.0 - level;

  // Calm the waves near empty and near full, so a thin layer always shows
  // and a full sphere is really full.
  float amp = 0.03 * smoothstep(0.0, 0.08, level) * (1.0 - smoothstep(0.9, 1.0, level));
  float aa = 1.5 / uSize.y;

  float front = frontWave(uv.x, base, amp);
  float back = backWave(uv.x, base, amp);

  float backMask = smoothstep(back - aa, back + aa, uv.y);
  float frontMask = smoothstep(front - aa, front + aa, uv.y);

  // Back wave: lighter and partly see-through.
  float backAlpha = backMask * 0.55;
  float4 color = float4(uLiquidLight.rgb * backAlpha, backAlpha);

  // Front liquid, with a soft glow just under the surface.
  float depth = max(uv.y - front, 0.0);
  float glow = exp(-depth * 14.0) * 0.55;
  float3 body = mix(uLiquid.rgb, uLiquidLight.rgb, glow);

  // Bubbles rise from the bottom to the surface and fade out as they reach it.
  float bubbles = 0.0;
  for (int i = 0; i < BUBBLES; i++) {
    float fi = float(i);
    float speed = 0.12 + 0.1 * hash(fi + 3.1);
    float t = fract(uBubbleTime * speed + hash(fi + 7.7));
    float bx = 0.3 + 0.4 * hash(fi + 1.3) + 0.015 * sin(uBubbleTime * 2.0 + fi * 1.7);
    float surface = frontWave(bx, base, amp);
    float by = mix(1.0, surface, t);
    float radius = (0.012 + 0.014 * hash(fi + 5.9));
    float d = length(uv - float2(bx, by));
    float disc = 1.0 - smoothstep(radius - aa, radius + aa, d);
    float fade = smoothstep(0.0, 0.15, t) * (1.0 - smoothstep(0.75, 1.0, t));
    bubbles += disc * fade * 0.6;
  }
  body = mix(body, uLiquidLight.rgb, clamp(bubbles, 0.0, 1.0));

  float4 front4 = float4(body * frontMask, frontMask);
  color = front4 + color * (1.0 - front4.a);
  return half4(color);
}
`;

function compile(): SkRuntimeEffect | null {
  try {
    const effect = Skia.RuntimeEffect.Make(SKSL);
    // Native throws with the error text; the web build returns null instead.
    if (effect === null) {
      console.error('Liquid sphere: the shader did not compile.');
    }
    return effect;
  } catch (error) {
    console.error('Liquid sphere: the shader did not compile.', error);
    return null;
  }
}

/** Compiled once, the first time the sphere is drawn. */
let cached: SkRuntimeEffect | null | undefined;

export function getLiquidEffect(): SkRuntimeEffect | null {
  if (cached === undefined) cached = compile();
  return cached;
}
