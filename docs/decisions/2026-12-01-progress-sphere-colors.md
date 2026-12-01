# Progress sphere liquid: the splash-screen blue, as two new theme colors

Date: 2026-12-01

## Decision

The liquid in the progress sphere uses two new theme colors, `liquid` and `liquidLight`, in `src/constants/theme.ts`. In light mode `liquid` is `#208AEF`, the blue of the splash screen, and `liquidLight` is `#8CC8FF`. Dark mode uses a slightly brighter pair, `#2F95F5` and `#A6D4FF`. The shader gets them as uniforms, so they are not written into the shader.

## Context

The user asked for the shader to take two colors from the app. Until now the theme had only grays: text, background, and element colors. The only color in the app was the splash-screen blue.

## Options considered

- Use existing theme colors (`text` and `textSecondary`): the liquid would be black or white, and it would not read as liquid.
- A new palette made for the sphere, such as green for "done": this adds a color that has nothing to do with the rest of the app.
- Write the colors in the shader: the user asked for them to come from the app, and a theme change would then miss the sphere.

## Why this option

The splash blue is already the app's brand color, so the sphere matches the first thing the user sees. As named theme colors, the pair follows light and dark mode, and later features can use them too.
