'use client';

import Button from './Button';

export default function LanguageSwitcher() {
  // Temporarily disabled next-intl functionality
  const locale = 'en'; // Default to English

  return (
    <div className="flex items-center gap-1 bg-white/50 backdrop-blur-sm rounded-lg p-1 border border-gray-200">
      <button
        className="px-3 py-1.5 rounded-md text-sm font-medium transition-all duration-200 bg-orange-600 text-white shadow-md"
      >
        🇬🇧 EN
      </button>
      <button
        className="px-3 py-1.5 rounded-md text-sm font-medium transition-all duration-200 text-gray-600 hover:bg-orange-50"
      >
        🇹🇷 TR
      </button>
    </div>
  );
}

