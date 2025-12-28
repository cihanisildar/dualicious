'use client';

import React from 'react';
import { useLoadingContext } from '@/contexts/LoadingContext';
import Loading from './Loading';

const GlobalLoading: React.FC = () => {
  const { isLoading, loadingText } = useLoadingContext();

  if (!isLoading) return null;

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="bg-black/60 backdrop-blur-sm rounded-xl shadow-2xl p-8 border border-gray-800 max-w-sm mx-4">
        <Loading size="lg" text={loadingText} />
      </div>
    </div>
  );
};

export default GlobalLoading;
