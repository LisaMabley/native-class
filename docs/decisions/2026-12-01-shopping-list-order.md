# Shopping list order: new items at the top, ticked items at the bottom

Date: 2026-12-01
Plan: [001 Shopping list](../plans/001-shopping-list.md)
Replaces: the "ticked items keep their place" part of [Shopping v1: ticked items stay in place, and items are removed with a button](2026-12-01-shopping-v1-interactions.md), and the "shown in the order they were added" line of [Save the shopping list as one versioned JSON value](2026-12-01-shopping-list-data-model.md).

## Decision

The list shows the unticked items first, newest at the top, and then the ticked items, also newest first. A new item appears at the very top. Ticking an item moves it down into the ticked group. Unticking it moves it back up to its place among the unticked items, which depends on when it was added. The move is animated, so the eye can follow the row.

## Context

The user made this product call after the first plan was written. In a store, the items still to buy belong at the top, and the item just added is the one most likely to be checked or fixed.

## Options considered

- Ticked items keep their place (the earlier decision): the user rejected it, because the items still to buy get mixed in with the bought ones.
- The ticked group with the most recently ticked item first: this needs an extra `tickedAt` field and gains little. It can be added later.
- Ticked items hidden or collapsed: this is more than v1 needs, and it makes it harder to untick a mistake.

## Why this option

It is the user's call. The order is worked out from the `done` and `createdAt` fields that are already stored, so the stored data and the key `shopping-list:v1` stay as they are. Animating the move deals with the old worry that rows jump under the user's thumb. Reanimated's layout transitions are in Expo Go.
