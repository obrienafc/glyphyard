// Vercel, Netlify and Render cache responses on their CDN from Cache-Control
// headers alone. Cloudflare doesn't cache what a Worker returns, so there the
// proxy stores responses itself with the Workers Cache API. Elsewhere there's
// no `caches.default`, and these do nothing.

type WorkersCache = {
  match(key: Request): Promise<Response | undefined>;
  put(key: Request, response: Response): Promise<void>;
};

const cache = (globalThis as { caches?: { default?: WorkersCache } }).caches?.default;

// One key per upstream URL, with no request headers: who may see a response
// is decided before the cache is read (see lib/google.ts), so the cache never
// needs to vary by Origin or Referer.
const keyFor = (upstream: string) => new Request(upstream, { method: 'GET' });

export async function cached(upstream: string): Promise<Response | undefined> {
  if (!cache) return undefined;
  try {
    return await cache.match(keyFor(upstream));
  } catch {
    return undefined;
  }
}

/** Stores a copy, if this host has a cache. Expiry follows the response's Cache-Control. */
export async function store(upstream: string, response: Response): Promise<void> {
  if (!cache) return;
  try {
    await cache.put(keyFor(upstream), response.clone());
  } catch {
    // Too large, or not cacheable: serve it anyway.
  }
}
