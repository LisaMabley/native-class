import { v } from 'convex/values';

import type { QueryCtx } from './_generated/server';
import { mutation, query } from './_generated/server';
import { rateLimiter } from './rateLimits';

// No 0/O or 1/I/L, so a code read aloud is not mistyped. 31 characters.
const CODE_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const CODE_LENGTH = 8;
const KEY_PATTERN = /^[0-9a-f]{64}$/;

/** Looks a household up by its secret key. Every function that touches household data starts here. */
export async function findHousehold(ctx: QueryCtx, key: string) {
  return await ctx.db
    .query('households')
    .withIndex('by_key', (q) => q.eq('key', key))
    .unique();
}

function randomCode(): string {
  // Math.random is a seeded generator in Convex. That is fine here: the
  // rate limits on joining, not the randomness, keep codes from being guessed.
  let code = '';
  for (let i = 0; i < CODE_LENGTH; i++) {
    code += CODE_ALPHABET[Math.floor(Math.random() * CODE_ALPHABET.length)];
  }
  return code;
}

/**
 * Creates the household for a key made on the device. Does nothing if the key
 * is already in use, so the device can safely call it again.
 */
export const create = mutation({
  args: { key: v.string() },
  returns: v.null(),
  handler: async (ctx, { key }) => {
    if (!KEY_PATTERN.test(key)) throw new Error('Invalid household key');
    if (await findHousehold(ctx, key)) return null;

    // Over the limit: create nothing. The device asks again on its next launch.
    const { ok } = await rateLimiter.limit(ctx, 'createAll');
    if (!ok) return null;

    let inviteCode = randomCode();
    while (await findByInviteCode(ctx, inviteCode)) {
      inviteCode = randomCode();
    }

    await ctx.db.insert('households', { key, inviteCode, memberCount: 1 });
    return null;
  },
});

async function findByInviteCode(ctx: QueryCtx, inviteCode: string) {
  return await ctx.db
    .query('households')
    .withIndex('by_inviteCode', (q) => q.eq('inviteCode', inviteCode))
    .unique();
}

/** Upper case, with spaces and dashes removed, so "vrnq av9f" finds "VRNQAV9F". */
function normalizeCode(code: string): string {
  return code.toUpperCase().replace(/[\s-]/g, '');
}

/**
 * Moves this device into the household with the invite code. Returns the key
 * to save in place of the device's own.
 *
 * It returns a status rather than throwing: a throw would roll back the
 * rate-limit tokens, and then wrong codes would never count.
 */
export const join = mutation({
  args: { key: v.string(), code: v.string() },
  returns: v.union(
    v.object({ status: v.literal('joined'), key: v.string() }),
    v.object({ status: v.literal('not-found') }),
    v.object({ status: v.literal('too-many-tries'), retryAfter: v.number() }),
  ),
  handler: async (ctx, { key, code }) => {
    const own = await findHousehold(ctx, key);
    // A device must already have a household, so every try counts against one.
    if (!own) return { status: 'not-found' as const };

    // Keyed by the household's document ID, so the secret key never leaves this table.
    const perDevice = await rateLimiter.limit(ctx, 'joinPerDevice', { key: own._id });
    if (!perDevice.ok) return { status: 'too-many-tries' as const, retryAfter: perDevice.retryAfter };
    const all = await rateLimiter.limit(ctx, 'joinAll');
    if (!all.ok) return { status: 'too-many-tries' as const, retryAfter: all.retryAfter };

    const target = await findByInviteCode(ctx, normalizeCode(code));
    if (!target) return { status: 'not-found' as const };
    if (target._id === own._id) return { status: 'joined' as const, key: own.key };

    await ctx.db.patch('households', target._id, { memberCount: target.memberCount + 1 });
    if (own.memberCount <= 1) {
      // This device was the last one using its old household: delete it.
      for await (const item of ctx.db
        .query('items')
        .withIndex('by_householdId', (q) => q.eq('householdId', own._id))) {
        await ctx.db.delete('items', item._id);
      }
      await ctx.db.delete('households', own._id);
    } else {
      await ctx.db.patch('households', own._id, { memberCount: own.memberCount - 1 });
    }

    return { status: 'joined' as const, key: target.key };
  },
});

/** The household's invite code, or null when no household has this key. */
export const get = query({
  args: { key: v.string() },
  returns: v.union(v.object({ inviteCode: v.string() }), v.null()),
  handler: async (ctx, { key }) => {
    const household = await findHousehold(ctx, key);
    if (!household) return null;
    return { inviteCode: household.inviteCode };
  },
});
