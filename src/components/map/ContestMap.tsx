'use client';

import { useRef, useMemo } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap, GeoJSON } from 'react-leaflet';
import L from 'leaflet';
import { ChallengeResponse } from '@/types/database';
import 'leaflet/dist/leaflet.css';
import { useLanguage } from '@/contexts/LanguageContext';
import { useCountryGeoJSON } from '@/hooks/useCountryGeoJSON';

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

interface ContestMapProps {
  contests: ChallengeResponse[];
  selectedContestId?: string;
  onContestSelect?: (contestId: string) => void;
  selectedCountry?: string;
}

// Create green cluster markers with white numbers
const createClusterIcon = (count: number, isSelected: boolean = false) => {
  const size = isSelected ? 40 : 36;
  const fontSize = count > 99 ? 14 : count > 9 ? 16 : 18;
  const bgColor = '#22c55e'; // green-500
  const borderColor = '#16a34a'; // green-600

  return L.divIcon({
    className: 'custom-cluster-marker',
    html: `
      <div style="
        width: ${size}px;
        height: ${size}px;
        background: ${bgColor};
        border: 3px solid ${borderColor};
        border-radius: 50%;
        box-shadow: 0 2px 8px rgba(0,0,0,0.4);
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: ${fontSize}px;
        font-weight: bold;
        color: white;
        cursor: pointer;
        transition: all 0.2s;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      ">
        ${count}
      </div>
    `,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -size / 2],
  });
};

// Simple marker for single contests
const createSingleMarker = (isSelected: boolean = false) => {
  const size = isSelected ? 32 : 28;
  const bgColor = '#22c55e';
  const borderColor = '#16a34a';

  return L.divIcon({
    className: 'custom-single-marker',
    html: `
      <div style="
        width: ${size}px;
        height: ${size}px;
        background: ${bgColor};
        border: 3px solid ${borderColor};
        border-radius: 50%;
        box-shadow: 0 2px 8px rgba(0,0,0,0.4);
        cursor: pointer;
        transition: all 0.2s;
      ">
      </div>
    `,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -size / 2],
  });
};

// Simple clustering: group nearby contests
const clusterContests = (contests: ChallengeResponse[], clusterDistance: number = 0.5) => {
  const clusters: Array<{ lat: number; lng: number; contests: ChallengeResponse[] }> = [];
  const processed = new Set<string>();

  contests.forEach(contest => {
    if (processed.has(contest.id) || !contest.latitude || !contest.longitude) return;

    const cluster: ChallengeResponse[] = [contest];
    processed.add(contest.id);

    contests.forEach(other => {
      if (processed.has(other.id) || !other.latitude || !other.longitude) return;
      
      const distance = Math.sqrt(
        Math.pow(contest.latitude - other.latitude, 2) +
        Math.pow(contest.longitude - other.longitude, 2)
      );

      if (distance < clusterDistance) {
        cluster.push(other);
        processed.add(other.id);
      }
    });

    // Calculate cluster center
    const avgLat = cluster.reduce((sum, c) => sum + (c.latitude || 0), 0) / cluster.length;
    const avgLng = cluster.reduce((sum, c) => sum + (c.longitude || 0), 0) / cluster.length;

    clusters.push({
      lat: avgLat,
      lng: avgLng,
      contests: cluster,
    });
  });

  return clusters;
};

// Component to handle flying to selected contest
function MapController({ selectedContest }: { selectedContest: ChallengeResponse | null }) {
  const map = useMap();
  const prevContestRef = useRef<string | null>(null);

  // Use a ref to track previous contest and only fly when it changes
  const currentContestId = selectedContest?.id || null;
  if (currentContestId !== prevContestRef.current && selectedContest?.latitude && selectedContest?.longitude) {
    prevContestRef.current = currentContestId;
    map.flyTo(
      [selectedContest.latitude, selectedContest.longitude],
      12,
      { duration: 2 }
    );
  }

  return null;
}

