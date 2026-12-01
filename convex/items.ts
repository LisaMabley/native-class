import { v } from 'convex/values';

import { mutation, query } from './_generated/server';
import { findHousehold } from './households';

// A shopping list is short. This bound keeps the query cheap if it ever is not.
const MAX_ITEMS = 500;
const MAX_NAME_LENGTH = 200;

const itemValidator = v.object({
  id: v.id('items'),
  name: v.string(),
  done: v.boolean(),
  createdAt: v.number(),
});

/** The household's list, or null when no household has this key. */
export const list = query({
  args: { key: v.string() },
  returns: v.union(v.array(itemValidator), v.null()),
  handler: async (ctx, { key }) => {
    const household = await findHousehold(ctx, key);
    if (!household) return null;
    const items = await ctx.db
      .query('items')
      .withIndex('by_householdId', (q) => q.eq('householdId', household._id))
      .take(MAX_ITEMS);
    return items.map((item) => ({
      id: item._id,
      name: item.name,
      done: item.done,
      createdAt: item._creationTime,
    }));
  },
});

export const add = mutation({
  args: { key: v.string(), name: v.string() },
  returns: v.null(),
  handler: async (ctx, { key, name }) => {
    const household = await findHousehold(ctx, key);
    if (!household) return null;
    const trimmed = name.trim().slice(0, MAX_NAME_LENGTH);
    if (trimmed === '') return null;
    await ctx.db.insert('items', { householdId: household._id, name: trimmed, done: false });
    return null;
  },
});

/** Sets done to the value the person saw it change to, so two quick taps on two phones agree. */
export const setDone = mutation({
  args: { key: v.string(), id: v.id('items'), done: v.boolean() },
  returns: v.null(),
  handler: async (ctx, { key, id, done }) => {
    const household = await findHousehold(ctx, key);
    if (!household) return null;
    const item = await ctx.db.get('items', id);
    // Gone already (removed on another phone), or not this household's item.
    if (!item || item.householdId !== household._id) return null;
    await ctx.db.patch('items', id, { done });
    return null;
  },
});

export const remove = mutation({
  args: { key: v.string(), id: v.id('items') },
  returns: v.null(),
  handler: async (ctx, { key, id }) => {
    const household = await findHousehold(ctx, key);
    if (!household) return null;
    const item = await ctx.db.get('items', id);
    if (!item || item.householdId !== household._id) return null;
    await ctx.db.delete('items', id);
    return null;
  },
});
