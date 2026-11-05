import 'server-only';
import { WP_API_URL } from './constants';

const user = process.env.WP_API_USER;
const pass = process.env.WP_API_APP_PASSWORD;
const bare = (h) => h.replace(/^www\./, '');
const WP_HOST = bare(new URL(WP_API_URL).hostname);
const authHeader = user && pass
  ? 'Basic ' + Buffer.from(`${user}:${pass}`).toString('base64')
  : null;

if (!authHeader) {
  console.warn('[wpFetch] WP_API_USER / WP_API_APP_PASSWORD not set, requests go unauthenticated');
}

export async function wpFetch(url, options = {}) {
  const headers = { ...(options.headers || {}) };
  let sameHost = false;
  try { sameHost = bare(new URL(String(url)).hostname) === WP_HOST; }
  catch { throw new Error(`[wpFetch] invalid URL: ${String(url)}`); }

  if (authHeader && sameHost) headers.Authorization = authHeader;

  const res = await fetch(url, { ...options, headers });
  if (!res.ok) console.error(`[wpFetch] ${res.status} ${res.statusText} for ${url}`);
  return res;
}