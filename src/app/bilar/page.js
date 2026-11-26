import { canonical } from '@/lib/seo';
import BilarPage from '@/components/bilarPage';
import '@/styles/bilarPage.css';
import { getAllCars } from '@/lib/get-cars';

export const metadata = {
  alternates: canonical('/bilar/'),
  title: 'Fordon i lager – Nya & begagnade husbilar & husvagnar | Ahlgrens',
  description:
    'Se alla lagerförda husbilar och husvagnar i Borås för snabb leverans. Jämför helintegrerade, halvintegrerade, plåtisar och barnkammarvagnar – med inbyte och finansiering.',
  openGraph: {
    title: 'Fordon i lager – Husbilar & husvagnar hos Ahlgrens i Borås',
    description:
      'Utforska vårt aktuella lager av nya och begagnade husbilar och husvagnar från Pilote, Hymer, Bavaria, Knaus och Bürstner.',
    url: 'https://www.ahlgrens.eu/bilar/',
    type: 'website',
  },
};

export default async function Page() {
  const cars = await getAllCars();
  console.log('[bilar] cars:', cars.length, '| with meta:', cars.filter(c => c.meta).length);
  return <BilarPage cars={cars} initialFilter="all" />;
}