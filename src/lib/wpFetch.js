import { WP_API_URL } from './constants';

const user = process.env.WP_API_USER;
const pass = process.env.WP_API_APP_PASSWORD;
const WP_ORIGIN = process.env.NEXT_PUBLIC_WP_API_URL;
const isLocal = WP_ORIGIN.includes('localhost');

if (!isLocal && (!user || !pass)) {
  throw new Error('WP_API_USER / WP_API_APP_PASSWORD missing. Check .env.local or the workflow env block.');
}

const authHeader = user && pass
  ? 'Basic ' + Buffer.from(`${user}:${pass}`).toString('base64')
  : null;

export function wpFetch(url, options = {}) {
  const headers = { ...(options.headers || {}) };
  // only send credentials to the WordPress host, never to third parties
  if (authHeader && new URL(url).origin === WP_ORIGIN) {
    headers.Authorization = authHeader;
  }
  return fetch(url, { ...options, headers });
}