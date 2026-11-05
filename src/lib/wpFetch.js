// src/lib/wpFetch.js
const user = process.env.WP_API_USER;
const pass = process.env.WP_API_APP_PASSWORD;

if (!user || !pass) {
  throw new Error('WP_API_USER / WP_API_APP_PASSWORD missing, check the workflow env block');
}

const authHeader = 'Basic ' + Buffer.from(`${user}:${pass}`).toString('base64');

export function wpHeaders(extra = {}) {
  return { Authorization: authHeader, ...extra };
}