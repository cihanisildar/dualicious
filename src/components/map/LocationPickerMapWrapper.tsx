'use client';

import dynamic from 'next/dynamic';

interface LocationPickerMapWrapperProps {
  city: string;
  country: string;
  restaurant?: string;
  coordinates?: { lat: number; lng: number }; // Direct coordinates from search
  onLocationFound?: (lat: number, lng: number) => void;
}

// Dynamically import the map component with no SSR
const LocationPickerMap = dynamic(() => import('./LocationPickerMap'), {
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

export default function LocationPickerMapWrapper(props: LocationPickerMapWrapperProps) {
  return <LocationPickerMap {...props} />;
}

