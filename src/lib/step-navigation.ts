// Utility functions for URL-based form data management
import { AppRouterInstance } from 'next/dist/shared/lib/app-router-context.shared-runtime';

export interface FormDataParams {
  title?: string;
  description?: string;
  category?: string;
  difficulty?: string;
  timeLimit?: string;
  rules?: string;
  prize?: string;
  prizeImages?: string[];
  imageUrls?: string[];
  tags?: string;
  website?: string;
  location?: string;
  restaurant?: string;
  coordinates?: string;
  googleMapsLink?: string;
}

export function buildStepUrl(step: number, formData: Partial<FormDataParams>): string {
  const params = new URLSearchParams();
  
  // Add all form data as URL parameters
  Object.entries(formData).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      if (Array.isArray(value)) {
        params.set(key, JSON.stringify(value));
      } else {
        params.set(key, String(value));
      }
    }
  });
  
  return `/add-contest/step-${step}?${params.toString()}`;
}

export function getFormDataFromUrl(searchParams: URLSearchParams): Partial<FormDataParams> {
  const data: Partial<FormDataParams> = {};
  
  // Extract all parameters from URL
  searchParams.forEach((value, key) => {
    try {
      // Handle empty values
      if (!value || value === '' || value === '[]' || value === '{}') {
        data[key as keyof FormDataParams] = undefined;
        return;
      }
      
      // Try to parse as JSON for arrays and objects
      if (value.startsWith('[') || value.startsWith('{')) {
        (data as any)[key] = JSON.parse(value);
      } else {
        (data as any)[key] = value;
      }
    } catch (error) {
      // If parsing fails, use as string
      console.warn(`Failed to parse URL parameter ${key}:`, value, error);
      (data as any)[key] = value;
    }
  });
  
  return data;
}

export function updateUrlWithFormData(
  router: AppRouterInstance,
  currentStep: number,
  formData: Partial<FormDataParams>,
  nextStep?: number
) {
  const targetStep = nextStep || currentStep;
  const url = buildStepUrl(targetStep, formData);
  router.push(url);
}
