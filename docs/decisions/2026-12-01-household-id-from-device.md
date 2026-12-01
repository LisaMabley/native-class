# The device makes the household ID with expo-crypto

Date: 2026-12-01
Plan: [004 Share the shopping list with the household](../plans/004-household-sharing.md)

## Decision

The household ID is 32 random bytes, made on the device with `expo-crypto` and saved as the household's `key` field. Convex looks households up by this key, and never hands out its own document IDs. Every public function that reads or changes household data takes the key, and stops if no household has it.

## Context

There is no sign-in, so the household ID is what keeps a household's list private. It must be impossible to guess.

## Options considered

- Use the Convex document ID: the Convex docs say it is unguessable only if it is never shown to any other client. It is also visible in the dashboard and in logs, and its format is not documented as random.
- Make the key in a Convex mutation: inside mutations `Math.random()` is a seeded generator, and the docs do not say whether `crypto.getRandomValues` is cryptographically secure there (https://docs.convex.dev/functions/runtimes).
- Make the key in a Convex action: this may well be secure, but the docs do not say so either. It also adds a second call to create a household.

## Why this option

`expo-crypto` gives cryptographically secure random bytes on the device. Convex's best practices accept an unguessable argument for access checks (https://docs.convex.dev/understanding/best-practices). A key chosen by a client can only create that client's own household, and `create` refuses a key that is already in use.
