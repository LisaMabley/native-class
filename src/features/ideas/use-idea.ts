import { useRef, useState } from 'react';

import { isTopic, type IdeaResponse, type Topic } from './topics';

type IdeaState =
  | { status: 'idle' }
  | { status: 'loading'; topic: Topic }
  | { status: 'done'; topic: Topic; idea: string }
  | { status: 'error'; topic: Topic };

/** Calls `/api/ideas`. The relative URL goes to the dev server in development and to the app.json `origin` in production. */
async function fetchIdea(topic: Topic): Promise<string> {
  const response = await fetch('/api/ideas', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ topic }),
    signal: AbortSignal.timeout(20_000),
  });
  if (!response.ok) {
    throw new Error(`ideas request failed with ${response.status}`);
  }
  const data = (await response.json()) as Partial<IdeaResponse> | null;
  if (!data || !isTopic(data.topic) || typeof data.idea !== 'string' || data.idea.trim() === '') {
    throw new Error('ideas reply has the wrong shape');
  }
  return data.idea.trim();
}

export function useIdea() {
  const [state, setState] = useState<IdeaState>({ status: 'idle' });
  // Only the newest request may update the screen, so a slow reply cannot replace a newer one.
  const latest = useRef(0);

  async function request(topic: Topic) {
    const id = ++latest.current;
    const previous = state.status === 'done' && state.topic === topic ? state.idea : null;
    setState({ status: 'loading', topic });
    try {
      let idea = await fetchIdea(topic);
      // "Give me another one" must change the idea, so ask once more if the reply repeats it.
      if (previous && idea.toLowerCase() === previous.toLowerCase()) {
        idea = await fetchIdea(topic);
      }
      if (id === latest.current) setState({ status: 'done', topic, idea });
    } catch (error) {
      console.warn('[ideas]', error);
      if (id === latest.current) setState({ status: 'error', topic });
    }
  }

  return { state, request };
}
