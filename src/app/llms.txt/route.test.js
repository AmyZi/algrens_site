import { describe, expect, it, vi } from 'vitest';
import { GET } from './route.js';

vi.mock('@/config/site-config', () => ({
  siteConfig: {
    brand: { name: 'Ahlgrens Husbilar' },
    contact: {
      address: 'Testgatan 1, 504 30 Borås',
      phone: '033-123 456',
      email: 'info@example.se',
    },
    OPENING_HOURS: 'Mån–Fre 09–18',
    links: {
      blocketShop: 'https://www.blocket.se/butik/test',
    },
  },
}));

vi.mock('@/lib/seo', () => ({
  absoluteUrl: (path) => `https://ahlgrenshusbilar.se${path}`,
}));

vi.mock('@/lib/serviceContent', () => ({
  service: { path: '/service/', description: 'Servicebeskrivning' },
}));

vi.mock('@/lib/allverkstadContent', () => ({
  allverkstad: { path: '/service/allverkstad/', description: 'Allverkstadbeskrivning' },
}));

vi.mock('@/lib/saljHusbilContent', () => ({
  saljHusbil: { path: '/salj-husbil/', description: 'Säljbeskrivning' },
}));

describe('GET /llms.txt', () => {
  it('returns plain text utf-8 with expected llms.txt sections and URLs', async () => {
    const res = await GET();

    expect(res.status).toBe(200);
    expect(res.headers.get('Content-Type')).toBe('text/plain; charset=utf-8');

    const body = await res.text();

    expect(body).toContain('# Ahlgrens Husbilar');
    expect(body).toContain('## Kontakt');
    expect(body).toContain('## Fordon till salu');
    expect(body).toContain('## Verkstad och service');
    expect(body).toContain('## Guider');
    expect(body).toContain('## Om företaget');
    expect(body).toContain('## Vanliga frågor');

    // Verify Optional is last per llms.txt convention
    const optionalIdx = body.indexOf('## Optional');
    const faqIdx = body.indexOf('## Vanliga frågor');
    expect(optionalIdx).toBeGreaterThan(faqIdx);

    // Verify URLs and dynamic content
    expect(body).toContain(
      '- [Sälj din husbil](https://ahlgrenshusbilar.se/salj-husbil/): Säljbeskrivning'
    );
    expect(body).toContain(
      'https://ahlgrenshusbilar.se/blogg/jamfor-husbilar-och-husvagnar-vastsverige/'
    );
    expect(body.endsWith('\n')).toBe(true);
  });
});