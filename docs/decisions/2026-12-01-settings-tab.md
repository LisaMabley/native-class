# Settings is a tab

Date: 2026-12-01
Plan: [004 Share the shopping list with the household](../plans/004-household-sharing.md)

## Decision

Settings, with the invite code and Join, is a tab of its own, the last one in the native tab bar.

## Context

The invite code and Join apply to the whole app, not to one feature. [One tab per household feature](2026-12-01-navigation-tab-per-feature.md) did not say where app settings go.

## Options considered

- A gear button on Shopping that opens a modal: this needs a Stack around the tabs in the root layout, which changes the navigation structure. The other features could not reach it either.
- Put the code inside the Shopping screen: it crowds the screen that people use in a hurry, and it would be in the wrong place once other features share the household.

## Why this option

`NativeTabs` is already set up, and one more trigger is the smallest change. It is easy to find, and it can be moved to a "More" tab later along with the features.
