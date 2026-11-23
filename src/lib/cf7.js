// src/lib/cf7.js
import { WP_BASE_URL } from '@/lib/constants';

// true  -> {WP_BASE_URL}/index.php?rest_route=/contact-form-7/...  (style ValuationForm used before)
// false -> {WP_BASE_URL}/wp-json/contact-form-7/...                (style AllverkstadContent uses)
// Flip this if one style gets a 401 from the REST lock plugin.
const USE_REST_ROUTE_PARAM = true;

// Public CF7 route. It must stay allowed in the REST lock plugin
// ($public_prefixes: '/contact-form-7/v1/contact-forms').
function endpointFor(formId) {
  const path = `/contact-form-7/v1/contact-forms/${formId}/feedback`;
  return USE_REST_ROUTE_PARAM
    ? `${WP_BASE_URL}/index.php?rest_route=${path}`
    : `${WP_BASE_URL}/wp-json${path}`;
}

/**
 * Submit any Contact Form 7 form.
 *
 * @param {number|string} formId
 * @param {object|FormData} data   Field values keyed by CF7 tag name
 * @param {object} [options]
 * @param {number} [options.postId=1]
 * @param {string} [options.locale='sv_SE']
 * @returns {Promise<{ ok: boolean, status: string, message: string, fieldErrors: Object<string,string> }>}
 *
 * Never throws. CF7 statuses: mail_sent | validation_failed | mail_failed | spam | aborted
 * Extra statuses from this util: config_error | rate_limited | http_error | network_error
 */
export async function submitCf7(formId, data, { postId = 1, locale = 'sv_SE' } = {}) {
  if (!formId) {
    console.error('CF7: no form ID passed to submitCf7');
    return fail('config_error', 'Formulär-ID saknas.');
  }

  const body = toFormData(data);
  body.set('_wpcf7', String(formId));
  body.set('_wpcf7_unit_tag', `wpcf7-f${formId}-p${postId}-o1`);
  body.set('_wpcf7_locale', locale);

  const url = endpointFor(formId);

  try {
    const res = await fetch(url, { method: 'POST', body });

    if (res.status === 429) {
      return fail('rate_limited', 'För många förfrågningar. Försök igen om en stund.');
    }

    // 401/403/404/5xx etc: blocked by WP or the lock plugin, never reached CF7.
    if (!res.ok && res.status !== 400) {
      const text = await res.text().catch(() => '');
      console.error(`CF7 HTTP ${res.status} from ${url}`, text);
      return fail('http_error', 'Något gick fel. Försök igen senare.');
    }

    const json = await res.json();

    if (json.status !== 'mail_sent') {
      console.error('CF7 submission not sent:', json);
    }

    return {
      ok: json.status === 'mail_sent',
      status: json.status,
      message: json.message || defaultMessage(json.status),
      fieldErrors: mapFieldErrors(json.invalid_fields),
    };
  } catch (err) {
    // Network failure, CORS block, or a response that wasn't valid JSON.
    console.error('CF7 submission error:', err);
    return fail('network_error', 'Något gick fel. Kontrollera din anslutning och försök igen.');
  }
}

/* ---------- helpers ---------- */

function toFormData(data) {
  if (data instanceof FormData) return data;
  const fd = new FormData();
  Object.entries(data || {}).forEach(([key, value]) => {
    if (value == null) return;
    if (Array.isArray(value)) value.forEach((v) => fd.append(`${key}[]`, v));
    else fd.append(key, value);
  });
  return fd;
}

function mapFieldErrors(invalidFields = []) {
  return invalidFields.reduce((acc, f) => {
    acc[f.field] = f.message;
    return acc;
  }, {});
}

function defaultMessage(status) {
  switch (status) {
    case 'mail_sent': return 'Tack! Vi återkommer så snart vi kan.';
    case 'validation_failed': return 'Kontrollera fälten och försök igen.';
    case 'spam': return 'Meddelandet kunde inte skickas.';
    default: return 'Något gick fel. Försök igen senare.';
  }
}

function fail(status, message) {
  return { ok: false, status, message, fieldErrors: {} };
}