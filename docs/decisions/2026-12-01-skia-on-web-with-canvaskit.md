# Skia on web: load CanvasKit, then import the Skia components

Date: 2026-12-01
Replaces: [Progress sphere on web: a plain circle for now](2026-12-01-progress-sphere-web-fallback.md)

## Decision

The web app shows the same liquid sphere and confetti as the phone. `canvaskit.wasm` is copied into `public/` by a `postinstall` script (`setup-skia-web public`) and is not committed. On web, `useSkiaWebModule` (`src/hooks/use-skia-web.ts`) calls `LoadSkiaWeb` in an effect, then imports `liquid-sphere-canvas.tsx` or `confetti-canvas.tsx`. Until that is done, the sphere is the plain circle and there is no confetti. iOS and Android import the same files directly.

## Context

The app now has to work on the web as well. In `@shopify/react-native-skia` 2.14.0, `Skia.web.js` reads `global.CanvasKit` as soon as it is imported, so any file that imports Skia must load after CanvasKit. The app uses server rendering (`web.output: "server"`), so CanvasKit must not load on the server. The Skia web guide that the SDK 58 Skia page links to returned 404, so this follows the package's own `setup-skia-web` script and `LoadSkiaWeb`/`WithSkiaWeb` code.

## Options considered

- `WithSkiaWeb` from Skia: it does the same with `React.lazy`, but `lazy` also runs during server rendering, where it would try to load the WASM in Node.
- Load CanvasKit before the whole app starts (a custom entry that waits on `LoadSkiaWeb`): every web page would wait for 8 MB of WASM before anything shows, even Settings and Ideas.
- Commit `public/canvaskit.wasm`: it needs no install step, but it adds 8 MB to git, and it goes stale when Skia is upgraded.
- Keep the plain circle on web: the web would have no sphere and no confetti.

## Why this option

Loading in an effect never runs on the server. Only the Shopping screen waits for CanvasKit, and it shows the plain circle in the meantime. `postinstall` keeps the WASM in step with the installed Skia version.
