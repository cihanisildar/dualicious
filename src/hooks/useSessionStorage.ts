// Generic sessionStorage hook for any data type
import { useState, useCallback, useEffect } from 'react';
import { safeSessionStorage } from '@/utils/sessionStorage';

export function useSessionStorage<T>(
  key: string, 
  defaultValue: T,
  serializer?: {
    serialize: (value: T) => string;
    deserialize: (value: string) => T;
  }
) {
  const [value, setValue] = useState<T>(defaultValue);
  const [isLoaded, setIsLoaded] = useState(false);

  // Default JSON serializer
  const defaultSerializer = {
    serialize: (val: T) => JSON.stringify(val),
    deserialize: (val: string) => JSON.parse(val)
  };

  const { serialize, deserialize } = serializer || defaultSerializer;

  // Load from sessionStorage on mount
  useEffect(() => {
    if (typeof window !== 'undefined' && !isLoaded) {
      const saved = safeSessionStorage.getItem(key);
      if (saved) {
        try {
          const parsed = deserialize(saved);
          setValue(parsed);
        } catch (error) {
          console.warn(`Failed to parse sessionStorage data for key "${key}":`, error);
        }
      }
      setIsLoaded(true);
    }
  }, [key, isLoaded, deserialize]);

  // Save to sessionStorage
  const setStoredValue = useCallback((newValue: T | ((prevValue: T) => T)) => {
    setValue((prevValue) => {
      const valueToStore = typeof newValue === 'function'
        ? (newValue as (prevValue: T) => T)(prevValue)
        : newValue;
      safeSessionStorage.setItem(key, serialize(valueToStore));
      return valueToStore;
    });
  }, [key, serialize]);

  // Clear from sessionStorage
  const clearValue = useCallback(() => {
    setValue(defaultValue);
    safeSessionStorage.removeItem(key);
  }, [key, defaultValue]);

  return {
    value,
    setValue: setStoredValue,
    clearValue,
    isLoaded
  };
}
