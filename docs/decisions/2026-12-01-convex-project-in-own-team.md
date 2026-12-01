# Use a Convex project in the user's own team

Date: 2026-12-01
Plan: [004 Share the shopping list with the household](../plans/004-household-sharing.md)

## Decision

The app uses the Convex project `maybelas` in the user's own team, `lisa-mabley`, with the dev deployment `diligent-mosquito-141`. `npx convex dev` is signed in to that account. The old settings for `cool-wildebeest-247` are commented out in `.env.local`, not deleted.

## Context

Expo's Convex integration (`eas integrations:convex:connect`) had created the project `native-class`, with the deployment `cool-wildebeest-247`, in a team called `lisamabley`. `npx convex dev` could deploy to it with the `CONVEX_DEPLOY_KEY` in `.env.local`. But none of the user's Convex accounts (Google, GitHub, and a new one) could see it. `eas integrations:convex:team:invite` added the user to a different team. `eas integrations:convex:dashboard` and the deployment's dashboard link both gave a 404.

## Options considered

- Keep the hidden project, and ask Expo support for access: the app works either way, but there is no dashboard to look at the data until support fixes it, and nobody knows how long that takes.

## Why this option

Nothing was stored in Convex yet, so moving cost nothing. Every account can now see the data in its own dashboard. The only loose end is that Expo's integration also set the old `EXPO_PUBLIC_CONVEX_URL` in the EAS environments. That matters only for EAS builds, so it is fixed before the first one.
