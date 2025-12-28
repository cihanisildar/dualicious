'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Container from '@/components/ui/Container';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';

export default function AuthCodeErrorPage() {
  const router = useRouter();
  const [error, setError] = useState<string>('');

  useEffect(() => {
    // Get error from URL parameters
    const urlParams = new URLSearchParams(window.location.search);
    const errorParam = urlParams.get('error');
    const errorDescription = urlParams.get('error_description');
    
    if (errorParam) {
      setError(errorDescription || errorParam);
    } else {
      setError('Authentication failed. Please try again.');
    }
  }, []);

  const handleRetry = () => {
    router.push('/auth/signin');
  };

  const handleGoHome = () => {
    router.push('/');
  };

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      <Container>
        <div className="min-h-screen flex items-center justify-center py-12">
          <Card className="max-w-md w-full mx-auto">
            <div className="text-center">
              {/* Error Icon */}
              <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-red-100 mb-6">
                <svg className="h-8 w-8 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                </svg>
              </div>

              {/* Error Title */}
              <h1 className="text-2xl font-bold text-gray-900 mb-4">
                Authentication Error
              </h1>

              {/* Error Message */}
              <div className="mb-8">
                <p className="text-gray-600 mb-4">
                  {error}
                </p>
                
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 text-left">
                  <h3 className="font-semibold text-yellow-800 mb-2">Common Solutions:</h3>
                  <ul className="text-sm text-yellow-700 space-y-1">
                    <li>• Check your internet connection</li>
                    <li>• Try signing in again</li>
                    <li>• Clear your browser cache</li>
                    <li>• Make sure pop-ups are allowed</li>
                  </ul>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-3">
                <Button
                  onClick={handleRetry}
                  className="w-full bg-orange-500 hover:bg-orange-600 text-white"
                >
                  Try Again
                </Button>
                
                <Button
                  onClick={handleGoHome}
                  variant="outline"
                  className="w-full"
                >
                  Go to Homepage
                </Button>
              </div>

              {/* Help Text */}
              <p className="text-xs text-gray-500 mt-6">
                If this problem persists, please contact support.
              </p>
            </div>
          </Card>
        </div>
      </Container>
    </div>
  );
}


