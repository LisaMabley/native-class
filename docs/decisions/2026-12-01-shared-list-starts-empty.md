# The shared list starts empty

Date: 2026-12-01
Plan: [004 Share the shopping list with the household](../plans/004-household-sharing.md)

## Decision

When the app moves to the shared list, the items that were saved on the phone are not imported. The shared list starts empty, and the old local data goes away along with `expo-sqlite`.

## Context

Plan 001 kept the list on the phone. Moving to Convex raises the question of what to do with the items already there.

## Options considered

- Import the phone's items into the new household on the first launch: this is extra code that runs only once. On a phone that joins someone else's household, it would also mix two lists.

## Why this option

It is the user's call. The list holds a few items at most, and they are quick to type again.
