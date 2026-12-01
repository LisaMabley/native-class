# No way to delete a household in the app

Date: 2026-12-01
Plan: [004 Share the shopping list with the household](../plans/004-household-sharing.md)

## Decision

The app has no "Delete household data" button, and Convex has no public function to delete a household. A household is deleted only when its last device leaves it by joining another household (see [Delete a household when its last device leaves it](2026-12-01-delete-household-when-last-device-leaves.md)). If a household is gone for any reason, a device that holds its key starts a new, empty household on its own.

## Context

The first draft of plan 004 had a delete button in Settings. The user dropped it: the app is for one family, and if they stop using it, they will delete the data themselves.

## Options considered

- A delete button that removes the household and its items, and forgets the key on the device. Other devices would then start new households. It lost because nobody in the family needs it, and it would be one more public function that can change data.

## Why this option

It is the user's call. Less code, and no function exposed that can wipe a list. The data can still be removed from the Convex dashboard.
