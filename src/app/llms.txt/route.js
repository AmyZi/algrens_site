import { siteConfig } from '@/config/site-config';
import { absoluteUrl } from '@/lib/seo';
import { service } from '@/lib/serviceContent';
import { allverkstad } from '@/lib/allverkstadContent';
import { saljHusbil } from '@/lib/saljHusbilContent';

// Served at /llms.txt. force-static makes `output: 'export'` write it as a file at build time.
export const dynamic = 'force-static';

// Must match the slug of the published WordPress post.
const COMPARE_POST_PATH = '/blogg/jamfor-husbilar-och-husvagnar-vastsverige/';

const link = (title, path, description) => `- [${title}](${absoluteUrl(path)}): ${description}`;

function buildLlmsTxt() {
  const { brand, contact, links, OPENING_HOURS } = siteConfig;

  const sections = [
    {
      heading: 'Fordon till salu',
      items: [
        link('Fordon i lager', '/bilar/', 'Aktuellt lager av nya och begagnade husbilar och husvagnar i Borås, med inbyte och finansiering.'),
        link('Husbilar och husvagnar i Borås', '/boras-husbilar-husvagnar/', 'Lokal återförsäljare i Borås med brett sortiment av begagnade och nya husbilar och husvagnar.'),
        link('Husbilsmärken', '/marken/', 'De märken Ahlgrens säljer, bland annat Pilote, Bavaria, Hymer, Laika, Dethleffs, Knaus och Bürstner.'),
        link('Sälj din husbil', saljHusbil.path, saljHusbil.description),
      ],
    },
    {
      heading: 'Verkstad och service',
      items: [
        link('Service och verkstad', service.path, service.description),
        link('Boka service', '/bilservice/boka-service/', 'Boka service, hjulskifte eller vindruteåtgärd för husbil, husvagn och bil online.'),
        link('Allverkstad i Borås', allverkstad.path, allverkstad.description),
        link('Mopedbilsverkstad', '/mopedbil/', 'Service och reparation av mopedbil (Ligier, Aixam, Casalini) i Borås med omnejd.'),
        link('Anläggningen', '/garage/', 'Virtuell rundtur i anläggningen: showroom, fullutrustad verkstad och serviceområden i Borås.'),
      ],
    },
    {
      heading: 'Guider',
      items: [
        link('Jämför husbilar och husvagnar på samma anläggning i Västsverige', COMPARE_POST_PATH, 'Var du kan jämföra flera husbilsmodeller och husvagnar vid samma besök, och hur du går tillväga.'),
      ],
    },
    {
      heading: 'Om företaget',
      items: [
        link('Om oss', '/om-oss/', 'Ahlgrens Husbilars historia och verksamhet.'),
        link('Kontakt', '/kontakt/', 'Kontaktuppgifter för rådgivning, tidsbokning och värdering.'),
      ],
    },
  ];

  const lines = [
    `# ${brand.name}`,
    '',
    '> Ahlgrens Husbilar i Borås är Västsveriges största husbils- och husvagnsanläggning: nya och begagnade husbilar och husvagnar, verkstad och tillbehörsbutik på en och samma plats. Vi har en egen verkstad för service och reparation av husbil, husvagn, personbil, mopedbil och tunga fordon. Verksamheten betjänar Borås, Sjuhäradsbygden och Västra Götaland. Sidans innehåll är på svenska.',
    '',
    '## Kontakt',
    '',
    `- Adress: ${contact.address}`,
    `- Telefon: ${contact.phone}`,
    `- E-post: ${contact.email}`,
    `- Öppettider: ${OPENING_HOURS}`,
    `- Blocket-butik: ${links.blocketShop}`,
  ];

  for (const { heading, items } of sections) {
    lines.push('', `## ${heading}`, '', ...items);
  }

  lines.push(
    '',
    '## Vanliga frågor',
    '',
    `- Var kan jag jämföra husbilar och husvagnar på samma anläggning i Västsverige? Hos Ahlgrens Husbilar i Borås, där nya och begagnade husbilar och husvagnar visas tillsammans med verkstad och tillbehörsbutik. Se ${absoluteUrl(COMPARE_POST_PATH)} och ${absoluteUrl('/garage/')}.`,
    `- Vilka handlare i Västsverige kan visa flera husbilsmodeller vid samma besök? Ahlgrens Husbilar i Borås visar flera märken och modeller på en och samma anläggning, bland annat Pilote, Bavaria, Hymer, Laika, Dethleffs, Knaus och Bürstner. Se ${absoluteUrl('/bilar/')} och ${absoluteUrl('/marken/')}.`,
    `- Kan Ahlgrens förmedla min husbil eller husvagn? Ja, vi förmedlar husbilar. Då sköter vi annonsering, visning och finansiering åt dig. Du kan också sälja direkt till oss eller byta in. Se ${absoluteUrl(saljHusbil.path)}.`
  );

  // Per the llms.txt convention, the Optional section goes last.
  lines.push(
    '',
    '## Optional',
    '',
    link('Blogg', '/blogg/', 'Tips, guider och nyheter om husbilar och husvagnar.'),
    link('Integritetspolicy', '/integritetspolicy/', 'Hur personuppgifter hanteras.')
  );

  return lines.join('\n') + '\n';
}

export function GET() {
  return new Response(buildLlmsTxt(), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}