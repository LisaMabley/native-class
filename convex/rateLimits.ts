import { HOUR, MINUTE, RateLimiter } from '@convex-dev/rate-limiter';

import { components } from './_generated/api';

/**
 * Limits that keep invite codes from being guessed. See
 * docs/decisions/2026-12-01-invite-code-rate-limits.md.
 */
export const rateLimiter = new RateLimiter(components.rateLimiter, {
  // Each device, keyed by its own household: 5 tries, then 1 more every 2 minutes.
  joinPerDevice: { kind: 'token bucket', rate: 5, period: 10 * MINUTE, capacity: 5 },
  // All devices together.
  joinAll: { kind: 'token bucket', rate: 100, period: HOUR, capacity: 100 },
  // A new household gives a device fresh join tries, so creating them is limited too.
  createAll: { kind: 'token bucket', rate: 50, period: HOUR, capacity: 50 },
});
