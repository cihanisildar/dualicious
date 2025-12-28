'use client';

import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix for default marker icons in Leaflet
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

const DefaultIcon = L.icon({
  iconUrl: icon.src,
  shadowUrl: iconShadow.src,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

L.Marker.prototype.options.icon = DefaultIcon;

// Custom restaurant icon
const restaurantIcon = L.divIcon({
  className: 'custom-restaurant-marker',
  html: `
    <div style="position: relative;">
      <div style="
        width: 40px;
        height: 40px;
        background: #f97316;
        border-radius: 50%;
        border: 4px solid white;
        box-shadow: 0 8px 20px rgba(0,0,0,0.3);
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 20px;
      ">
        📍
      </div>
    </div>
  `,
  iconSize: [40, 40],
  iconAnchor: [20, 40],
});

interface LocationPickerMapProps {
  city: string;
  country: string;
  restaurant?: string;
  coordinates?: { lat: number; lng: number };
  onLocationFound?: (lat: number, lng: number) => void;
}

// Component to handle map flying/centering - only on initial load
function MapController({ coordinates }: { coordinates: { lat: number; lng: number } | null }) {
  const map = useMap();
  const [hasFlown, setHasFlown] = useState(false);

  useEffect(() => {
    if (coordinates && !hasFlown) {
      console.log('📍 Map flying to:', coordinates);
      map.flyTo([coordinates.lat, coordinates.lng], 18, {
        duration: 2,
      });
      setHasFlown(true);
    }
  }, [coordinates, map, hasFlown]);

  return null;
}

export default function LocationPickerMap({
  city,
  country,
  restaurant,
  coordinates: directCoordinates,
  onLocationFound
}: LocationPickerMapProps) {
  const [coordinates, setCoordinates] = useState<{ lat: number; lng: number } | null>(null);
  const [isGeocoding, setIsGeocoding] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const handleLocation = async () => {
      // If we have direct coordinates from search, use them immediately
      if (directCoordinates) {
        console.log('🗺️ LocationPickerMap: Received direct coordinates:', {
          lat: directCoordinates.lat,
          lng: directCoordinates.lng
        });
        setCoordinates(directCoordinates);
        onLocationFound?.(directCoordinates.lat, directCoordinates.lng);
        return;
      }

      // Only require city/country for geocoding, not for direct coordinates
      if (!city.trim() || !country.trim()) {
        setCoordinates(null);
        setError(null);
        return;
      }

      // Otherwise, geocode using Nominatim
      setIsGeocoding(true);
      setError(null);

      try {
        // Build search query
        const query = restaurant
          ? `${restaurant}, ${city}, ${country}`
          : `${city}, ${country}`;

        // Use Nominatim (OpenStreetMap) geocoding service - it's free!
        const response = await fetch(
          `https://nominatim.openstreetmap.org/search?` +
          `format=json&q=${encodeURIComponent(query)}&limit=1`,
          {
            headers: {
              'Accept': 'application/json',
            }
          }
        );

        const data = await response.json();

        if (data && data.length > 0) {
          const coords = {
            lat: parseFloat(data[0].lat),
            lng: parseFloat(data[0].lon),
          };
          setCoordinates(coords);
          onLocationFound?.(coords.lat, coords.lng);
        } else {
          setError('Location not found. Please check your city and country.');
          setCoordinates(null);
        }
      } catch (err) {
        console.error('Geocoding error:', err);
        setError('Failed to find location. Please try again.');
        setCoordinates(null);
      } finally {
        setIsGeocoding(false);
      }
    };

    // Debounce the geocoding (only if no direct coordinates)
    const timeoutId = setTimeout(() => {
      handleLocation();
    }, directCoordinates ? 0 : 800);

    return () => clearTimeout(timeoutId);
  }, [city, country, restaurant, directCoordinates, onLocationFound]);

  return (
    <div className="relative w-full h-[400px] rounded-xl overflow-hidden border-2 border-gray-200 shadow-lg">
      <style>{`
        .leaflet-container {
          width: 100%;
          height: 100%;
        }
      `}</style>

      <MapContainer
        center={[20, 0]}
        zoom={2}
        style={{ width: '100%', height: '100%' }}
        scrollWheelZoom={true}
        zoomControl={true}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          maxZoom={19}
        />

        {coordinates && (
          <>
            <Marker position={[coordinates.lat, coordinates.lng]} icon={restaurantIcon} />
            <MapController coordinates={coordinates} />
          </>
        )}
      </MapContainer>

      {/* Status Overlay - with pointer-events-none to not block map */}
      <div className="absolute top-4 left-4 bg-white/95 backdrop-blur-sm rounded-lg shadow-lg px-4 py-2 border border-gray-200 z-[1000] pointer-events-none">
        {isGeocoding ? (
          <div className="flex items-center gap-2">
            <div className="animate-spin rounded-full h-4 w-4 border-2 border-orange-500 border-t-transparent" />
            <span className="text-sm text-gray-700 font-medium">Finding location...</span>
          </div>
        ) : error ? (
          <div className="flex items-center gap-2">
            <span className="text-red-500">⚠️</span>
            <span className="text-sm text-red-600 font-medium">{error}</span>
          </div>
        ) : coordinates ? (
          <div className="flex items-center gap-2">
            <span className="text-green-500">✓</span>
            <span className="text-sm text-green-600 font-medium">
              {directCoordinates ? 'Exact location from Google Maps!' : 'Location found!'}
            </span>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <span className="text-gray-400">📍</span>
            <span className="text-sm text-gray-500">Enter city and country to preview location</span>
          </div>
        )}
      </div>
    </div>
  );
}
