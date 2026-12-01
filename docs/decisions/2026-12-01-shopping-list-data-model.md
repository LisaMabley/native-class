# Save the shopping list as one versioned JSON value

Date: 2026-12-01
Plan: [001 Shopping list](../plans/001-shopping-list.md)
Replaced by: [Keep the shopping list in Convex, and the household ID in AsyncStorage](2026-12-01-shared-list-in-convex.md).
Partly replaced by: [Shopping list order: new items at the top, ticked items at the bottom](2026-12-01-shopping-list-order.md). The display order is now worked out from `done` and `createdAt`. The stored format is unchanged.

## Decision

The whole list is saved as one JSON array under the key `shopping-list:v1`, and it is written again after every change. Each item has an `id` (made on the phone), a `name` (trimmed, never empty), a `done` flag, and a `createdAt` time. Items are shown in the order they were added. A value that cannot be read loads as an empty list.

## Context

v1 needs add, tick and remove, with the list saved between launches. The list is small, a few dozen items at most.

## Options considered

- One key per item, plus a key that holds the order: this means more reads and writes, and the items and the order can get out of step if the app is closed between two writes.
- A SQL table: this needs a schema and migrations, and v1 has no queries that need them. It is the way forward when the list needs sharing, history or search.

## Why this option

Rewriting one small value is fast, and the change is made in one write, so it cannot be half saved. The `v1` in the key lets a later version notice the old format and migrate it. Because all storage code is kept in one module, `src/features/shopping/`, a move to SQL tables later changes only that module.
