'use client';

import React, { useState } from 'react';
import Loading, { PageLoading, CardSkeleton, ButtonLoading } from '@/components/ui/Loading';
import Button from '@/components/ui/Button';
import { useLoadingContext } from '@/contexts/LoadingContext';
import { useLoading, useFormLoading } from '@/hooks/useLoading';

/**
 * Comprehensive examples of how to use the loading components
 * This file demonstrates all the different loading patterns available
 */

// Example 1: Basic Loading Component
export const BasicLoadingExample = () => {
  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold">Basic Loading Components</h3>
      
      {/* Different sizes */}
      <div className="flex items-center gap-4">
        <Loading size="sm" text="Small" />
        <Loading size="md" text="Medium" />
        <Loading size="lg" text="Large" />
        <Loading size="xl" text="Extra Large" />
      </div>

      {/* Different variants */}
      <div className="flex items-center gap-4">
        <Loading variant="spinner" text="Spinner" />
        <Loading variant="dots" text="Dots" />
        <Loading variant="pulse" text="Pulse" />
        <Loading variant="skeleton" text="Skeleton" />
      </div>
    </div>
  );
};

// Example 2: Page Loading
export const PageLoadingExample = () => {
  const [showPageLoading, setShowPageLoading] = useState(false);

  if (showPageLoading) {
    return <PageLoading text="Loading page content..." />;
  }

  return (
    <div className="p-4">
      <h3 className="text-lg font-semibold mb-4">Page Loading Example</h3>
      <Button onClick={() => setShowPageLoading(true)}>
        Show Page Loading
      </Button>
    </div>
  );
};

// Example 3: Card Skeleton Loading
export const CardSkeletonExample = () => {
  const [showSkeleton, setShowSkeleton] = useState(false);

  if (showSkeleton) {
    return (
      <div className="p-4">
        <h3 className="text-lg font-semibold mb-4">Card Skeleton Loading</h3>
        <CardSkeleton count={3} />
        <Button 
          onClick={() => setShowSkeleton(false)}
          className="mt-4"
        >
          Hide Skeleton
        </Button>
      </div>
    );
  }

  return (
    <div className="p-4">
      <h3 className="text-lg font-semibold mb-4">Card Skeleton Example</h3>
      <Button onClick={() => setShowSkeleton(true)}>
        Show Card Skeleton
      </Button>
    </div>
  );
};

// Example 4: Button Loading States
export const ButtonLoadingExample = () => {
  const [isLoading, setIsLoading] = useState(false);

  const handleClick = async () => {
    setIsLoading(true);
    // Simulate async operation
    await new Promise(resolve => setTimeout(resolve, 2000));
    setIsLoading(false);
  };

  return (
    <div className="p-4">
      <h3 className="text-lg font-semibold mb-4">Button Loading States</h3>
      
      <div className="space-y-4">
        {/* Loading button with text */}
        <Button 
          loading={isLoading}
          loadingText="Processing..."
          onClick={handleClick}
        >
          Click Me
        </Button>

        {/* Button loading component */}
        <div>
          <ButtonLoading size="md" />
        </div>
      </div>
    </div>
  );
};

// Example 5: Global Loading Context
export const GlobalLoadingExample = () => {
  const { showLoading, hideLoading } = useLoadingContext();

  const handleGlobalLoading = () => {
    showLoading('Processing global action...');
    // Simulate async operation
    setTimeout(() => {
      hideLoading();
    }, 3000);
  };

  return (
    <div className="p-4">
      <h3 className="text-lg font-semibold mb-4">Global Loading Context</h3>
      <Button onClick={handleGlobalLoading}>
        Show Global Loading
      </Button>
    </div>
  );
};

// Example 6: Custom Loading Hook
export const CustomLoadingHookExample = () => {
  const { isLoading, error, execute } = useLoading({
    onSuccess: () => console.log('Operation completed successfully'),
    onError: (err) => console.error('Operation failed:', err)
  });

  const handleAsyncOperation = async () => {
    await execute(async () => {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000));
      if (Math.random() > 0.5) {
        throw new Error('Random error occurred');
      }
      return 'Success!';
    });
  };

  return (
    <div className="p-4">
      <h3 className="text-lg font-semibold mb-4">Custom Loading Hook</h3>
      <div className="space-y-4">
        <Button 
          loading={isLoading}
          loadingText="Processing..."
          onClick={handleAsyncOperation}
        >
          Execute Async Operation
        </Button>
        
        {error && (
          <div className="text-red-600">
            Error: {error.message}
          </div>
        )}
      </div>
    </div>
  );
};

// Example 7: Form Loading Hook
export const FormLoadingHookExample = () => {
  const { isSubmitting, submit } = useFormLoading();
  const [result, setResult] = useState<string | null>(null);

  const handleFormSubmit = async () => {
    try {
      const result = await submit(async () => {
        // Simulate form submission
        await new Promise(resolve => setTimeout(resolve, 2000));
        return 'Form submitted successfully!';
      });
      setResult(result);
    } catch (error) {
      console.error('Form submission failed:', error);
    }
  };

  return (
    <div className="p-4">
      <h3 className="text-lg font-semibold mb-4">Form Loading Hook</h3>
      <div className="space-y-4">
        <Button 
          loading={isSubmitting}
          loadingText="Submitting..."
          onClick={handleFormSubmit}
        >
          Submit Form
        </Button>
        
        {result && (
          <div className="text-green-600">
            {result}
          </div>
        )}
      </div>
    </div>
  );
};

// Main component that shows all examples
export default function LoadingExamples() {
  return (
    <div className="max-w-4xl mx-auto p-6 space-y-8">
      <h1 className="text-3xl font-bold text-center mb-8">
        Loading Components Examples
      </h1>
      
      <BasicLoadingExample />
      <PageLoadingExample />
      <CardSkeletonExample />
      <ButtonLoadingExample />
      <GlobalLoadingExample />
      <CustomLoadingHookExample />
      <FormLoadingHookExample />
    </div>
  );
}
