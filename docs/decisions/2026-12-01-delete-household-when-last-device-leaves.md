# Delete a household when its last device leaves it

Date: 2026-12-01
Plan: [004 Share the shopping list with the household](../plans/004-household-sharing.md)

## Decision

Each household counts the devices that use it, in `memberCount`. It is set to 1 when the household is created, and `households.join` adds 1 to the household joined and takes 1 from the household left. When the count of the household left reaches 0, the same mutation deletes that household's items and then the household.

## Context

Every device creates a household on its first launch, so every device that joins someone else's household leaves an unused one behind. The user asked for these old, unused households to be deleted. With no sign-in, Convex does not know which devices still hold a household's key.

## Options considered

- Delete the household left on every join: this would wipe a list that another device still uses, for example when one of two people moves to a new household.
- Delete households that nobody has opened for a set time, with a scheduled cron job and a `lastSeenAt` field: this also catches households lost to a reinstall. But it writes on every launch, adds a cron job, and could wipe a real family's list after a long break, such as a holiday.
- Keep a table of devices: this gives the same answer as a count, but adds a device ID and a second table, and nothing else needs them yet.

## Why this option

A count is one field and one more write in a mutation that already runs. Each change is made in one transaction, so it cannot be half done. When it goes wrong, it errs on the safe side. A device that loses its key never takes 1 off, so its household is kept, never deleted too early. The handful of households lost to reinstalls can be removed in the dashboard. Joining needs the old household's secret key, so nobody else can trigger a delete.
