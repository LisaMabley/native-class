import { v } from 'convex/values';

import { mutation } from './_generated/server';
import { findHousehold } from './households';
import { rateLimiter } from './rateLimits';

/**
 * Takes one idea from today's limits. `/api/ideas` calls it before it calls the
 * AI model, and calls the model only on `ok`.
 *
 * The whole-app limit is taken first, so every call counts toward it, even one
 * with a key that has no household. It returns a status rather than throwing:
 * a throw would roll back the tokens it took.
 */
export const take = mutation({
  args: { key: v.string() },
  returns: v.union(
    v.object({ status: v.literal('ok') }),
    v.object({ status: v.literal('not-found') }),
    v.object({ status: v.literal('limited'), retryAfter: v.number() }),
  ),
  handler: async (ctx, { key }) => {
    const all = await rateLimiter.limit(ctx, 'ideasAll');
    if (!all.ok) return { status: 'limited' as const, retryAfter: all.retryAfter };

    const household = await findHousehold(ctx, key);
    if (!household) return { status: 'not-found' as const };

    // Keyed by the household's document ID, so the secret key never leaves its table.
    const own = await rateLimiter.limit(ctx, 'ideasPerHousehold', { key: household._id });
    if (!own.ok) return { status: 'limited' as const, retryAfter: own.retryAfter };

    return { status: 'ok' as const };
  },
});
