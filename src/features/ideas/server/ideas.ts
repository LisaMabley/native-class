// Server only. All prompt text lives here; the app can only choose a topic.

import type { Topic } from '../topics';
import { randomLevel } from './aredl';
import { askForText } from './llm';

const COOKS = ['Lisa', 'Johnny', 'Flash'] as const;

/** Random hints so that "Give me another one" gets something new without any text from the app. */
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

const SYSTEM = 'You give one short, concrete idea. Reply only with JSON: {"text": "..."}. No extra words.';

function pick<T>(items: readonly T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

/** The current month where the family lives, from the server clock. */
function currentMonth(): string {
  return new Intl.DateTimeFormat('en-US', { month: 'long', timeZone: 'America/Chicago' }).format(new Date());
}

async function dinner(): Promise<string> {
  const cook = pick(COOKS);
  const dish = await askForText(
    SYSTEM,
    `Suggest one vegan dinner that takes 40 minutes or less to prepare, in the style of ${pick(DINNER_HINTS)}. ` +
      `It should suit ${currentMonth()}. "text" is only the dish name, at most 6 words, such as "Chickpea coconut curry".`,
    60,
  );
  return `${cook} should make ${dish}`;
}

async function family(): Promise<string> {
  return askForText(
    SYSTEM,
    `Suggest one thing a family with a 16-year-old boy can do together in Minneapolis in ${currentMonth()}. ` +
      `Theme: ${pick(FAMILY_HINTS)}. It must fit the season and the weather of that month. ` +
      '"text" is one sentence of at most 15 words.',
    120,
  );
}

async function gd(): Promise<string> {
  const level = await randomLevel();
  return `${level.name} — #${level.position}`;
}

export function ideaFor(topic: Topic): Promise<string> {
  switch (topic) {
    case 'dinner':
      return dinner();
    case 'family':
      return family();
    case 'gd':
      return gd();
  }
}
