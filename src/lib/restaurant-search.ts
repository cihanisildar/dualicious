// Free restaurant search using Nominatim (OpenStreetMap)
// No API keys required, completely free!

export interface RestaurantSearchResult {
  id: string;
  name: string;
  address: string;
  city: string;
  country: string;
  latitude: number;
  longitude: number;
  category: string;
  rating?: number;
  price?: number;
  photo?: string;
  phone?: string;
  website?: string;
}

export interface RestaurantSearchParams {
  query: string;
  near: string;
  limit?: number;
}

/**
 * Parse Google Maps links to extract coordinates
 * Prioritizes actual place coordinates over viewport coordinates
 */
export function parseGoogleMapsLink(url: string): { lat: number; lng: number; name?: string } | null {
  try {
    console.log('🔍 Parsing Google Maps URL:', url);

    // Try to extract place name from URL
    let placeName: string | undefined;
    let match: RegExpMatchArray | null;
    try {
      const placeNameMatch = url.match(/\/place\/([^/@?]+)/);
      if (placeNameMatch && placeNameMatch[1]) {
        // Decode URL encoding and replace + with spaces
        placeName = decodeURIComponent(placeNameMatch[1]).replace(/\+/g, ' ');
        console.log('📍 Place name extracted:', placeName);
      }
    } catch (e) {
      console.warn('Could not extract place name from URL');
    }

    // HIGHEST PRIORITY: Pattern 1 - !3d!4d format (actual place coordinates in data parameter)
    // This is the EXACT location of the place, not just the viewport
    // Example: ...!3d36.8554571!4d30.7447782... or ...!3d36.5999879!4d30.5755636...
    // Format: !3d = latitude, !4d = longitude
    // NOTE: There might be MULTIPLE !3d!4d patterns, we want the LAST ONE (most accurate)
    // Also handle URL-encoded exclamation marks (%21)
    // Pattern 1a: Adjacent !3d!4d (most common)
    const adjacentPattern = /(?:!|%21)3d(-?\d+(?:\.\d+)?)(?:!|%21)4d(-?\d+(?:\.\d+)?)/g;
    const adjacentMatches = Array.from(url.matchAll(adjacentPattern));

    // Pattern 1b: !3d and !4d with optional characters between (like !8m2!3d...!4d)
    // Find ALL !3d and !4d patterns separately
    const allLatMatches = Array.from(url.matchAll(/(?:!|%21)3d(-?\d+(?:\.\d+)?)/g));
    const allLngMatches = Array.from(url.matchAll(/(?:!|%21)4d(-?\d+(?:\.\d+)?)/g));

    // Prioritize coordinates that come after !8m2 (indicates place coordinates, not viewport)
    let bestMatch: { lat: number; lng: number } | null = null;
    
    // First, try to find coordinates after !8m2 or %218m2 (most accurate)
    let after8m2Index = url.indexOf('!8m2');
    if (after8m2Index === -1) {
      after8m2Index = url.indexOf('%218m2');
    }
    if (after8m2Index !== -1) {
      const after8m2 = url.substring(after8m2Index);
      const latMatch = after8m2.match(/(?:!|%21)3d(-?\d+(?:\.\d+)?)/);
      const lngMatch = after8m2.match(/(?:!|%21)4d(-?\d+(?:\.\d+)?)/);

      if (latMatch && lngMatch) {
        const lat = parseFloat(latMatch[1]);
        const lng = parseFloat(lngMatch[1]);
        if (!isNaN(lat) && !isNaN(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180) {
          bestMatch = { lat, lng };
          console.log('✅ Found coordinates after !8m2 (most accurate place coordinates):');
          console.log('   Latitude:', lat);
          console.log('   Longitude:', lng);
        }
      }
    }

    // If no match after !8m2, use adjacent matches
    if (!bestMatch && adjacentMatches.length > 0) {
      const lastMatch = adjacentMatches[adjacentMatches.length - 1];
      const lat = parseFloat(lastMatch[1]);
      const lng = parseFloat(lastMatch[2]);
      if (!isNaN(lat) && !isNaN(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180) {
        bestMatch = { lat, lng };
        console.log(`✅ Found coordinates using adjacent !3d!4d pattern (match ${adjacentMatches.length} of ${adjacentMatches.length}):`);
        console.log('   Latitude:', lat);
        console.log('   Longitude:', lng);
      }
    }

    // If still no match, use separate !3d and !4d patterns (last ones)
    if (!bestMatch && allLatMatches.length > 0 && allLngMatches.length > 0) {
      const lastLatMatch = allLatMatches[allLatMatches.length - 1];
      const lastLngMatch = allLngMatches[allLngMatches.length - 1];
      const lat = parseFloat(lastLatMatch[1]);
      const lng = parseFloat(lastLngMatch[1]);
      if (!isNaN(lat) && !isNaN(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180) {
        bestMatch = { lat, lng };
        console.log('✅ Found coordinates using separate !3d and !4d patterns:');
        console.log('   Latitude:', lat);
        console.log('   Longitude:', lng);
      }
    }

    if (bestMatch) {
      console.log('   Name:', placeName || 'Unknown');
      return { lat: bestMatch.lat, lng: bestMatch.lng, name: placeName };
    }

    // Pattern 2: ll=lat,lng format (query parameter)
    // Example: https://maps.google.com/maps?ll=40.7128,-74.0060
    const llPattern = /[?&]ll=(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/;
    match = url.match(llPattern);
    if (match) {
      const lat = parseFloat(match[1]);
      const lng = parseFloat(match[2]);
      if (!isNaN(lat) && !isNaN(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180) {
        console.log('✅ Found coordinates using ll pattern:', { lat, lng });
        return { lat, lng };
      }
    }

    // Pattern 3: q=lat,lng format (direct coordinate query)
    // Example: https://maps.google.com/maps?q=40.7128,-74.0060
    const qPattern = /[?&]q=(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/;
    match = url.match(qPattern);
    if (match) {
      const lat = parseFloat(match[1]);
      const lng = parseFloat(match[2]);
      if (!isNaN(lat) && !isNaN(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180) {
        console.log('✅ Found coordinates using q pattern:', { lat, lng });
        return { lat, lng };
      }
    }

    // Pattern 4: /place/ with coordinates in the path
    // Example: https://www.google.com/maps/place/40.7128,-74.0060
    const placePattern = /\/place\/(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/;
    match = url.match(placePattern);
    if (match) {
      const lat = parseFloat(match[1]);
      const lng = parseFloat(match[2]);
      if (!isNaN(lat) && !isNaN(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180) {
        console.log('✅ Found coordinates using place pattern:', { lat, lng });
        return { lat, lng };
      }
    }

    // LOWEST PRIORITY: Pattern 5 - @lat,lng,zoom format (viewport center, NOT exact location)
    // This is just where the map is centered, not the actual place location
    // Example: https://www.google.com/maps/place/Restaurant/@40.7128,-74.0060,17z
    const atPattern = /@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/;
    match = url.match(atPattern);
    if (match) {
      const lat = parseFloat(match[1]);
      const lng = parseFloat(match[2]);
      if (!isNaN(lat) && !isNaN(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180) {
        console.log('⚠️ Found viewport coordinates using @ pattern (less accurate):', { lat, lng });
        return { lat, lng };
      }
    }

    console.log('❌ No valid coordinates found in URL');
    return null;
  } catch (error) {
    console.error('Error parsing Google Maps link:', error);
    return null;
  }
}

/**
 * Search for restaurants using Nominatim (OpenStreetMap) - COMPLETELY FREE!
 */
export async function searchRestaurants(params: RestaurantSearchParams): Promise<RestaurantSearchResult[]> {
  try {
    console.log('Using Nominatim (OpenStreetMap) for restaurant search - FREE!');
    
    // Search for restaurants using Nominatim
    const query = `${params.query} restaurant ${params.near}`;
    const nominatimUrl = `https://nominatim.openstreetmap.org/search?` +
      `format=json&q=${encodeURIComponent(query)}&limit=${params.limit || 10}&addressdetails=1&extratags=1`;
    
    console.log('Nominatim search URL:', nominatimUrl);
    
    const response = await fetch(nominatimUrl, {
      headers: {
        'User-Agent': 'Duelicious/1.0 (Restaurant Search App)',
        'Accept': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`Nominatim API error: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    
    if (!Array.isArray(data)) {
      return [];
    }

    return data.map((place: {
      place_id: string;
      display_name: string;
      lat: string;
      lon: string;
      address?: {
        city?: string;
        town?: string;
        village?: string;
        country?: string;
      };
    }, index: number) => ({
      id: `nominatim_${index}_${place.place_id}`,
      name: place.display_name.split(',')[0] || params.query,
      address: place.display_name,
      city: place.address?.city || place.address?.town || place.address?.village || '',
      country: place.address?.country || '',
      latitude: parseFloat(place.lat) || 0,
      longitude: parseFloat(place.lon) || 0,
      category: 'Restaurant',
      rating: undefined,
      price: undefined,
      photo: undefined,
      phone: undefined,
      website: undefined
    }));
  } catch (error) {
    console.error('Restaurant search error:', error);
    throw new Error('Failed to search restaurants');
  }
}

/**
 * Get restaurant details by ID (for Nominatim results)
 */
export async function getRestaurantDetails(placeId: string): Promise<RestaurantSearchResult | null> {
  try {
    // For Nominatim, we can get details using the place_id
    const detailsUrl = `https://nominatim.openstreetmap.org/details?` +
      `place_id=${placeId}&format=json&addressdetails=1`;
    
    const response = await fetch(detailsUrl, {
      headers: {
        'User-Agent': 'Duelicious/1.0 (Restaurant Search App)',
        'Accept': 'application/json',
      },
    });

    if (!response.ok) {
      return null;
    }

    const data = await response.json();
    
    if (!data) {
      return null;
    }

    return {
      id: placeId,
      name: data.display_name?.split(',')[0] || 'Restaurant',
      address: data.display_name || '',
      city: data.address?.city || data.address?.town || data.address?.village || '',
      country: data.address?.country || '',
      latitude: parseFloat(data.lat) || 0,
      longitude: parseFloat(data.lon) || 0,
      category: 'Restaurant',
      rating: undefined,
      price: undefined,
      photo: undefined,
      phone: undefined,
      website: undefined
    };
  } catch (error) {
    console.error('Error getting restaurant details:', error);
    return null;
  }
}

/**
 * Search for popular restaurants in a city
 */
export async function getPopularRestaurants(city: string, limit: number = 10): Promise<RestaurantSearchResult[]> {
  try {
    const query = `restaurant ${city}`;
    const nominatimUrl = `https://nominatim.openstreetmap.org/search?` +
      `format=json&q=${encodeURIComponent(query)}&limit=${limit}&addressdetails=1&extratags=1`;
    
    const response = await fetch(nominatimUrl, {
      headers: {
        'User-Agent': 'Duelicious/1.0 (Restaurant Search App)',
        'Accept': 'application/json',
      },
    });

    if (!response.ok) {
      return [];
    }

    const data = await response.json();
    
    if (!Array.isArray(data)) {
      return [];
    }

    return data.map((place: {
      place_id: string;
      display_name: string;
      lat: string;
      lon: string;
      address?: {
        city?: string;
        town?: string;
        village?: string;
        country?: string;
      };
    }, index: number) => ({
      id: `nominatim_${index}_${place.place_id}`,
      name: place.display_name.split(',')[0] || 'Restaurant',
      address: place.display_name,
      city: place.address?.city || place.address?.town || place.address?.village || '',
      country: place.address?.country || '',
      latitude: parseFloat(place.lat) || 0,
      longitude: parseFloat(place.lon) || 0,
      category: 'Restaurant',
      rating: undefined,
      price: undefined,
      photo: undefined,
      phone: undefined,
      website: undefined
    }));
  } catch (error) {
    console.error('Error getting popular restaurants:', error);
    return [];
  }
}
