import { ConvexHttpClient } from 'convex/browser';

import { api } from '../../../convex/_generated/api';
import { ideaFor } from '@/features/ideas/server/ideas';
import { IdeaError } from '@/features/ideas/server/llm';
import { isTopic, type IdeaResponse, type Topic } from '@/features/ideas/topics';

const KEY_PATTERN = /^[0-9a-f]{64}$/;

function badRequest() {
  return Response.json({ error: 'Bad request' }, { status: 400 });
}

/** Reads exactly `{"topic": Topic, "householdKey": string}`, or null. */
function parseBody(raw: string): { topic: Topic; householdKey: string } | null {
  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return null;
  }
  if (typeof body !== 'object' || body === null || Array.isArray(body)) return null;
  const { topic, householdKey } = body as { topic?: unknown; householdKey?: unknown };
  if (Object.keys(body).length !== 2 || !isTopic(topic)) return null;
  if (typeof householdKey !== 'string' || !KEY_PATTERN.test(householdKey)) return null;
  return { topic, householdKey };
}

/**
 * Accepts exactly `{"topic": "dinner" | "family" | "gd", "householdKey": "<64 hex>"}`,
 * so the route cannot carry anyone's own prompt. Before it calls the AI model, it
 * takes one idea from the daily limits in Convex (`ideas.take`).
 */
export async function POST(request: Request) {
  const raw = await request.text();
  if (raw.length > 200) return badRequest();
  const body = parseBody(raw);
  if (!body) return badRequest();
  const { topic, householdKey } = body;

  const convexUrl = process.env.EXPO_PUBLIC_CONVEX_URL;
  if (!convexUrl) {
    console.error('[ideas] EXPO_PUBLIC_CONVEX_URL is not set');
    return Response.json({ error: 'Could not get an idea' }, { status: 500 });
  }

  // No model call unless Convex says yes, so a Convex outage cannot run up the bill.
  let check;
  try {
    check = await new ConvexHttpClient(convexUrl).mutation(api.ideas.take, { key: householdKey });
  } catch (error) {
    console.error('[ideas] limit check failed:', error);
    return Response.json({ error: 'Could not get an idea' }, { status: 503 });
  }
  if (check.status === 'not-found') {
    return Response.json({ error: 'Unknown household' }, { status: 403 });
  }
  if (check.status === 'limited') {
    return Response.json(
      { error: 'Daily limit reached' },
      { status: 429, headers: { 'Retry-After': String(Math.ceil(check.retryAfter / 1000)) } },
    );
  }

  try {
    const result = await ideaFor(topic);
    return Response.json({ topic, ...result } satisfies IdeaResponse);
  } catch (error) {
    console.error(`[ideas] ${topic}:`, error instanceof IdeaError ? error.message : error);
    return Response.json({ error: 'Could not get an idea' }, { status: 502 });
  }
}
