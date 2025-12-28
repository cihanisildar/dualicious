// Custom hook for sessionStorage images using the generic hook
import { useSessionStorage } from './useSessionStorage';

export function useSessionStorageImages(key: string, defaultValue: string[] = []) {
  const { value: images, setValue: saveImages, isLoaded } = useSessionStorage(key, defaultValue);

  return {
    images,
    saveImages,
    isLoaded
  };
}
