import { wpFetch } from './wpFetch';
import { WP_API_URL } from './constants';

export async function getAllCars() {
  const res = await wpFetch(`${WP_API_URL}/car_listing?per_page=100&_embed`, {
    cache: 'force-cache',
  });

  if (!res.ok) {
    throw new Error(
      `car_listing fetch failed: ${res.status} ${res.statusText}. ` +
      `Check WP_API_USER / WP_API_APP_PASSWORD and the API lock.`
    );
  }

  const cars = await res.json();
  if (!Array.isArray(cars) || cars.length === 0) {
    throw new Error('car_listing returned no cars, refusing to build an empty inventory');
  }
  return cars;
}