This app is a home superapp: it starts as a shopping list and grows into everything a household needs.

This is an Expo/React Native mobile application. Prioritize mobile-first patterns, performance, and cross-platform compatibility.

## Expo has changed — do not trust your training data

Expo ships breaking changes every SDK release. APIs you remember are likely renamed, moved, or removed. Before writing any code that touches an Expo, EAS, or React Native API:

1. Read the major version of the `expo` package in `package.json`.
2. Fetch the matching versioned docs: `https://docs.expo.dev/versions/v<major>.0.0/`
3. For anything else, fetch https://docs.expo.dev/llms.txt — an index of all Expo docs with corrections to common LLM misconceptions. Follow its links to the specific page you need; never answer from memory.

## Commands

Use `bunx` instead of `npx` if the project uses bun (`bun.lock` present).

```bash
npx expo install <package>  # ALWAYS use instead of npm/yarn/pnpm/bun add — resolves SDK-compatible versions
npx expo start              # start the dev server (the user runs this — see Rules)
npx expo lint               # lint
npx tsc --noEmit            # typecheck
npx expo-doctor             # diagnose dependency and config issues
npx expo install --fix      # fix incompatible package versions
```

Run lint and typecheck before declaring any task done.

## Navigation & Routing

- Use **Expo Router** for all navigation. Routes live in `src/app/` — every file there is a screen, `_layout.tsx` files define navigators. Keep non-route code (components, hooks, utils) outside `src/app/`.
- Import `Link`, `router`, and `useLocalSearchParams` from `expo-router`.
- Docs: https://docs.expo.dev/router/introduction.md

## Building with EAS

Use EAS to build, sign, and submit the app in the cloud (`eas build`, `eas submit`) and to ship over-the-air updates (`eas update`) — no local Xcode or Android Studio required. Run EAS CLI as `bunx eas-cli <command>` in Bun projects, or `npx eas-cli@latest <command>` otherwise; substitute that for bare `eas` in docs examples.
Docs: https://docs.expo.dev/eas/index.md

## Deploying

Deploying means exporting only the API routes (the `+api.ts` files in `src/app/`) and uploading them to Expo Hosting. In production they run at https://maybelas.expo.app.

```bash
npx expo export --platform web --api-only                  # export only the API routes
npx eas-cli@latest deploy --prod --environment production  # upload them to Expo Hosting
```

`--environment production` gives the API routes the environment variables from the `production` environment on EAS.

For now we never deploy the web side of the app. We deploy only the API routes.

## Rules

- If `ios/` and `android/` directories do not exist, they are generated (Continuous Native Generation). Never create or edit them by hand — configure native behavior in `app.json` and config plugins.
- Expo Go only includes its bundled native modules. After adding a library with native code, the app needs a development build: `npx expo run:ios|android` locally, or `eas build --profile development`.
- Prefer recommended Expo modules over third-party libraries, and check your available skills before adding dependencies. Docs: https://docs.expo.dev/versions/latest/index.md
- After a UI change, check it with agent-device on the Android emulator, in Expo Go. Do this without asking. If the emulator or Expo Go is not running, ask me instead of starting it.
- The app runs on iOS, Android, and the web. After a change, also check the web version with `agent-device --platform web`, at the address my dev server prints (usually http://localhost:8081).
- When a step needs a check on the phone, stop and ask me to do it, and say exactly what to look for. Do not start a simulator or emulator unless I ask.
- Do not start the dev server (`npx expo start`) unless I ask. I run it myself in my own terminal so I can scan the QR code.
- Never run `eas env:pull`: it replaces `.env.local` and removes the Convex settings.
- Do not run `npx convex dev` or `npx convex deploy`. I run `npx convex dev` in my own terminal, and it pushes the Convex functions when they change.
- Commit after each plan step whose checks pass.
- Record each decision with real options in `docs/decisions/`, in the format that the app-plan skill uses.

## Conventions

_To be filled in as we go._

<!-- convex-ai-start -->

This project uses [Convex](https://convex.dev) as its backend.

When working on Convex code, **always read
`convex/_generated/ai/guidelines.md` first** for important guidelines on
how to correctly use Convex APIs and patterns. The file contains rules that
override what you may have learned about Convex from training data.

Convex agent skills for common tasks can be installed by running
`npx convex ai-files install`.

<!-- convex-ai-end -->
