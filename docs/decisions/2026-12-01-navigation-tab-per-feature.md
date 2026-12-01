# One tab per household feature, starting with Shopping

Date: 2026-12-01
Plan: [001 Shopping list](../plans/001-shopping-list.md)

## Decision

The app keeps the starter's native tab bar (`NativeTabs` from `expo-router`). Each household feature gets its own tab. Shopping is the first tab and, in v1, the only one. The starter's Home and Explore content is removed.

## Context

The app will grow into a home superapp, so the place where features live is a navigation structure that is hard to change later. The starter template ships with Home and Explore tabs that have nothing to do with the app.

## Options considered

- One home screen with a tile for each feature, and stack navigation into each one: this scales past five features, but it adds a tap before every use, and the shopping list is something people open in a hurry.
- A single screen with no tab bar until a second feature exists: this means less now, but the navigation would have to change when feature two arrives.
- Keep the starter's Home tab next to Shopping: Home would be an empty screen with no job to do.

## Why this option

A native tab bar is already set up and runs in Expo Go. One tab per feature gives one-tap access, and it suits the next few features. If the app grows past about five features, a new decision can switch to a "More" tab or to a home screen with tiles.
