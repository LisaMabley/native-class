// Server only. Reads a web page's preview image (og:image or twitter:image), the image link-preview cards use.

const TIMEOUT_MS = 4_000;
const MAX_BYTES = 500_000;

/** Refuses anything that is not a public https host: IP addresses, localhost and single-label names. */
export function isPublicHttpsUrl(value: string): boolean {
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return false;
  }
  const host = url.hostname.toLowerCase();
  return (
    url.protocol === 'https:' &&
    host.includes('.') &&
    !host.endsWith('.localhost') &&
    !host.endsWith('.local') &&
    !/^[\d.]+$/.test(host) &&
    !host.includes(':') && // IPv6 literal
    !host.startsWith('[')
  );
}

/** Reads at most MAX_BYTES of the body as text, so a huge page cannot hold the route up. */
async function readHead(response: Response): Promise<string> {
  if (!response.body) return '';
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let html = '';
  let bytes = 0;
  while (bytes < MAX_BYTES) {
    const { done, value } = await reader.read();
    if (done) break;
    bytes += value.byteLength;
    html += decoder.decode(value, { stream: true });
    // The preview tags live in <head>, so stop once it is over.
    if (/<\/head>/i.test(html)) break;
  }
  reader.cancel().catch(() => {});
  return html;
}

function decodeEntities(value: string): string {
  return value
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');
}

/** Finds the content of `<meta property|name="key" content="...">`, in either attribute order. */
function metaContent(html: string, key: string): string | null {
  for (const tag of html.match(/<meta\b[^>]*>/gi) ?? []) {
    const name = /\b(?:property|name)\s*=\s*["']([^"']+)["']/i.exec(tag)?.[1]?.toLowerCase();
    if (name !== key) continue;
    const content = /\bcontent\s*=\s*["']([^"']+)["']/i.exec(tag)?.[1];
    if (content) return decodeEntities(content.trim());
  }
  return null;
}

/** Returns the page's preview image as an absolute https URL, or null when there is none or the page will not load. */
export async function pageImage(pageUrl: string): Promise<string | null> {
  if (!isPublicHttpsUrl(pageUrl)) return null;
  try {
    const response = await fetch(pageUrl, {
      headers: { Accept: 'text/html', 'User-Agent': 'IdeaJarLinkPreview/1.0' },
      redirect: 'follow',
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!response.ok || !(response.headers.get('content-type') ?? '').includes('text/html')) {
      response.body?.cancel().catch(() => {});
      return null;
    }
    const html = await readHead(response);
    const raw =
      metaContent(html, 'og:image:secure_url') ??
      metaContent(html, 'og:image') ??
      metaContent(html, 'twitter:image') ??
      metaContent(html, 'twitter:image:src');
    if (!raw) return null;
    const image = new URL(raw, response.url || pageUrl).toString();
    return isPublicHttpsUrl(image) ? image : null;
  } catch {
    return null;
  }
}
