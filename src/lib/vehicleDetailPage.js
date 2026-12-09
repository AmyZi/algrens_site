import { wpFetch } from '@/lib/wpFetch';
import { pickSimilar } from '@/lib/similar-cars';

const WP_API = process.env.NEXT_PUBLIC_WP_API_URL;

export async function getCarData(slug) {
  try {
    const res = await wpFetch(`${WP_API}/car_listing?slug=${slug}&_embed`, { cache: 'force-cache' });
    if (!res.ok) return null;
    const data = await res.json();
    return data?.[0] ?? null;
  } catch {
    return null;
  }
}

export async function getSimilarCars(currentCar) {
  try {
    const res = await wpFetch(`${WP_API}/car_listing?per_page=100`, { cache: 'force-cache' });
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data) ? pickSimilar(currentCar, data) : [];
  } catch {
    return [];
  }
}