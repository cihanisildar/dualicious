'use client';

import dynamic from 'next/dynamic';

interface LeafletMapWrapperProps {
  city: string;
  country: string;
  restaurant?: string;
  coordinates?: { lat: number; lng: number };
  onLocationFound?: (lat: number, lng: number) => void;
}

// Dynamically import the Leaflet map component with no SSR
const LeafletMap = dynamic(() => import('./LeafletMap'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[400px] bg-gradient-to-br from-orange-50 to-yellow-50 rounded-xl flex items-center justify-center border-2 border-gray-200">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto mb-4"></div>
        <p className="text-gray-600 font-medium">Loading map...</p>
      </div>
    </div>
  ),
});

export default function LeafletMapWrapper(props: LeafletMapWrapperProps) {
  return <LeafletMap {...props} />;
}
