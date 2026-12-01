# The app reaches API routes through the expo-router origin

Date: 2026-12-01
Plan: [002 Idea jar](../plans/002-idea-jar.md)

## Decision

The app calls API routes with relative URLs, such as `fetch('/api/ideas')`. `app.json` sets the `origin` option of the `expo-router` plugin to `https://maybelas.expo.app`.

## Context

The app on the phone must reach the route both from the dev server and from the expo.app deployment.

## Options considered

- An `EXPO_PUBLIC_API_URL` variable: it needs its own setting for each environment, and it duplicates what Expo Router already does.
- `EXPO_UNSTABLE_DEPLOY_SERVER=1`: it is alpha, it only works in EAS builds, and it does not help in Expo Go.

## Why this option

The docs say relative fetches "automatically fetch relative to the dev server origin in development", and in production they use `origin`. The runtime reads `origin` from the manifest (`node_modules/@expo/metro-runtime/src/location/install.native.ts`), so Expo Go uses it without a rebuild. Source: https://docs.expo.dev/router/web/api-routes.md
