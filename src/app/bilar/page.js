// src/app/bilar/page.js  (no 'use client')
import { canonical } from '@/lib/seo';
import { fetchAllCars } from '@/lib/get-cars';   // use whichever function returns your list
import CarsBrowser from './CarsBrowser';

export const metadata = {
  alternates: canonical('/bilar/'),
  title: 'Husbilar & husvagnar till salu i Borås',
  description: 'Se alla husbilar och husvagnar till salu hos Ahlgrens Husbilar i Borås.',
};

export default async function BilarPage() {
  const cars = await fetchAllCars();
  const cards = cars.map((c) => ({
    slug: c.slug,
    href: `/bilar/${c.meta?._car_is_new === 'yes' ? 'nytt' : 'begagnat'}/${c.slug}/`,
    title: c.title.rendered,
    year: c.meta?._car_year,
    type: c.meta?._car_vehicle_type,
    imageUrl: c._embedded?.['wp:featuredmedia']?.[0]?.source_url || null,
  }));
  return <CarsBrowser cars={cards} />;
}