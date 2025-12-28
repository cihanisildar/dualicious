'use client';

import { useLanguage } from '@/contexts/LanguageContext';

export default function LanguageSwitcherSimple() {
  const { language, setLanguage } = useLanguage();

  return (
    <div className="flex items-center gap-1 bg-white/50 backdrop-blur-sm rounded-lg p-1 border border-gray-200">
      <button
        onClick={() => setLanguage('en')}
        className={`px-3 py-1.5 rounded-md text-sm font-medium transition-all duration-200 ${
          language === 'en'
            ? 'bg-orange-600 text-white shadow-md'
            : 'text-gray-600 hover:bg-orange-50'
        }`}
      >
        🇬🇧 EN
      </button>
      <button
        onClick={() => setLanguage('tr')}
        className={`px-3 py-1.5 rounded-md text-sm font-medium transition-all duration-200 ${
          language === 'tr'
            ? 'bg-orange-600 text-white shadow-md'
            : 'text-gray-600 hover:bg-orange-50'
        }`}
      >
        🇹🇷 TR
      </button>
    </div>
  );
}

