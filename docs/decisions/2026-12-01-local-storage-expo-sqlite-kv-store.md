# Store app data with expo-sqlite's kv-store

Date: 2026-12-01
Plan: [001 Shopping list](../plans/001-shopping-list.md)
Replaced by: [Keep the shopping list in Convex, and the household ID in AsyncStorage](2026-12-01-shared-list-in-convex.md).

## Decision

Save app data on the phone with `expo-sqlite`, through its key-value store (`expo-sqlite/kv-store`). Later features that need queries can use SQL tables in the same package.

## Context

The shopping list must still be there after the app is closed and opened again, and it must run in Expo Go on SDK 58. This is the first storage choice for a superapp that will grow, so it is hard to undo.

## Options considered

- `@react-native-async-storage/async-storage`: it is in Expo Go and fits small app state, but it has only async reads, so the list would flash as empty at startup. It also cannot grow into queries for later features, and that would mean a second storage library.
- `expo-file-system` with a JSON file: it works, but the app would have to handle file paths, atomic writes, and errors that a store already handles.
- `expo-secure-store`: it is made for small secrets such as tokens. It has size limits and is the wrong tool for app data.
- `expo-sqlite` with SQL tables from the start: it is the most flexible, but a schema and migrations are too much for one list of items. It stays open for later, in the same package.
- The `localStorage` polyfill from `expo-sqlite`: it is the same store with a web-style API. The typed `Storage` import is clearer in native code.

## Why this option

The SDK 58 docs mark `expo-sqlite` as "Included in Expo Go" and describe its kv-store as "a drop-in replacement for `@react-native-async-storage/async-storage`", with sync calls (`getItemSync`, `setItemSync`) as well as async ones. One package covers both the simple key-value needs of now and the relational needs of later. Source: https://docs.expo.dev/versions/v58.0.0/sdk/sqlite/
