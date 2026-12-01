// Server only. Picks a random Extreme Demon from the All Rated Extreme Demons List (https://aredl.net/).

import { IdeaError } from './llm';

const LEVELS_URL = 'https://api.aredl.net/v2/api/aredl/levels';
/** The top 250 are too hard, so only positions above this are picked. */
const SKIP_TOP = 250;
/** The list is about 0.9 MB, so keep it in memory for a while instead of reading it on every press. */
const CACHE_MS = 60 * 60 * 1000;

type Level = { name: string; position: number };

let cache: { levels: Level[]; at: number } | null = null;

async function loadLevels(): Promise<Level[]> {
  if (cache && Date.now() - cache.at < CACHE_MS) {
    return cache.levels;
  }

  let data: unknown;
  try {
    const response = await fetch(LEVELS_URL, { signal: AbortSignal.timeout(15_000) });
    if (!response.ok) {
      throw new Error(`status ${response.status}`);
    }
    data = await response.json();
  } catch (error) {
    throw new IdeaError(`AREDL request failed: ${String(error)}`);
  }
  if (!Array.isArray(data)) {
    throw new IdeaError('AREDL reply is not a list');
  }

  const levels: Level[] = [];
  for (const entry of data) {
    const { name, position, status } = (entry ?? {}) as Record<string, unknown>;
    if (
      status === 'MainList' &&
      typeof name === 'string' &&
      name.trim().length > 0 &&
      typeof position === 'number' &&
      Number.isInteger(position) &&
      position > SKIP_TOP
    ) {
      levels.push({ name: name.trim(), position });
    }
  }
  if (levels.length === 0) {
    throw new IdeaError('AREDL list has no ranked levels below the top 250');
  }

  cache = { levels, at: Date.now() };
  return levels;
}

export async function randomLevel(): Promise<Level> {
  const levels = await loadLevels();
  return levels[Math.floor(Math.random() * levels.length)];
}
