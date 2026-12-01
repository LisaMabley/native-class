/** The only topics `/api/ideas` accepts. Shared by the app and the route; holds no prompt text. */
export const TOPICS = ['dinner', 'family', 'gd'] as const;

export type Topic = (typeof TOPICS)[number];

export function isTopic(value: unknown): value is Topic {
  return typeof value === 'string' && (TOPICS as readonly string[]).includes(value);
}

/** One idea, with an optional "Learn more" link and an optional image (both https URLs). */
export type IdeaResult = { idea: string; link?: string; image?: string };

/** What `/api/ideas` returns on success. `link` and `image` are optional, so older app versions keep working. */
export type IdeaResponse = { topic: Topic } & IdeaResult;
