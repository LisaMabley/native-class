# Shopping v1: ticked items stay in place, and items are removed with a button

Date: 2026-12-01
Plan: [001 Shopping list](../plans/001-shopping-list.md)
Partly replaced by: [Shopping list order: new items at the top, ticked items at the bottom](2026-12-01-shopping-list-order.md). Ticked items now move to the bottom. The remove button part still stands.

## Decision

Tapping a row ticks the item or unticks it. A ticked item keeps its place in the list and shows a checkmark and struck-through text. Each row has a visible remove button (a trash icon) that deletes the item straight away, with no confirmation.

## Context

v1 is limited to add, tick and remove. How ticking and removing look and feel is a product call. The user can overturn these defaults.

## Options considered

- Ticked items move to the bottom of the list: this is handy in a store, but rows that jump around while you tick them are easy to mis-tap. It can be added later.
- Remove by swiping the row: this needs gesture code (`react-native-gesture-handler` and Reanimated, both in Expo Go), and it is hard to discover and harder to reach with screen readers. It can be added on top of the button later.
- Ask for confirmation before removing: this adds a tap to a cheap action. An item that is removed by mistake is quick to add again.

## Why this option

This is the least behaviour that meets the brief. Every action can be seen and reached with a screen reader, and both rejected options can still be added later without undoing anything.
