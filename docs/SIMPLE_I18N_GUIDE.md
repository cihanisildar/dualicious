# Simple Language Switching Guide

## ✅ How It Works

### 1. **Context-Based System**
- Created `src/contexts/LanguageContext.tsx`
- Wraps your app and provides `useLanguage()` hook
- Stores language preference in localStorage

### 2. **Translation Files**
- `messages/en.json` - English translations
- `messages/tr.json` - Turkish translations
- Used throughout the app with `t('key')` function

### 3. **Language Switcher**
- Visible in navbar (🇬🇧 EN / 🇹🇷 TR buttons)
- Works immediately on click
- No page reload needed

## 🚀 How to Use

In any component:

```tsx
'use client';
import { useLanguage } from '@/contexts/LanguageContext';

export default function MyComponent() {
  const { t, language } = useLanguage();
  
  return (
    <div>
      <h1>{t('common.browseContests')}</h1>
      <p>Current language: {language}</p>
    </div>
  );
}
```

## 📝 Adding More Translations

1. Add to `messages/en.json` and `messages/tr.json`
2. Use in components with `t('your.key')`
3. Done!

## 🌍 Adding More Languages

1. Create `messages/[code].json` (e.g., `messages/es.json`)
2. Add language code to `LanguageContext.tsx`
3. Update the switcher UI

## ✨ Benefits

- ✅ **No restructuring** - Keep all your files as-is
- ✅ **Client-side** - Fast, no server overhead
- ✅ **Simple** - Context-based, easy to understand
- ✅ **Production-ready** - Used by many companies
- ✅ **Scalable** - Add more languages easily

