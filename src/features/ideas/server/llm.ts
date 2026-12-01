// Server only: imported by src/app/api/ideas+api.ts, never by app code, so the key stays off the phone.

/** Hard cap on what one request can generate, reasoning included. Groq names it `max_completion_tokens`.
 * Browse calls reason over search results before they answer, so 500 leaves room for that and a short reply. */
const MAX_COMPLETION_TOKENS = 500;
const TIMEOUT_MS = 25_000;

export class IdeaError extends Error {}

function config() {
  const baseUrl = process.env.LLM_BASE_URL;
  const model = process.env.LLM_MODEL;
  const apiKey = process.env.LLM_API_KEY;
  if (!baseUrl || !model || !apiKey) {
    throw new IdeaError('LLM_BASE_URL, LLM_MODEL or LLM_API_KEY is not set');
  }
  return { url: `${baseUrl.replace(/\/$/, '')}/chat/completions`, model, apiKey };
}

type Choice = {
  finish_reason?: unknown;
  message?: { content?: unknown; executed_tools?: unknown };
};

/** Sends one chat completion and returns the first choice once it finished normally with text content. */
async function complete(body: Record<string, unknown>, timeoutMs: number): Promise<{ content: string; choice: Choice }> {
  const { url, model, apiKey } = config();
  let response: Response;
  try {
    response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
      signal: AbortSignal.timeout(timeoutMs),
      body: JSON.stringify({ model, ...body }),
    });
  } catch (error) {
    throw new IdeaError(`model request failed: ${String(error)}`);
  }
  if (!response.ok) {
    const detail = (await response.text().catch(() => '')).slice(0, 300);
    throw new IdeaError(`model returned ${response.status}: ${detail}`);
  }
  const data: unknown = await response.json().catch(() => null);
  const choice = (data as { choices?: Choice[] } | null)?.choices?.[0];
  if (choice?.finish_reason !== 'stop') {
    throw new IdeaError(`model stopped with finish_reason ${String(choice?.finish_reason)}`);
  }
  if (typeof choice.message?.content !== 'string') {
    throw new IdeaError('model reply has no text content');
  }
  return { content: choice.message.content, choice };
}

/** Collects every URL that the browser_search tool returned in this reply. Undocumented field, so read defensively. */
function searchResultUrls(choice: Choice): string[] {
  const urls: string[] = [];
  const tools = choice.message?.executed_tools;
  if (!Array.isArray(tools)) return urls;
  for (const tool of tools) {
    const results = (tool as { search_results?: { results?: unknown } } | null)?.search_results?.results;
    if (!Array.isArray(results)) continue;
    for (const result of results) {
      const url = (result as { url?: unknown } | null)?.url;
      if (typeof url === 'string') urls.push(url);
    }
  }
  return urls;
}

/** Pulls the first `{...}` block out of a plain-text reply, which may wrap it in a code fence. */
function parseJsonObject(content: string): Record<string, unknown> {
  const start = content.indexOf('{');
  const end = content.lastIndexOf('}');
  if (start === -1 || end <= start) {
    throw new IdeaError('model reply has no JSON object');
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(content.slice(start, end + 1));
  } catch {
    throw new IdeaError('model reply is not JSON');
  }
  if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
    throw new IdeaError('model reply is not a JSON object');
  }
  return parsed as Record<string, unknown>;
}

/** Trims and collapses whitespace, and checks the length. */
export function checkText(value: unknown, field: string, maxLength: number): string {
  if (typeof value !== 'string') {
    throw new IdeaError(`model reply has no "${field}" string`);
  }
  const trimmed = value.trim().replace(/\s+/g, ' ');
  if (trimmed.length === 0 || trimmed.length > maxLength) {
    throw new IdeaError(`"${field}" has ${trimmed.length} characters, outside 1..${maxLength}`);
  }
  return trimmed;
}

/** Normalizes a URL for comparison: https only, no hash, lower-case host without `www.`, no trailing slash. */
function normalize(url: string): string | null {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return null;
  }
  if (parsed.protocol !== 'https:') return null;
  const host = parsed.hostname.toLowerCase().replace(/^www\./, '');
  return `${host}${parsed.pathname.replace(/\/+$/, '')}${parsed.search}`;
}

/**
 * Asks the model to search the web and reply with a JSON object as plain text
 * (browser search cannot be combined with structured outputs).
 * Returns the object and `link`: the reply's `url` field, kept only if it is one of the pages the search returned.
 */
export async function browseForJson(
  system: string,
  user: string,
): Promise<{ fields: Record<string, unknown>; link: string | null; resultCount: number }> {
  const { content, choice } = await complete(
    {
      messages: [
        { role: 'system', content: system },
        { role: 'user', content: user },
      ],
      temperature: 1,
      max_completion_tokens: MAX_COMPLETION_TOKENS,
      reasoning_effort: 'low',
      include_reasoning: false,
      tool_choice: 'required',
      tools: [{ type: 'browser_search' }],
    },
    TIMEOUT_MS,
  );
  const fields = parseJsonObject(content);
  const found = searchResultUrls(choice);
  const wanted = typeof fields.url === 'string' ? normalize(fields.url.trim()) : null;
  const match = wanted ? found.find((url) => normalize(url) === wanted) : undefined;
  return { fields, link: match ?? null, resultCount: found.length };
}
