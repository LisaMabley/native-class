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
});
