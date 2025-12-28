// @ts-nocheck
import React, { useState } from 'react';
import Button from '@/components/ui/Button';
import { PageLoading, CardSkeleton } from '@/components/ui/Loading';
import { useLoading } from '@/hooks/useLoading';
import { useLoadingContext } from '@/contexts/LoadingContext';

// Example component showing different loading patterns
const LoadingExample: React.FC = () => {
  const [data, setData] = useState<unknown>(null);
  const [isPageLoading, setIsPageLoading] = useState(false);
  const { execute, isLoading, error } = useLoading();
  const { showLoading, hideLoading } = useLoadingContext();

  // Simulate a server action
  const fetchData = async () => {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({ message: 'Data loaded successfully!' });
      }, 2000);
    });
  };

  // Example 1: Using the useLoading hook
  const handleFetchWithHook = async () => {
    const result = await execute(fetchData);
    if (result) {
      setData(result);
    }
  };

  // Example 2: Using global loading context
  const handleFetchWithGlobal = async () => {
    showLoading('Fetching data...');
    try {
      const result = await fetchData();
      setData(result);
    } finally {
      hideLoading();
    }
  };

  // Example 3: Page-level loading
  const handlePageLoading = async () => {
    setIsPageLoading(true);
    try {
      const result = await fetchData();
      setData(result);
    } finally {
      setIsPageLoading(false);
    }
  };

  if (isPageLoading) {
    return <PageLoading text="Loading page data..." />;
  }

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <h1 className="text-3xl font-bold text-gray-900">Loading Component Examples</h1>
      
      {/* Button Loading States */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-semibold mb-4">Button Loading States</h2>
        <div className="space-y-4">
          <div className="flex gap-4">
            <Button
              onClick={handleFetchWithHook}
              loading={isLoading}
              loadingText="Loading with hook..."
            >
              Fetch with Hook
            </Button>
            
            <Button
              onClick={handleFetchWithGlobal}
              variant="secondary"
            >
              Fetch with Global Loading
            </Button>
            
            <Button
              onClick={handlePageLoading}
              variant="outline"
            >
              Page Loading Example
            </Button>
          </div>
        </div>
      </div>

      {/* Skeleton Loading */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-semibold mb-4">Skeleton Loading</h2>
        <CardSkeleton count={3} />
      </div>

      {/* Error State */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-600">Error: {error.message}</p>
        </div>
      )}

      {/* Data Display */}
      {data && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <p className="text-green-600">Success: {JSON.stringify(data as any)}</p>
        </div>
      )}
    </div>
  );
};

export default LoadingExample;
