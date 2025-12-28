'use client';

import { useEffect, useState, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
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
        width: 48px;
        height: 48px;
        background: linear-gradient(135deg, #f97316 0%, #dc2626 100%);
        border-radius: 50%;
        border: 4px solid white;
        box-shadow: 0 10px 25px rgba(0,0,0,0.3);
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 24px;
        animation: pulse 2s infinite;
      ">
        🍽️
      </div>
      <div style="
        position: absolute;
        bottom: -8px;
        left: 50%;
        transform: translateX(-50%);
        width: 8px;
        height: 24px;
        background: linear-gradient(to bottom, #f97316 0%, transparent 100%);
      "></div>
    </div>
  `,
  iconSize: [48, 48],
  iconAnchor: [24, 48],
  popupAnchor: [0, -48],
});

interface LeafletMapProps {
  city: string;
  country: string;
  restaurant?: string;
  coordinates?: { lat: number; lng: number };
  onLocationFound?: (lat: number, lng: number) => void;
}

// Component to handle map flying/centering when coordinates change
function MapController({ coordinates }: { coordinates: { lat: number; lng: number } | null }) {
  const map = useMap();
  const prevCoordsRef = useRef<string | null>(null);

  useEffect(() => {
    if (coordinates) {
      const coordsKey = `${coordinates.lat},${coordinates.lng}`;
      
      // Only fly if coordinates have changed
      if (prevCoordsRef.current !== coordsKey) {
        console.log('📍 MapController: Flying to new coordinates:', coordinates);
        map.flyTo([coordinates.lat, coordinates.lng], 18, {
          duration: 2,
        });
        prevCoordsRef.current = coordsKey;
      }
    }
  }, [coordinates, map]);

  return null;
}

export default function LeafletMap({
  city,
  country,
  restaurant,
  coordinates: directCoordinates,
  onLocationFound
}: LeafletMapProps) {
  const [coordinates, setCoordinates] = useState<{ lat: number; lng: number } | null>(null);
  const [isGeocoding, setIsGeocoding] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const processedCoordinatesRef = useRef<string | null>(null);

  useEffect(() => {
    const handleLocation = async () => {
      // If we have direct coordinates from search, use them immediately
      if (directCoordinates) {
        const coordsKey = `${directCoordinates.lat},${directCoordinates.lng}`;
        
        // Always update if coordinates have changed
        if (processedCoordinatesRef.current !== coordsKey) {
          console.log('🗺️ Leaflet: Received new coordinates:', directCoordinates);
          setCoordinates(directCoordinates);
          onLocationFound?.(directCoordinates.lat, directCoordinates.lng);
          processedCoordinatesRef.current = coordsKey;
        } else {
          // Even if coordinates are the same, ensure state is set (in case of re-render)
          setCoordinates(directCoordinates);
        }
        return;
      }

      // Clear coordinates if directCoordinates is removed
      if (!directCoordinates && coordinates) {
        console.log('🗺️ Leaflet: Clearing coordinates (directCoordinates removed)');
        setCoordinates(null);
        processedCoordinatesRef.current = null;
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
              'User-Agent': 'Duelicious/1.0',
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
  }, [city, country, restaurant, directCoordinates]);

  return (
    <div className="relative w-full h-[400px] rounded-xl overflow-hidden border-2 border-gray-200 shadow-lg">
      <style>{`
        @keyframes pulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.05); }
        }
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
            <Marker position={[coordinates.lat, coordinates.lng]} icon={restaurantIcon}>
              <Popup>
                <div className="text-center p-2">
                  <div className="text-2xl mb-2">🍽️</div>
                  <div className="font-semibold text-gray-900 text-sm">
                    {restaurant || 'Restaurant Location'}
                  </div>
                  <div className="text-xs text-gray-600 mt-1">
                    {city && country ? `${city}, ${country}` : 'Location from Google Maps'}
                  </div>
                  <div className="text-xs text-gray-500 mt-1">
                    {coordinates.lat.toFixed(6)}, {coordinates.lng.toFixed(6)}
                  </div>
                </div>
              </Popup>
            </Marker>
            <MapController coordinates={coordinates} />
          </>
        )}
      </MapContainer>

      {/* Status Overlay */}
      <div className="absolute top-4 left-4 bg-white/95 backdrop-blur-sm rounded-lg shadow-lg px-4 py-2 border border-gray-200 z-[1000]">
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
