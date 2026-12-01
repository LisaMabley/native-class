# Join with an invite code, limited per device and for all devices

Date: 2026-12-01
Plan: [004 Share the shopping list with the household](../plans/004-household-sharing.md)

## Decision

Each household has an 8-character invite code, made from 31 letters and digits that are hard to mix up, with no 0/O or 1/I/L. Codes ignore case and spaces. `households.join` uses `@convex-dev/rate-limiter`: 5 tries per 10 minutes for each device, keyed by the device's own household key, and 100 tries per hour for all devices together. `households.create` has a global limit as well, so that making new households to get fresh per-device tries does not help.

## Context

Anyone who has the code can join the household and get its secret key, so codes must not be guessable, even by a script. The user asked for per-device and global limits with the Convex rate limiter component.

## Options considered

- Use only the long key, and share it as a QR code or a link: this needs no limits, but it is hard to read aloud or type in. The user asked for a short code.
- Use only a per-device limit: a script can make new households to get new device keys without end.
- Use a 6-character code: about 8.9 × 10⁸ codes. At the global limit, the chance of a hit within a year is too high once there are many households.
- Key the limit to a separate device ID: no safer, because a client can make up any ID. The household key at least has to exist in Convex.

## Why this option

With 31^8 codes (about 8.5 × 10¹¹) and at most about 876,000 tries a year, the chance of a hit stays tiny. The trade-off: someone can use up the global limit and block real joins for an hour. That is accepted, because the list itself still works. Changes to the limits roll back if the mutation throws (https://github.com/get-convex/rate-limiter).
