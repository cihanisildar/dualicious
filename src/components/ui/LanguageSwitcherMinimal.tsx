'use client';

import { useLanguage } from '@/contexts/LanguageContext';

export default function LanguageSwitcherMinimal() {
  const { language, setLanguage } = useLanguage();

  const toggleLanguage = () => {
    setLanguage(language === 'en' ? 'tr' : 'en');
  };

  return (
    <button
      onClick={toggleLanguage}
      className="flex items-center gap-1 px-2 py-1.5 text-sm font-medium text-gray-600 hover:text-orange-600 hover:bg-orange-50 rounded-md transition-colors focus:outline-none"
      aria-label={`Switch to ${language === 'en' ? 'Turkish' : 'English'}`}
    >
      <span className="text-base">{language === 'en' ? '🇬🇧' : '🇹🇷'}</span>
      <span className="hidden sm:inline">{language === 'en' ? 'EN' : 'TR'}</span>
    </button>
  );
}
