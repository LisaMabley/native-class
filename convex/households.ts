import { v } from 'convex/values';

import type { QueryCtx } from './_generated/server';
import { mutation, query } from './_generated/server';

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

    let inviteCode = randomCode();
    while (
      await ctx.db
        .query('households')
        .withIndex('by_inviteCode', (q) => q.eq('inviteCode', inviteCode))
        .unique()
    ) {
      inviteCode = randomCode();
    }

    await ctx.db.insert('households', { key, inviteCode, memberCount: 1 });
    return null;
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
