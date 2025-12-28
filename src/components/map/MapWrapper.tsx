'use client';

import dynamic from 'next/dynamic';
import { ChallengeResponse } from '@/types/database';

interface MapWrapperProps {
  contests: ChallengeResponse[];
  selectedContestId?: string;
  onContestSelect?: (contestId: string) => void;
  selectedCountry?: string;
}

// Dynamically import the map component with no SSR
const ContestMap = dynamic(() => import('./ContestMap'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full bg-gradient-to-br from-blue-100 via-blue-50 to-slate-100 flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto mb-4"></div>
        <p className="text-gray-600">Loading map...</p>
      </div>
    </div>
  ),
});

export default function MapWrapper({ contests, selectedContestId, onContestSelect, selectedCountry }: MapWrapperProps) {
  return (
    <div className="absolute inset-0 w-full h-full" style={{ backgroundColor: '#3a3a3a' }}>
      <ContestMap 
        contests={contests}
        selectedContestId={selectedContestId}
        onContestSelect={onContestSelect}
        selectedCountry={selectedCountry}
      />
    </div>
  );
}
