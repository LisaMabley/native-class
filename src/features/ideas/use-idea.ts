import { useRef, useState } from 'react';

import { useHousehold } from '@/features/household/household-context';

import { isTopic, type IdeaResponse, type IdeaResult, type Topic } from './topics';

type IdeaState =
  | { status: 'idle' }
  | { status: 'loading'; topic: Topic }
  | ({ status: 'done'; topic: Topic } & IdeaResult)
  | { status: 'error'; topic: Topic }
  | { status: 'limited'; topic: Topic };

/** Thrown when the route answers 429: the household or the whole app is out of ideas for today. */
class LimitReachedError extends Error {}

/** Keeps an optional URL from the reply only if it is https. */
function httpsUrl(value: unknown): string | undefined {
  return typeof value === 'string' && value.startsWith('https://') ? value : undefined;
}

/** Calls `/api/ideas`. The relative URL goes to the dev server in development and to the app.json `origin` in production. */
async function fetchIdea(topic: Topic, householdKey: string): Promise<IdeaResult> {
  const response = await fetch('/api/ideas', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ topic, householdKey }),
    signal: AbortSignal.timeout(20_000),
  });
  if (response.status === 429) {
    throw new LimitReachedError('daily idea limit reached');
  }
  if (!response.ok) {
    throw new Error(`ideas request failed with ${response.status}`);
  }
  const data = (await response.json()) as Partial<IdeaResponse> | null;
  if (!data || !isTopic(data.topic) || typeof data.idea !== 'string' || data.idea.trim() === '') {
    throw new Error('ideas reply has the wrong shape');
  }
  return { idea: data.idea.trim(), link: httpsUrl(data.link), image: httpsUrl(data.image) };
}

export function useIdea() {
  const { key } = useHousehold();
  const [state, setState] = useState<IdeaState>({ status: 'idle' });
  // Only the newest request may update the screen, so a slow reply cannot replace a newer one.
  const latest = useRef(0);

  async function request(topic: Topic) {
    const id = ++latest.current;
    const previous = state.status === 'done' && state.topic === topic ? state.idea : null;
    setState({ status: 'loading', topic });
    try {
      let result = await fetchIdea(topic, key);
      // "New idea" must change the idea, so ask once more if the reply repeats it.
      if (previous && result.idea.toLowerCase() === previous.toLowerCase()) {
        result = await fetchIdea(topic, key);
      }
      if (id === latest.current) setState({ status: 'done', topic, ...result });
    } catch (error) {
      if (error instanceof LimitReachedError) {
        if (id === latest.current) setState({ status: 'limited', topic });
        return;
      }
      console.warn('[ideas]', error);
      if (id === latest.current) setState({ status: 'error', topic });
    }
  }

  return { state, request };
}
