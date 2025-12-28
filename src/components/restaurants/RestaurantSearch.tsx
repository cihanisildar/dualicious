'use client';

import { useState, useEffect, useCallback } from 'react';
import { searchRestaurantsAction } from '@/app/actions/restaurant-search';
import type { RestaurantSearchResult } from '@/lib/restaurant-search';
import { useDebounce } from '@/hooks/useDebounce';
import { useSessionStorageLocation } from '@/hooks/useSessionStorageLocation';
import { useLanguage } from '@/contexts/LanguageContext';

interface RestaurantSearchProps {
  onRestaurantSelect: (restaurant: RestaurantSearchResult) => void;
  city: string;
  country: string;
  selectedRestaurant?: RestaurantSearchResult | null;
}

export default function RestaurantSearch({ 
  onRestaurantSelect, 
  city, 
  country,
  selectedRestaurant 
}: RestaurantSearchProps) {
  const { t } = useLanguage();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<RestaurantSearchResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showResults, setShowResults] = useState(false);

  // Use session storage for persistence
  const {
    locationData,
    setRestaurant,
    setCoordinates,
    setSuccess,
    isLoaded: isLocationLoaded
  } = useSessionStorageLocation('contest-location');

  // Restore query from session storage if restaurant is selected
  useEffect(() => {
    if (isLocationLoaded && locationData.restaurant && !query) {
      setQuery(locationData.restaurant.name);
    }
  }, [isLocationLoaded, locationData.restaurant, query]);

  // Get restaurant data from multiple sources for display
  // Use only the prop and hook data to avoid hydration errors
  const displayRestaurant = selectedRestaurant || locationData.restaurant;

  const debouncedQuery = useDebounce(query, 500);

  const searchRestaurants = useCallback(async (searchQuery: string) => {
    if (!searchQuery || typeof searchQuery !== 'string' || !searchQuery.trim() || !city || !country) {
      setResults([]);
      return;
    }

    try {
      setIsLoading(true);
      setError(null);
      
      const searchResults = await searchRestaurantsAction({
        query: searchQuery,
        near: `${city}, ${country}`,
        limit: 10
      });

      setResults(searchResults || []);
    } catch (err) {
      console.error('Search error:', err);
      setError(t('addContest.form.failedToSearchRestaurants'));
      setResults([]);
    } finally {
      setIsLoading(false);
    }
  }, [city, country]);

  useEffect(() => {
    if (debouncedQuery) {
      searchRestaurants(debouncedQuery);
    } else {
      setResults([]);
    }
  }, [debouncedQuery, searchRestaurants]);

  const handleRestaurantSelect = (restaurant: RestaurantSearchResult) => {
    onRestaurantSelect(restaurant);
    setQuery(restaurant.name);
    setShowResults(false);
    // Save to session storage with search source
    setRestaurant(restaurant, 'search');
    setCoordinates({ lat: restaurant.latitude, lng: restaurant.longitude });
    setSuccess(true);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setQuery(e.target.value);
    setShowResults(true);
    setSuccess(false); // Clear success message when user starts typing again
  };

  const handleInputFocus = () => {
    if (results && results.length > 0) {
      setShowResults(true);
    }
  };

  const handleInputBlur = () => {
    // Delay hiding results to allow for clicks
    setTimeout(() => setShowResults(false), 200);
  };

  return (
    <div className="relative">
      <div className="space-y-2">
        <label htmlFor="restaurant-search" className="block text-sm font-semibold text-gray-700">
          {t('addContest.form.restaurantNameLabel')} *
        </label>
        <div className="relative">
          <input
            id="restaurant-search"
            type="text"
            value={query}
            onChange={handleInputChange}
            onFocus={handleInputFocus}
            onBlur={handleInputBlur}
            placeholder={t('addContest.form.restaurantSearchPlaceholder')}
            className="w-full px-4 py-3 border border-gray-300 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all duration-200"
          />
          {isLoading && (
            <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-orange-500"></div>
            </div>
          )}
        </div>
        
        {error && (
          <p className="text-sm text-red-600 flex items-center gap-1">
            <span>⚠️</span> {error}
          </p>
        )}

        {/* Success Message - only show for search results, not Google Maps */}
        {locationData.success && locationData.restaurantSource === 'search' && (
          <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
            <div className="flex items-center gap-2">
              <span className="text-green-600">✅</span>
              <div>
                <p className="text-sm font-medium text-green-800">
                  {t('addContest.form.restaurantExtractedSuccess')}
                </p>
                <p className="text-xs text-green-700">
                  {t('addContest.form.restaurantAddedToContest')}
                </p>
              </div>
            </div>
          </div>
        )}

        {displayRestaurant && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
            <div className="flex items-center gap-2">
              <span className="text-blue-600">📍</span>
              <span className="text-sm font-medium text-blue-800">
                {t('addContest.form.selected')}: {displayRestaurant.name}
              </span>
            </div>
            <p className="text-xs text-blue-700 mt-1">
              {displayRestaurant.address}, {displayRestaurant.city}
            </p>
            {locationData.restaurantSource === 'google_maps' && (
              <p className="text-xs text-blue-600 mt-1">
                📍 {t('addContest.form.locationFromGoogleMaps')}
              </p>
            )}
          </div>
        )}
      </div>

      {/* Search Results Dropdown */}
      {showResults && results && results.length > 0 && (
        <div className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-xl shadow-lg max-h-80 overflow-y-auto">
          {results.map((restaurant) => (
            <div
              key={restaurant.id}
              onClick={() => handleRestaurantSelect(restaurant)}
              className="p-4 hover:bg-gray-50 cursor-pointer border-b border-gray-100 last:border-b-0"
            >
              <div className="flex items-start gap-3">
                {restaurant.photo && (
                  <img
                    src={restaurant.photo}
                    alt={restaurant.name}
                    className="w-12 h-12 rounded-lg object-cover flex-shrink-0"
                  />
                )}
                <div className="flex-1 min-w-0">
                  <h4 className="font-semibold text-gray-900 truncate">
                    {restaurant.name}
                  </h4>
                  <p className="text-sm text-gray-600 truncate">
                    {restaurant.address}
                  </p>
                  <div className="flex items-center gap-2 mt-1">
                    {restaurant.rating && (
                      <span className="text-xs bg-yellow-100 text-yellow-800 px-2 py-1 rounded">
                        ⭐ {restaurant.rating.toFixed(1)}
                      </span>
                    )}
                    {restaurant.price && (
                      <span className="text-xs bg-gray-100 text-gray-800 px-2 py-1 rounded">
                        {'$'.repeat(restaurant.price)}
                      </span>
                    )}
                    <span className="text-xs text-gray-500">
                      {restaurant.category}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* No Results */}
      {showResults && !isLoading && results && results.length === 0 && query && (
        <div className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-xl shadow-lg p-4">
          <div className="text-center text-gray-500">
            <p className="text-sm">{t('addContest.form.noRestaurantsFound').replace('{query}', query)}</p>
            <p className="text-xs mt-1">{t('addContest.form.tryDifferentSearch')}</p>
          </div>
        </div>
      )}
    </div>
  );
}
