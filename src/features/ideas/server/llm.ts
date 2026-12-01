// Server only: imported by src/app/api/ideas+api.ts, never by app code, so the key stays off the phone.

/** Hard cap on what one request can generate, reasoning included. Groq names it `max_completion_tokens`. */
const MAX_COMPLETION_TOKENS = 300;
const TIMEOUT_MS = 15_000;

export class IdeaError extends Error {}

/**
 * Asks the model for one short string, as `{"text": "..."}` held to a strict JSON schema.
 * Returns the trimmed text, or throws `IdeaError` when the call fails or the reply does not check out.
 */
export async function askForText(system: string, user: string, maxLength: number): Promise<string> {
  const baseUrl = process.env.LLM_BASE_URL;
  const model = process.env.LLM_MODEL;
  const apiKey = process.env.LLM_API_KEY;
  if (!baseUrl || !model || !apiKey) {
    throw new IdeaError('LLM_BASE_URL, LLM_MODEL or LLM_API_KEY is not set');
  }

  let response: Response;
  try {
    response = await fetch(`${baseUrl.replace(/\/$/, '')}/chat/completions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
      signal: AbortSignal.timeout(TIMEOUT_MS),
      body: JSON.stringify({
        model,
        messages: [
          { role: 'system', content: system },
          { role: 'user', content: user },
        ],
        temperature: 1,
        max_completion_tokens: MAX_COMPLETION_TOKENS,
        reasoning_effort: 'low',
        include_reasoning: false,
        response_format: {
          type: 'json_schema',
          json_schema: {
            name: 'idea',
            strict: true,
            schema: {
              type: 'object',
              properties: { text: { type: 'string' } },
              required: ['text'],
              additionalProperties: false,
            },
          },
        },
      }),
    });
  } catch (error) {
    throw new IdeaError(`model request failed: ${String(error)}`);
  }

  if (!response.ok) {
    const detail = (await response.text().catch(() => '')).slice(0, 300);
    throw new IdeaError(`model returned ${response.status}: ${detail}`);
  }

  const data: unknown = await response.json().catch(() => null);
  const choice = (data as { choices?: { finish_reason?: unknown; message?: { content?: unknown } }[] } | null)
    ?.choices?.[0];
  if (choice?.finish_reason !== 'stop') {
    throw new IdeaError(`model stopped with finish_reason ${String(choice?.finish_reason)}`);
  }
  if (typeof choice.message?.content !== 'string') {
    throw new IdeaError('model reply has no text content');
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(choice.message.content);
  } catch {
    throw new IdeaError('model reply is not JSON');
  }
  const text = (parsed as { text?: unknown } | null)?.text;
  if (typeof text !== 'string') {
    throw new IdeaError('model reply has no "text" string');
  }
  const trimmed = text.trim().replace(/\s+/g, ' ');
  if (trimmed.length === 0 || trimmed.length > maxLength) {
    throw new IdeaError(`model reply has ${trimmed.length} characters, outside 1..${maxLength}`);
  }
  return trimmed;
}
