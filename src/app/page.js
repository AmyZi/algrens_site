import { canonical } from '@/lib/seo';
import HomePage from '@/components/HomePage'; 
import { getAllCars,  toTradeInOptions  } from '@/lib/get-cars';
import { getFeaturedBlogPosts } from '@/lib/getBlogPosts';

export const metadata = {
  alternates: canonical('/'),
  title: 'Nya & begagnade husbilar i Borås | Husvagnar & service – Ahlgrens Husbilar',
  description:
    'Köp nya och begagnade husbilar och husvagnar i Borås. Auktoriserad återförsäljare av bland annat Pilote, Hymer, Bavaria och Knaus. Verkstad och bilservice på plats.',
  openGraph: {
    title: 'Ahlgrens Husbilar: nya & begagnade husbilar, husvagnar och service',
    description:
      'Nya och begagnade husbilar och husvagnar i Borås, plus verkstad och service. Auktoriserad återförsäljare av Pilote, Hymer, Bavaria, Knaus med flera.',
    type: 'website',
  },
};

export default async function Page() {
  const cars = await getAllCars();
  const blogPosts = await getFeaturedBlogPosts(3);
  const tradeInVehicles = toTradeInOptions(cars);
  return <HomePage cars={cars} blogPosts={blogPosts} tradeInVehicles={tradeInVehicles} />;
}