// Component to highlight selected country
function CountryHighlighter({ countryName }: { countryName?: string }) {
  const map = useMap();
  const { data: geoJsonData } = useCountryGeoJSON(countryName);
  const prevCountryRef = useRef<string | null>(null);

  // Fit map to country bounds when data changes
  const currentCountry = countryName || null;
  if (currentCountry !== prevCountryRef.current && geoJsonData?.features?.[0]) {
    prevCountryRef.current = currentCountry;
    try {
      const layer = L.geoJSON(geoJsonData.features[0]);
      map.fitBounds(layer.getBounds(), { padding: [50, 50] });
    } catch (e) {
      // If bounds calculation fails, just show the highlight
    }
  }

  if (!geoJsonData) return null;

  return (
    <GeoJSON
      data={geoJsonData}
      style={{
        fillColor: 'rgba(255, 255, 255, 0.3)',
        fillOpacity: 0.4,
        color: 'rgba(255, 255, 255, 0.8)',
        weight: 2,
        opacity: 0.8,
      }}
    />
  );
}

export default function ContestMap({ contests, selectedContestId, onContestSelect, selectedCountry }: ContestMapProps) {
  const { t } = useLanguage();
  const mapRef = useRef<L.Map | null>(null);

  // Derive selected contest directly from props (no useEffect needed)
  const selectedContest = useMemo(() => {
    if (selectedContestId) {
      return contests.find(c => c.id === selectedContestId) || null;
    }
    return null;
  }, [selectedContestId, contests]);

  // Cluster contests
  const clusters = clusterContests(
    contests.filter(c => c.latitude && c.longitude),
    0.3 // Adjust cluster distance
  );

  return (
    <div className="absolute inset-0 w-full h-full" style={{ width: '100%', height: '100%', backgroundColor: '#3a3a3a' }}>
      <style>{`
        .leaflet-container {
          width: 100% !important;
          height: 100% !important;
          position: absolute !important;
          top: 0 !important;
          left: 0 !important;
          right: 0 !important;
          bottom: 0 !important;
          background: #3a3a3a !important;
          z-index: 0 !important;
        }
        
        /* Ensure parent container also has grayish background */
        .leaflet-container::before {
          content: '';
          position: absolute;
          inset: 0;
          background: #3a3a3a !important;
          z-index: -1;
        }
        
        /* Prevent panning beyond boundaries */
        .leaflet-container.leaflet-touch-zoom {
          touch-action: pan-x pan-y !important;
        }
        
        /* Bright map styling */
        .leaflet-container .leaflet-tile-pane {
          filter: brightness(1.1) contrast(1.1) grayscale(0.1) !important;
        }
        
        /* Make sure tiles are actually visible */
        .leaflet-container .leaflet-tile-pane img {
          opacity: 1 !important;
          visibility: visible !important;
        }
        
        /* Make map tiles visible */
        .leaflet-tile-container img {
          opacity: 1 !important;
          display: block !important;
        }
        
        /* Ensure tiles are loading */
        .leaflet-tile {
          visibility: visible !important;
          opacity: 1 !important;
        }
        
        /* Ensure map panes are visible */
        .leaflet-pane {
          z-index: 1 !important;
        }
        
        .leaflet-map-pane {
          z-index: 1 !important;
        }
        
        .leaflet-tile-pane {
          z-index: 1 !important;
        }
        
        .leaflet-overlay-pane {
          z-index: 2 !important;
        }
        
        .leaflet-marker-pane {
          z-index: 3 !important;
        }
        
        /* Hide default controls */
        .leaflet-control-container {
          display: none !important;
        }
        
        /* Ensure map is interactive */
        .leaflet-container {
          touch-action: pan-x pan-y !important;
          cursor: grab !important;
          width: 100% !important;
          height: 100% !important;
        }
        
        .leaflet-container:active {
          cursor: grabbing !important;
        }
        
        /* Make sure map panes are fully interactive */
        .leaflet-pane,
        .leaflet-map-pane,
        .leaflet-tile-pane {
          pointer-events: auto !important;
        }
        
        .leaflet-popup {
          z-index: 10000 !important;
        }
        
        .custom-cluster-marker:hover,
        .custom-single-marker:hover {
          transform: scale(1.1);
          z-index: 1000;
        }
        
        .custom-popup .leaflet-popup-content-wrapper {
          border-radius: 8px;
          box-shadow: 0 10px 25px rgba(0, 0, 0, 0.5);
          border: 1px solid rgba(255, 255, 255, 0.1);
          background: rgba(0, 0, 0, 0.9);
          backdrop-filter: blur(10px);
          color: white;
        }
        
        .custom-popup .leaflet-popup-content {
          margin: 0;
          padding: 0;
          border-radius: 8px;
        }
        
        .custom-popup .leaflet-popup-tip {
          background: rgba(0, 0, 0, 0.9);
          border: 1px solid rgba(255, 255, 255, 0.1);
        }
        
        /* Hide attribution */
        .leaflet-control-attribution {
          display: none !important;
        }
        
        /* Override any green backgrounds that might appear */
        .leaflet-container,
        .leaflet-pane,
        .leaflet-map-pane,
        .leaflet-tile-pane,
        .leaflet-overlay-pane {
          background-color: #3a3a3a !important;
        }
        
        /* Ensure error tiles and loading states are grayish */
        .leaflet-tile-container img[src=""],
        .leaflet-tile-container img:not([src]) {
          background-color: #3a3a3a !important;
        }
      `}</style>

      <MapContainer
        center={[20, 0]}
        zoom={2}
        minZoom={2}
        maxZoom={19}
        maxBounds={[[-85, -180], [85, 180]]}
        maxBoundsViscosity={1.0}
        style={{ width: '100%', height: '100%', position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
        scrollWheelZoom={true}
        zoomControl={false}
        attributionControl={false}
        ref={(map) => {
          if (map) {
            mapRef.current = map;
            // Force map to invalidate size after mount
            setTimeout(() => {
              map.invalidateSize();
            }, 100);
          }
        }}
      >
        {/* Dark map tile layer - using CartoDB dark matter style */}
        <TileLayer
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
          maxZoom={19}
          subdomains={['a', 'b', 'c', 'd']}
          noWrap={false}
          errorTileUrl="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=="
        />

        {/* Render clusters */}
        {clusters.map((cluster, index) => {
          const isSelected = cluster.contests.some(c => c.id === selectedContestId);
          const count = cluster.contests.length;

          return (
            <Marker
              key={`cluster-${index}`}
              position={[cluster.lat, cluster.lng]}
              icon={count > 1 ? createClusterIcon(count, isSelected) : createSingleMarker(isSelected)}
              eventHandlers={{
                click: () => {
                  if (cluster.contests.length === 1) {
                    onContestSelect?.(cluster.contests[0].id);
                  } else {
                    // For clusters, show first contest or handle differently
                    const firstContest = cluster.contests[0];
                    onContestSelect?.(firstContest.id);
                  }
                },
              }}
            >
              <Popup maxWidth={200} className="custom-popup">
                <div className="p-3 min-w-[160px] max-w-[200px]">
                  {count > 1 ? (
                    <>
                      <h3 className="font-bold text-sm text-white mb-2">
                        {count} {t('contest.challenges')}
                      </h3>
                      <div className="space-y-1 text-xs text-gray-300 max-h-32 overflow-y-auto">
                        {cluster.contests.slice(0, 5).map(contest => (
                          <div
                            key={contest.id}
                            className="cursor-pointer hover:text-white transition-colors"
                            onClick={() => {
                              onContestSelect?.(contest.id);
                            }}
                          >
                            {contest.title}
                          </div>
                        ))}
                        {cluster.contests.length > 5 && (
                          <div className="text-gray-400 text-xs">
                            +{cluster.contests.length - 5} more
                          </div>
                        )}
                      </div>
                    </>
                  ) : (
                    <>
                      <h3 className="font-bold text-sm text-white mb-2 line-clamp-1">
                        {cluster.contests[0].title}
                      </h3>
                      <div className="space-y-1 text-xs text-gray-300">
                        <div className="flex items-center gap-1">
                          <span>📍</span>
                          <span>{cluster.contests[0].city}, {cluster.contests[0].country}</span>
                        </div>
                        {cluster.contests[0].restaurant && (
                          <div className="flex items-center gap-1">
                            <span>🏪</span>
                            <span className="line-clamp-1">{cluster.contests[0].restaurant}</span>
                          </div>
                        )}
                      </div>
                      <a
                        href={`/contests/${cluster.contests[0].id}`}
                        className="mt-2 inline-block w-full text-center px-3 py-1.5 bg-green-500 text-white text-xs font-medium rounded hover:bg-green-600 transition-colors"
                      >
                        {t('contest.viewDetails')}
                      </a>
                    </>
                  )}
                </div>
              </Popup>
            </Marker>
          );
        })}

        <MapController selectedContest={selectedContest} />
        <CountryHighlighter countryName={selectedCountry} />
      </MapContainer>
    </div>
  );
}
