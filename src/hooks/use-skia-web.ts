import { LoadSkiaWeb } from '@shopify/react-native-skia/lib/module/web';
import { useEffect, useState } from 'react';

let canvasKit: Promise<void> | undefined;

/**
 * Loads CanvasKit once for the whole app. `canvaskit.wasm` is copied into
 * `public/` by the `postinstall` script, and `public/` is served from the site root.
 */
function loadCanvasKit(): Promise<void> {
  canvasKit ??= LoadSkiaWeb({ locateFile: (file: string) => `/${file}` });
  return canvasKit;
}

/**
 * Web only. Skia reads CanvasKit when it is first imported, so a module that
 * uses Skia must be imported after CanvasKit has loaded. Returns that module
 * once it is ready, and null until then (and on the server, where effects do not run).
 *
 * Pass a function defined outside the component, so the effect runs once.
 */
export function useSkiaWebModule<T>(load: () => Promise<T>): T | null {
  const [module, setModule] = useState<T | null>(null);

  useEffect(() => {
    let mounted = true;
    loadCanvasKit()
      .then(load)
      .then((loaded) => {
        if (mounted) setModule(() => loaded);
      })
      .catch((error: unknown) => console.warn('Could not load Skia on web', error));
    return () => {
      mounted = false;
    };
  }, [load]);

  return module;
}
