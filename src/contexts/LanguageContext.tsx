'use client';

import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';

type Language = 'en' | 'tr';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

// Import translations
import enTranslations from '../../messages/en.json';
import trTranslations from '../../messages/tr.json';

const translations = {
  en: enTranslations,
  tr: trTranslations,
};

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguage] = useState<Language>('en');

  // Load saved language preference
  useEffect(() => {
    const saved = localStorage.getItem('language') as Language;
    if (saved && (saved === 'en' || saved === 'tr')) {
      setLanguage(saved);
    }
  }, []);

  // Translation function - memoized to ensure re-renders when language changes
  const t = useCallback((key: string): string => {
    try {
      const keys = key.split('.');
      let value: any = translations[language];
      
      if (!value) {
        console.warn(`Translation object not found for language: ${language}`);
        return key;
      }
      
      for (const k of keys) {
        if (value && typeof value === 'object' && k in value) {
          value = value[k];
        } else {
          // Key not found - log for debugging in development
          if (process.env.NODE_ENV === 'development') {
            console.warn(`Translation key not found: ${key} (language: ${language}, stopped at: ${k})`);
            console.warn('Available keys at this level:', Object.keys(value || {}));
          }
          return key;
        }
      }
      
      if (typeof value === 'string') {
        return value;
      } else {
        // Final value is not a string
        if (process.env.NODE_ENV === 'development') {
          console.warn(`Translation value is not a string for key: ${key} (language: ${language}, type: ${typeof value})`);
        }
        return key;
      }
    } catch (error) {
      console.error('Translation error:', error, 'for key:', key, 'language:', language);
      return key;
    }
  }, [language]);

  const handleSetLanguage = useCallback((lang: Language) => {
    setLanguage(lang);
    localStorage.setItem('language', lang);
  }, []);

  // Memoize context value to ensure proper re-renders
  const contextValue = useMemo(() => ({
    language,
    setLanguage: handleSetLanguage,
    t
  }), [language, handleSetLanguage, t]);

  return (
    <LanguageContext.Provider value={contextValue}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within LanguageProvider');
  }
  return context;
}
