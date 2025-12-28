'use server';

import { searchRestaurants as searchRestaurantsAPI, parseGoogleMapsLink, type RestaurantSearchResult } from '@/lib/restaurant-search';

export async function searchRestaurantsAction(params: {
  query: string;
  near: string;
  limit?: number;
}): Promise<RestaurantSearchResult[]> {
  try {
    console.log('Server action: Searching restaurants with Nominatim (FREE):', params);
    const results = await searchRestaurantsAPI(params);
    console.log('Server action: Found', results.length, 'restaurants');
    return results;
  } catch (error) {
    console.error('Server action error:', error);
    throw new Error('Failed to search restaurants');
  }
}

export async function parseGoogleMapsLinkAction(url: string): Promise<{ lat: number; lng: number; name?: string } | null> {
  try {
    console.log('Server action: Parsing Google Maps link:', url);
    const result = parseGoogleMapsLink(url);
    console.log('Server action: Parsed coordinates:', result);
    return result;
  } catch (error) {
    console.error('Server action error:', error);
    throw new Error('Failed to parse Google Maps link');
  }
}
