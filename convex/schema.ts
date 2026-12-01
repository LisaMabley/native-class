import { defineSchema, defineTable } from 'convex/server';
import { v } from 'convex/values';

export default defineSchema({
  households: defineTable({
    // The household ID: 64 hex characters, made on the device. Secret.
    key: v.string(),
    inviteCode: v.string(),
    // How many devices use this household.
    memberCount: v.number(),
  })
    .index('by_key', ['key'])
    .index('by_inviteCode', ['inviteCode']),

  // Shopping list items. Each household has one list.
  items: defineTable({
    householdId: v.id('households'),
    name: v.string(),
    done: v.boolean(),
  }).index('by_householdId', ['householdId']),
});
