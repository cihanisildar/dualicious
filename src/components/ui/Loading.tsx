'use client';

import React from 'react';
import { useLanguage } from '@/contexts/LanguageContext';

interface LoadingProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  variant?: 'spinner' | 'dots' | 'pulse' | 'skeleton';
  text?: string;
  fullScreen?: boolean;
  className?: string;
}

const Loading: React.FC<LoadingProps> = ({
  size = 'md',
  variant = 'spinner',
  text,
  fullScreen = false,
  className = ''
}) => {
  const { t } = useLanguage();
  
  // Use translation if text is not provided, otherwise use the provided text
  // If text is explicitly empty string, don't show any text
  const displayText = text === undefined ? t('common.loading') : text;

  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-8 h-8',
    lg: 'w-12 h-12',
    xl: 'w-16 h-16'
  };

  const textSizeClasses = {
    sm: 'text-sm',
    md: 'text-base',
    lg: 'text-lg',
    xl: 'text-xl'
  };

  const renderSpinner = () => (
    <div className={`animate-spin rounded-full border-2 border-gray-800 border-t-orange-400 ${sizeClasses[size]}`}></div>
  );

  const renderDots = () => (
    <div className="flex space-x-1">
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          className={`bg-orange-400 rounded-full animate-pulse ${sizeClasses[size]}`}
          style={{
            animationDelay: `${i * 0.2}s`,
            animationDuration: '1s'
          }}
        ></div>
      ))}
    </div>
  );

  const renderPulse = () => (
    <div className={`bg-orange-400 rounded-full animate-pulse ${sizeClasses[size]}`}></div>
  );

  const renderSkeleton = () => (
    <div className="animate-pulse">
      <div className="bg-gray-800 rounded-lg h-4 w-3/4 mb-2"></div>
      <div className="bg-gray-800 rounded-lg h-4 w-1/2"></div>
    </div>
  );

  const renderLoadingIcon = () => {
    switch (variant) {
      case 'dots':
        return renderDots();
      case 'pulse':
        return renderPulse();
      case 'skeleton':
        return renderSkeleton();
      default:
        return renderSpinner();
    }
  };

  const content = (
    <div className={`flex flex-col items-center justify-center ${className}`}>
      {renderLoadingIcon()}
      {displayText && (
        <p className={`mt-3 text-gray-400 ${textSizeClasses[size]} uppercase tracking-tight`}>
          {displayText}
        </p>
      )}
    </div>
  );

  if (fullScreen) {
    return (
      <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50">
        <div className="bg-black/60 backdrop-blur-sm rounded-xl shadow-lg p-8 border border-gray-800">
          {content}
        </div>
      </div>
    );
  }

  return content;
};

// Page-level loading component
export const PageLoading: React.FC<{ text?: string }> = ({ text }) => {
  const { t } = useLanguage();
  const loadingText = text || t('common.loading');
  
  return (
    <div className="min-h-screen relative" style={{ fontFamily: 'var(--font-barlow-condensed), sans-serif' }}>
      {/* Food challenge background image */}
      <div 
        className="fixed inset-0 bg-cover bg-center bg-no-repeat -z-10"
        style={{
          backgroundImage: 'linear-gradient(rgba(0, 0, 0, 0.7), rgba(0, 0, 0, 0.5)), url("https://images.pexels.com/photos/1126728/pexels-photo-1126728.jpeg?auto=compress&cs=tinysrgb&w=1920")',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      />
      <div className="fixed inset-0 bg-black/60 -z-10"></div>
      <div className="flex items-center justify-center min-h-screen">
        <Loading size="lg" text={loadingText} />
      </div>
    </div>
  );
};

// Card skeleton loading component
export const CardSkeleton: React.FC<{ count?: number }> = ({ count = 1 }) => (
  <div className="space-y-4">
    {Array.from({ length: count }).map((_, i) => (
      <div key={i} className="bg-black/40 backdrop-blur-sm rounded-xl shadow-lg p-6 animate-pulse border border-gray-800">
        <div className="flex items-center space-x-4 mb-4">
          <div className="w-12 h-12 bg-gray-800 rounded-full"></div>
          <div className="flex-1 space-y-2">
            <div className="h-4 bg-gray-800 rounded w-3/4"></div>
            <div className="h-3 bg-gray-800 rounded w-1/2"></div>
          </div>
        </div>
        <div className="space-y-3">
          <div className="h-4 bg-gray-800 rounded"></div>
          <div className="h-4 bg-gray-800 rounded w-5/6"></div>
        </div>
      </div>
    ))}
  </div>
);

// Button loading state
export const ButtonLoading: React.FC<{ size?: 'sm' | 'md' | 'lg' }> = ({ size = 'md' }) => {
  const { t } = useLanguage();
  
  return (
    <div className="inline-flex items-center">
      <Loading size={size} variant="spinner" />
      <span className="ml-2 text-gray-400 uppercase tracking-tight">{t('common.loading')}</span>
    </div>
  );
};

export default Loading;
