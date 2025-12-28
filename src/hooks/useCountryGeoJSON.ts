'use client'

import { useQuery } from '@tanstack/react-query'

// Country name mappings for common variations
const countryNameMap: Record<string, string> = {
  'usa': 'United States',
  'united states': 'United States',
  'uk': 'United Kingdom',
  'united kingdom': 'United Kingdom',
  'uae': 'United Arab Emirates',
  'united arab emirates': 'United Arab Emirates',
  // Turkish aliases
  'türkiye': 'Turkey',
  'turkiye': 'Turkey',
  'turkey': 'Turkey',
  'macaristan': 'Hungary',
  'almanya': 'Germany',
  'ingiltere': 'United Kingdom',
  'amerika birleşik devletleri': 'United States',
  'amerikan birleşik devletleri': 'United States',
  'amerikan birleşik devletleri (abd)': 'United States',
  'abd': 'United States',
  'fransa': 'France',
  'ispanya': 'Spain',
  'italya': 'Italy',
  'yunanistan': 'Greece',
  'avusturya': 'Austria',
  'avusturalya': 'Australia',
  'avustralya': 'Australia',
  'hırvatistan': 'Croatia',
  'çekya': 'Czech Republic',
  'çek cumhuriyeti': 'Czech Republic',
  'isviçre': 'Switzerland',
  'isvicre': 'Switzerland',
  'çin': 'China',
  'japonya': 'Japan',
}

async function fetchCountryGeoJSON(countryName: string): Promise<any> {
  if (!countryName || countryName === 'all') {
    return null
  }

  // Normalize country name
  const normalizedName = countryNameMap[countryName.toLowerCase()] || countryName
  let countryCode: string | null = null

  // Try to get country code from REST Countries API
  try {
    const countryResponse = await fetch(
      `https://restcountries.com/v3.1/name/${encodeURIComponent(normalizedName)}?fields=cca2,cca3,name`
    )
    if (countryResponse.ok) {
      const countryData = await countryResponse.json()
      countryCode = countryData[0]?.cca2?.toLowerCase() || countryData[0]?.cca3?.toLowerCase()
    }
  } catch (error) {
    // Silently fail and continue without country code
  }

  // Fetch GeoJSON from Natural Earth data (more reliable)
  try {
    const geoJsonResponse = await fetch(
      `https://raw.githubusercontent.com/holtzy/D3-graph-gallery/master/DATA/world.geojson`
    )
    
    if (geoJsonResponse.ok) {
      const allCountries = await geoJsonResponse.json()
      const searchName = normalizedName.toLowerCase()
      
      // Find the country in the GeoJSON with multiple name variations
      const country = allCountries.features?.find((f: any) => {
        const props = f.properties
        return (
          props.name?.toLowerCase() === searchName ||
          props.NAME?.toLowerCase() === searchName ||
          props.NAME_LONG?.toLowerCase() === searchName ||
          props.NAME_EN?.toLowerCase() === searchName ||
          props.ADMIN?.toLowerCase() === searchName ||
          (countryCode && props.ISO_A2?.toLowerCase() === countryCode) ||
          (countryCode && props.ISO_A3?.toLowerCase() === countryCode) ||
          props.name?.toLowerCase().includes(searchName) ||
          searchName.includes(props.name?.toLowerCase())
        )
      })
      
      if (country) {
        return { type: 'FeatureCollection', features: [country] }
      }
    }
  } catch (error) {
    // Try fallback service
  }

  // Fallback to alternative service
  try {
    const altResponse = await fetch(
      `https://geojson.xyz/naturalearth-3.1.0/ne_50m_admin_0_countries.geojson`
    )
    if (altResponse.ok) {
      const allCountries = await altResponse.json()
      const searchName = normalizedName.toLowerCase()
      
      const country = allCountries.features?.find((f: any) => {
        const props = f.properties
        return (
          props.NAME?.toLowerCase() === searchName ||
          props.NAME_LONG?.toLowerCase() === searchName ||
          props.NAME_EN?.toLowerCase() === searchName ||
          props.ADMIN?.toLowerCase() === searchName ||
          (countryCode && props.ISO_A2?.toLowerCase() === countryCode) ||
          (countryCode && props.ISO_A3?.toLowerCase() === countryCode) ||
          props.NAME?.toLowerCase().includes(searchName) ||
          searchName.includes(props.NAME?.toLowerCase())
        )
      })
      
      if (country) {
        return { type: 'FeatureCollection', features: [country] }
      }
    }
  } catch (error) {
    // Silently handle errors
  }

  return null
}

export function useCountryGeoJSON(countryName?: string) {
  return useQuery({
    queryKey: ['country-geojson', countryName],
    queryFn: () => fetchCountryGeoJSON(countryName || ''),
    enabled: !!countryName && countryName !== 'all',
    staleTime: 1000 * 60 * 60, // Cache for 1 hour
    gcTime: 1000 * 60 * 60 * 24, // Keep in cache for 24 hours
  })
}

