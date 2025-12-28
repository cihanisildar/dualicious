'use client';

import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { useLanguage } from './LanguageContext';

interface LoadingContextType {
  isLoading: boolean;
  loadingText: string;
  showLoading: (text?: string) => void;
  hideLoading: () => void;
}

const LoadingContext = createContext<LoadingContextType | undefined>(undefined);

interface LoadingProviderProps {
  children: ReactNode;
}

export const LoadingProvider: React.FC<LoadingProviderProps> = ({ children }) => {
  const { t } = useLanguage();
  const [isLoading, setIsLoading] = useState(false);
  const [loadingText, setLoadingText] = useState(t('common.loading'));

  const showLoading = useCallback((text?: string) => {
    setLoadingText(text || t('common.loading'));
    setIsLoading(true);
  }, [t]);

  const hideLoading = useCallback(() => {
    setIsLoading(false);
  }, []);

  // Update loadingText when language changes
  React.useEffect(() => {
    if (!isLoading) {
      setLoadingText(t('common.loading'));
    }
  }, [t, isLoading]);

  return (
    <LoadingContext.Provider value={{
      isLoading,
      loadingText,
      showLoading,
      hideLoading
    }}>
      {children}
    </LoadingContext.Provider>
  );
};

export const useLoadingContext = () => {
  const context = useContext(LoadingContext);
  if (context === undefined) {
    throw new Error('useLoadingContext must be used within a LoadingProvider');
  }
  return context;
};

export default LoadingContext;
