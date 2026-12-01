import { ideaFor } from '@/features/ideas/server/ideas';
import { IdeaError } from '@/features/ideas/server/llm';
import { isTopic, type IdeaResponse } from '@/features/ideas/topics';

/** Accepts exactly `{"topic": "dinner" | "family" | "gd"}`, so the route cannot carry anyone's own prompt. */
export async function POST(request: Request) {
  const raw = await request.text();
  if (raw.length > 100) {
    return Response.json({ error: 'Bad request' }, { status: 400 });
  }

  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return Response.json({ error: 'Bad request' }, { status: 400 });
  }
  if (
    typeof body !== 'object' ||
    body === null ||
    Array.isArray(body) ||
    Object.keys(body).length !== 1 ||
    !isTopic((body as { topic?: unknown }).topic)
  ) {
    return Response.json({ error: 'Bad request' }, { status: 400 });
  }
  const topic = (body as { topic: IdeaResponse['topic'] }).topic;

  try {
    const result = await ideaFor(topic);
    return Response.json({ topic, ...result } satisfies IdeaResponse);
  } catch (error) {
    console.error(`[ideas] ${topic}:`, error instanceof IdeaError ? error.message : error);
    return Response.json({ error: 'Could not get an idea' }, { status: 502 });
  }
}
