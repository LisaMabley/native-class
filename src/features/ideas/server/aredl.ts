// Server only. Picks a random Extreme Demon from the All Rated Extreme Demons List (https://aredl.net/).

import { IdeaError } from './llm';

const LEVELS_URL = 'https://api.aredl.net/v2/api/aredl/levels';
/** The top 250 are too hard, so only positions above this are picked. */
const SKIP_TOP = 250;
/** The list is about 0.9 MB, so keep it in memory for a while instead of reading it on every press. */
const CACHE_MS = 60 * 60 * 1000;

type Level = { id: string; name: string; position: number };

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
    const { id, name, position, status } = (entry ?? {}) as Record<string, unknown>;
    if (
      status === 'MainList' &&
      typeof id === 'string' &&
      /^[0-9a-f-]{36}$/i.test(id) &&
      typeof name === 'string' &&
      name.trim().length > 0 &&
      typeof position === 'number' &&
      Number.isInteger(position) &&
      position > SKIP_TOP
    ) {
      levels.push({ id, name: name.trim(), position });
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

/** Reads the 11-character video ID from the usual YouTube URL forms. */
function youTubeId(value: string): string | null {
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return null;
  }
  const host = url.hostname.toLowerCase().replace(/^(www|m)\./, '');
  let id: string | null = null;
  if (host === 'youtube.com') {
    id = url.searchParams.get('v') ?? /^\/(?:shorts|embed|live)\/([^/]+)/.exec(url.pathname)?.[1] ?? null;
  } else if (host === 'youtu.be') {
    id = url.pathname.slice(1).split('/')[0];
  }
  return id && /^[\w-]{11}$/.test(id) ? id : null;
}

/** The level's verification video and its thumbnail, or null when AREDL has no visible YouTube video for it. */
export async function levelVideo(levelId: string): Promise<{ link: string; image: string } | null> {
  try {
    const response = await fetch(`${LEVELS_URL}/${levelId}`, { signal: AbortSignal.timeout(8_000) });
    if (!response.ok) return null;
    const data = (await response.json()) as { verifications?: unknown } | null;
    if (!Array.isArray(data?.verifications)) return null;
    for (const verification of data.verifications) {
      const { video_url, hide_video } = (verification ?? {}) as Record<string, unknown>;
      if (hide_video === true || typeof video_url !== 'string') continue;
      const id = youTubeId(video_url);
      if (id) {
        return { link: `https://www.youtube.com/watch?v=${id}`, image: `https://i.ytimg.com/vi/${id}/hqdefault.jpg` };
      }
    }
  } catch {
    // No video is fine: the level still comes back.
  }
  return null;
}
