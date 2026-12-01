// Server only. All prompt text lives here; the app can only choose a topic.

import type { IdeaResult, Topic } from '../topics';
import { levelVideo, randomLevel } from './aredl';
import { browseForJson, checkText, IdeaError } from './llm';
import { pageImage } from './page-image';

const COOKS = ['Lisa', 'Johnny', 'Flash'] as const;

/** Random hints so that "New idea" gets something new without any text from the app. */
const DINNER_HINTS = [
  'Italian', 'Mexican', 'Indian', 'Thai', 'Japanese', 'Chinese', 'Korean', 'Middle Eastern',
  'Ethiopian', 'Greek', 'American comfort food', 'a hearty soup or stew', 'a noodle dish',
  'a rice bowl', 'a sheet-pan dinner', 'tacos or wraps', 'a pasta dish', 'a curry',
];

const FAMILY_HINTS = [
  'outdoors', 'indoors', 'food', 'sports or games', 'music or arts', 'a museum or science',
  'a day trip near the city', 'free or cheap', 'something active', 'a local event or tradition',
  'making or building something', 'a lake, river or park',
];

const BROWSE_SYSTEM =
  'Search the web, then give one short, concrete idea. Reply only with one JSON object and no other words. ' +
  'The "url" is required and must be copied exactly from your search results.';

/** A browse call that gives no link is retried once; after that the request fails, because an idea without a link is not useful. */
const BROWSE_ATTEMPTS = 2;

function pick<T>(items: readonly T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

/** The current month where the family lives, from the server clock. */
function currentMonth(): string {
  return new Intl.DateTimeFormat('en-US', { month: 'long', timeZone: 'America/Chicago' }).format(new Date());
}

/**
 * Asks the browsing model for one idea with a link. `read` turns the reply's fields into the idea text.
 * Returns the idea, the link (always one of the search results) and the page's preview image when it has one.
 */
async function browseWithLink(
  label: string,
  user: string,
  read: (fields: Record<string, unknown>) => string,
): Promise<IdeaResult> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= BROWSE_ATTEMPTS; attempt++) {
    try {
      const { fields, link, resultCount } = await browseForJson(BROWSE_SYSTEM, user);
      const idea = read(fields);
      if (!link) {
        throw new IdeaError(`no url matching the ${resultCount} search results`);
      }
      const image = await pageImage(link);
      return image ? { idea, link, image } : { idea, link };
    } catch (error) {
      lastError = error;
      console.warn(`[ideas] ${label} attempt ${attempt} failed:`, error instanceof Error ? error.message : error);
    }
  }
  throw lastError instanceof IdeaError ? lastError : new IdeaError(String(lastError));
}

function dinner(): Promise<IdeaResult> {
  const cook = pick(COOKS);
  return browseWithLink(
    'dinner',
    `Find one highly rated vegan dinner recipe in the style of ${pick(DINNER_HINTS)} that takes 40 minutes or ` +
      `less in total and suits ${currentMonth()}. Prefer well-known recipe sites with many good reviews. ` +
      'Reply as {"dish": "dish name, at most 6 words", "url": "the recipe page"}.',
    (fields) => `${cook} should make ${checkText(fields.dish, 'dish', 60)}`,
  );
}

function family(): Promise<IdeaResult> {
  return browseWithLink(
    'family',
    `Find one thing a family with a 16-year-old boy can do together in Minneapolis in ${currentMonth()}. ` +
      `Theme: ${pick(FAMILY_HINTS)}. It must fit the season and the weather of that month. ` +
      'Prefer real events, places or activities with a website. Reply as {"text": "one sentence of at most ' +
      '15 words", "url": "the most relevant page, such as the event or place website or a local guide to that activity"}.',
    (fields) => checkText(fields.text, 'text', 120),
  );
}

async function gd(): Promise<IdeaResult> {
  const level = await randomLevel();
  const idea = `${level.name} — #${level.position}`;
  const video = await levelVideo(level.id);
  return video ? { idea, ...video } : { idea };
}

export function ideaFor(topic: Topic): Promise<IdeaResult> {
  switch (topic) {
    case 'dinner':
      return dinner();
    case 'family':
      return family();
    case 'gd':
      return gd();
  }
}
