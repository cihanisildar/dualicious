// Custom hook for sessionStorage location data
import { useSessionStorage } from './useSessionStorage';
import type { RestaurantSearchResult } from '@/lib/restaurant-search';

export interface LocationData {
  restaurant: RestaurantSearchResult | null;
  googleMapsLink: string;
  coordinates: { lat: number; lng: number } | null;
  // UI state for persistence
  success: boolean;
  error: string | null;
  // Track the source of the restaurant data
  restaurantSource: 'search' | 'google_maps' | null;
}

export function useSessionStorageLocation(key: string = 'contest-location') {
  const defaultValue: LocationData = {
    restaurant: null,
    googleMapsLink: '',
    coordinates: null,
    success: false,
    error: null,
    restaurantSource: null
  };

  const { value, setValue, clearValue, isLoaded } = useSessionStorage(key, defaultValue);

  const updateLocation = (updates: Partial<LocationData>) => {
    setValue((prevValue) => {
      const newValue = {
        ...prevValue,
        ...updates
      };
      return newValue;
    });
  };

  const setRestaurant = (restaurant: RestaurantSearchResult | null, source: 'search' | 'google_maps' = 'search') => {
    updateLocation({ restaurant, restaurantSource: source });
  };

  const setGoogleMapsLink = (link: string) => {
    updateLocation({ googleMapsLink: link });
  };

  const setCoordinates = (coordinates: { lat: number; lng: number } | null) => {
    updateLocation({ coordinates });
  };

  const setSuccess = (success: boolean) => {
    updateLocation({ success });
  };

  const setError = (error: string | null) => {
    updateLocation({ error });
  };

  const clearLocation = () => {
    clearValue();
  };

  return {
    locationData: value,
    setRestaurant,
    setGoogleMapsLink,
    setCoordinates,
    setSuccess,
    setError,
    updateLocation,
    clearLocation,
    isLoaded
  };
}
