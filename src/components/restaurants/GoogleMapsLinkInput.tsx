'use client';

import { useState, useEffect } from 'react';
import { parseGoogleMapsLinkAction } from '@/app/actions/restaurant-search';
import type { RestaurantSearchResult } from '@/lib/restaurant-search';
import { useSessionStorageLocation } from '@/hooks/useSessionStorageLocation';
import { useLanguage } from '@/contexts/LanguageContext';

interface GoogleMapsLinkInputProps {
  onLocationSelect: (restaurant: RestaurantSearchResult) => void;
  onLinkChange?: (link: string) => void;
  selectedRestaurant?: RestaurantSearchResult | null;
}

export default function GoogleMapsLinkInput({ 
  onLocationSelect, 
  onLinkChange,
  selectedRestaurant 
}: GoogleMapsLinkInputProps) {
  const { t } = useLanguage();
  const [link, setLink] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  // Use session storage for persistence
  const {
    locationData,
    setRestaurant,
    setGoogleMapsLink,
    setCoordinates,
    setSuccess,
    isLoaded: isLocationLoaded
  } = useSessionStorageLocation('contest-location');

  // Use session storage for success state (persists across refreshes)
  // Use local state for errors (don't persist, only show temporarily)
  const success = locationData.success;
  const error = localError;

  // Get restaurant from multiple sources for display (prioritize prop, then session storage)
  const displayRestaurant = selectedRestaurant || locationData.restaurant;

  // Restore restaurant from session storage on component mount (ONE TIME ONLY)
  useEffect(() => {
    if (isLocationLoaded && locationData.restaurant && !selectedRestaurant) {
      onLocationSelect(locationData.restaurant);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLocationLoaded]); // Only run when session storage loads, not on every change

  const handleLinkSubmit = async () => {

    if (!link.trim()) {
      setLocalError(t('addContest.form.enterGoogleMapsLink'));
      return;
    }

    try {
      setIsLoading(true);
      setLocalError(null);
      setSuccess(false);
      
      const coordinates = await parseGoogleMapsLinkAction(link);

      if (coordinates) {
        // Create a restaurant result from the Google Maps link
        const restaurant: RestaurantSearchResult = {
          id: `google_maps_${Date.now()}`,
          name: coordinates.name || t('addContest.form.locationFromGoogleMaps'),
          address: t('addContest.form.locationFromGoogleMaps'),
          city: t('addContest.form.locationFromGoogleMaps'),
          country: t('addContest.form.locationFromGoogleMaps'),
          latitude: coordinates.lat,
          longitude: coordinates.lng,
          category: 'Restaurant'
        };

        // Save to session storage
        setRestaurant(restaurant, 'google_maps');
        setGoogleMapsLink(link);
        setCoordinates({ lat: coordinates.lat, lng: coordinates.lng });
        
        onLocationSelect(restaurant);
        onLinkChange?.(link); // Pass the original link to parent
        setSuccess(true);
        setLink(''); // Clear the input
      } else {
        setLocalError(t('addContest.form.couldNotParseLink'));
      }
    } catch (err) {
      console.error('Google Maps link parsing error:', err);
      setLocalError(t('addContest.form.failedToParseLink'));
    } finally {
      setIsLoading(false);
    }
  };

  const handleLinkChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setLink(e.target.value);
    setLocalError(null);
    setSuccess(false);
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleLinkSubmit();
    }
  };

  return (
    <div className="space-y-3">
      <div className="space-y-3">
        <div>
          <input
            type="url"
            value={link}
            onChange={handleLinkChange}
            onKeyPress={handleKeyPress}
            placeholder={t('addContest.form.googleMapsLinkPlaceholder')}
            className="w-full px-4 py-3 border border-gray-300 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all duration-200"
            disabled={isLoading}
          />
        </div>
        
        <button
          type="button"
          onClick={handleLinkSubmit}
          disabled={isLoading || !link.trim()}
          className="w-full px-4 py-3 bg-orange-500 text-white rounded-xl hover:bg-orange-600 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors duration-200 flex items-center justify-center gap-2"
        >
          {isLoading ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />
              {t('addContest.form.processing')}
            </>
          ) : (
            <>
              <span>🔗</span>
              {t('addContest.form.extractLocation')}
            </>
          )}
        </button>
      </div>

      {/* Success Message - only show for Google Maps extractions */}
      {success && locationData.restaurantSource === 'google_maps' && (
        <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
          <div className="flex items-center gap-2">
            <span className="text-green-600">✅</span>
            <div>
              <p className="text-sm font-medium text-green-800">
                {t('addContest.form.locationExtractedSuccess')}
              </p>
              <p className="text-xs text-green-700">
                {t('addContest.form.locationAddedToContest')}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
          <div className="flex items-center gap-2">
            <span className="text-red-600">⚠️</span>
            <div>
              <p className="text-sm font-medium text-red-800">
                {error}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Selected Restaurant Display */}
      {displayRestaurant && (
        <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
          <div className="flex items-center gap-2">
            <span className="text-blue-600">📍</span>
            <div>
              <p className="text-sm font-medium text-blue-800">
                {t('addContest.form.selected')}: {displayRestaurant.name}
              </p>
              <p className="text-xs text-blue-700">
                {t('addContest.form.coordinates')}: {displayRestaurant.latitude.toFixed(4)}, {displayRestaurant.longitude.toFixed(4)}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Help Text */}
      <div className="p-4 bg-blue-50 border border-blue-200 rounded-xl">
        <div className="flex items-start gap-3">
          <div className="text-blue-600 text-xl">💡</div>
          <div>
            <h4 className="text-sm font-semibold text-blue-900 mb-1">
              {t('addContest.form.howToGetGoogleMapsLinks')}
            </h4>
            <ol className="text-xs text-blue-700 space-y-1">
              <li>1. {t('addContest.form.googleMapsInstructions1')}</li>
              <li>2. {t('addContest.form.googleMapsInstructions2')}</li>
              <li>3. {t('addContest.form.googleMapsInstructions3')}</li>
              <li>4. {t('addContest.form.googleMapsInstructions4')}</li>
              <li>5. {t('addContest.form.googleMapsInstructions5')}</li>
            </ol>
            <div className="mt-2 text-xs text-blue-600">
              <strong>{t('addContest.form.supportedFormats')}</strong> {t('addContest.form.supportedFormatsList')}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
