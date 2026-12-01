# Keep the shopping list in Convex, and the household ID in AsyncStorage

Date: 2026-12-01
Plan: [004 Share the shopping list with the household](../plans/004-household-sharing.md)
Replaces: [Store app data with expo-sqlite's kv-store](2026-12-01-local-storage-expo-sqlite-kv-store.md) and [Save the shopping list as one versioned JSON value](2026-12-01-shopping-list-data-model.md).

## Decision

The shopping list lives in Convex, in an `items` table, with one row per item and a link to its household. The only thing saved on the phone is the household ID, in `@react-native-async-storage/async-storage`. `expo-sqlite` is removed.

## Context

Everyone in the household must see the same list, and see each change straight away. A list kept only on the phone cannot do that. The user asked for Convex and for AsyncStorage.

## Options considered

- Keep the list on the phone and sync it to Convex: two copies can disagree, and the app would need merge logic. Convex's live queries already give every device the same list.
- Keep the household ID in expo-sqlite's kv-store: it works, and it reads synchronously. But the user asked for AsyncStorage, and once the list moves out, the kv-store has nothing else to store.

## Why this option

`useQuery` re-renders when the data changes, on every device (https://docs.convex.dev/client/react). With one row per item, two people can change different items at the same time without overwriting each other. AsyncStorage is in Expo Go on SDK 58 (https://docs.expo.dev/versions/v58.0.0/sdk/async-storage/). Its async read is covered by keeping the splash screen up until the ID is loaded.
