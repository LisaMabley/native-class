/** The only topics `/api/ideas` accepts. Shared by the app and the route; holds no prompt text. */
export const TOPICS = ['dinner', 'family', 'gd'] as const;

export type Topic = (typeof TOPICS)[number];

export function isTopic(value: unknown): value is Topic {
  return typeof value === 'string' && (TOPICS as readonly string[]).includes(value);
}

/** What `/api/ideas` returns on success. */
export type IdeaResponse = { topic: Topic; idea: string };
