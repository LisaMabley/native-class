# Progress sphere on web: a plain circle for now

Date: 2026-12-01
Replaced by: [Skia on web: load CanvasKit, then import the Skia components](2026-12-01-skia-on-web-with-canvaskit.md).

## Decision

On iOS and Android the progress sphere draws its liquid with a Skia shader. On web it shows the plain circle, the same one that native shows when the shader does not compile, with the same accessibility label. This is done with a `liquid-sphere.web.tsx` file that does not import Skia.

## Context

`@shopify/react-native-skia` 2.14.0 is included in Expo Go on SDK 58 (https://docs.expo.dev/versions/v58.0.0/sdk/skia/), so the native app needs no development build. On web, the same page says Skia needs CanvasKit to be loaded first. That means a WASM file to serve and a change to how the app starts. The phone is the target. Web is not.

## Options considered

- Load CanvasKit on web (`LoadSkiaWeb` before the app renders, and the WASM file in `public/`): the web app would get the full sphere. But it would add about 7 MB of WASM to download, plus startup code, for a platform nobody uses yet.
- Leave web as it is: importing Skia without CanvasKit would crash the web build.

## Why this option

It keeps the web build working at no cost, and the fallback circle already exists. Loading CanvasKit can come later, if the web app starts to matter.
