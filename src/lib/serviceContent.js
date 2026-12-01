// Single source for /service/: the page renders these and allverkstadJsonLd()
// reads the same FAQ_ITEMS, so visible copy and schema cannot drift.

export const BOOKING_HREF = '/service/boka-service/';

export const service = {
  path: '/service/',
  name: 'Ahlgrens Husbilar',
  title: 'Bilservice & Husbilsverkstad i Borås – Service, Fukttest | Ahlgrens',
  description:
    'Verkstad i Borås för bilservice och personbilsservice med bibehållen nybilsgaranti, husbilsverkstad, fukttest, mopedbil och tunga fordon i Västra Götaland.',
};

export const AREAS = ['Borås', 'Västra Götaland', 'Sjuhäradsbygden'];

export const SUMMARY =
  'Ahlgrens i Borås erbjuder en komplett allverkstad för bilservice, reparation och underhåll av personbilar, husbilar, husvagnar, mopedbilar och tunga fordon i Västra Götaland. På vår anläggning i Borås kombinerar vi märkesoberoende verkstadsservice, fukttest och eftermontering av tillbehör med försäljning av nya och begagnade fritidsfordon under samma tak.';

export const BILSERVICE = {
  title: 'Bilservice och Personbilsservice i Borås',
  text: 'Behöver din bil service, men vill inte vänta på tid hos märkesverkstaden? Hos oss i Borås får du bilservice och personbilsservice för alla vanliga märken, med tydlig information om vad som behöver göras och vad det kostar innan vi börjar. Vi hjälper bilägare i Borås och Sjuhäradsbygden att hålla bilen säker och pålitlig, år efter år.',
};

export const BILSERVICE_ITEMS = [
  {
    title: 'Service med bibehållen nybilsgaranti',
    text: 'Du kan serva din nya bil hos oss och ändå behålla nybilsgarantin. Vi följer tillverkarens serviceprogram, använder rätt olja och delar och dokumenterar varje service.',
  },
  {
    title: 'Oljeservice',
    text: 'Oljebyte och filterbyte med olja som uppfyller tillverkarens krav. En regelbunden oljeservice skyddar motorn och håller bränsleförbrukningen nere.',
  },
  {
    title: 'Bromsservice',
    text: 'Vi kontrollerar och byter bromsbelägg, bromsskivor och bromsvätska, och reparerar bromsar som låter, vibrerar eller känns sega.',
  },
  {
    title: 'Kamremsbyte',
    text: 'Kamremsbyte enligt tillverkarens intervall, ofta tillsammans med vattenpump och spännrulle. Ett byte i tid är billigare än en motorskada.',
  },
  {
    title: 'Felsökning',
    text: 'Lyser motorlampan eller beter sig bilen konstigt? Vi felsöker med diagnosutrustning, läser av felkoder och förklarar vad felet beror på.',
  },
  {
    title: 'AC-service, däck och underhåll',
    text: 'Vi hjälper dig även med AC-service, hjul- och däckbyte och löpande underhåll, så att bilen är redo för både sommarvärme och vinterväglag.',
  },
];

export const HUSBIL = {
  title: 'Service och Reparation av Husbil och Husvagn i Borås',
  text: 'Vi utför schemalagd service, felsökning och reparationer för samtliga ledande husbils- och husvagnsmärken, inklusive Adria, Pilote, Bürstner, Knaus, Dethleffs, LMC och Carthago. Oavsett om du behöver motordiagnostik, bromsservice eller åtgärder i bodelen hjälper våra tekniker dig inför säsongen.',
};

export const HUSBIL_SERVICES = [
  {
    title: 'Fukttest, Gasolkontroll och Bodelsteknik',
    text: 'Regelbunden kontroll av fukt och gasol är avgörande för fordonets livslängd och garanti. Vi genomför noggranna fukttester, täthetskontroller samt service av värmesystem (Alde och Truma), luftkonditionering, kylskåp och elsystem.',
  },
  {
    title: 'Eftermontering av Dragkrok, Solceller och Tillbehör',
    text: 'Vill du utrusta din husbil inför längre resor? Vi utför professionell eftermontering av dragkrok, solcellspaneler, backkamera, markiser och extra bodelsbatterier anpassat efter ditt fordons lastvikt och specifikationer.',
  },
];

export const MOPEDBIL = {
  title: 'Mopedbilsverkstad och Service av Mopedbil i Borås',
  text: 'Vår verkstad i Borås har lång erfarenhet av service och reparationer av mopedbilar samt mopeder. Vi tar hand om allt från regelbunden olje- och filterservice till variatorbyte, bromsrenovering och akut felsökning med reservdelar anpassade för nordiskt klimat.',
};

export const TUNGA = {
  title: 'Reparation av Tunga Fordon och Anläggningsmaskiner i Borås',
  text: 'Utöver fritidsfordon fungerar vår allverkstad som en pålitlig servicepartner för företag och entreprenörer i Sjuhäradsbygden. Vi utför mekaniska reparationer, hydraulikarbeten och löpande underhåll på lastbilar, transportbilar, traktorer och anläggningsmaskiner.',
};

export const FAQ_TITLE = 'Vanliga Frågor om Verkstad, Service och Fritidsfordon i Västsverige';

export const FAQ_ITEMS = [
  {
    question: 'Kan jag göra bilservice hos er i Borås och ändå behålla nybilsgarantin?',
    answer:
      'Ja. Vi utför bilservice och personbilsservice enligt tillverkarens serviceprogram, med rätt olja, filter och dokumentation, så att du kan behålla nybilsgarantin utan att åka till märkesverkstad. Boka oljeservice, bromsservice eller kamremsbyte via vår bokning så återkommer vi med lediga tider.',
  },
  {
    question: 'Vilka husbils- och husvagnsmärken servar ni på er verkstad i Borås?',
    answer:
      'Vi servar och reparerar de flesta europeiska märken på marknaden, däribland Adria, Pilote, Bürstner, Knaus, Dethleffs, Carthago, LMC, Rapido, Hobby och Laika.',
  },
  {
    question:
      'Kan jag jämföra husbilar och husvagnar samt boka verkstadsservice på samma anläggning i Västsverige?',
    answer:
      'Ja, hos Ahlgrens i Borås samlar vi visningshall för nya och begagnade husbilar och husvagnar tillsammans med en fullutrustad verkstad och tillbehörsbutik på en och samma anläggning.',
  },
  {
    question: 'Hur bokar jag verkstadstid eller eftermontering av dragkrok i Borås?',
    answer:
      'Kontakta vår kundmottagning direkt via telefon eller formuläret på vår kontaktsida med ditt registreringsnummer och önskade åtgärder, så återkommer vi med prisförslag och lediga tider.',
  },
];

export const CLOSING = {
  title: 'Boka Verkstadstid i Borås',
  text: 'Behöver du boka service inför resan, genomföra ett fukttest eller reparera din mopedbil? Hör av dig till oss på Ahlgrens i Borås så hjälper vi dig snabbt vidare.',
};