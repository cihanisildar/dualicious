'use client';

import { useLanguage } from '@/contexts/LanguageContext';

export default function LanguageSwitcherIcon() {
  const { language, setLanguage } = useLanguage();

  const toggleLanguage = () => {
    setLanguage(language === 'en' ? 'tr' : 'en');
  };

  return (
    <button
      onClick={toggleLanguage}
      className="p-1.5 text-gray-600 hover:text-orange-600 hover:bg-orange-50 rounded-md transition-colors focus:outline-none"
      aria-label={`Switch to ${language === 'en' ? 'Turkish' : 'English'}`}
      title={`Switch to ${language === 'en' ? 'Turkish' : 'English'}`}
    >
      <span className="text-lg">{language === 'en' ? '🇬🇧' : '🇹🇷'}</span>
    </button>
  );
}
