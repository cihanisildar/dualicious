'use client';

import { DIFFICULTY_SCALE } from '@/types/challenge';

interface DifficultyScaleProps {
  difficulty: number;
  showLabel?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export default function DifficultyScale({ 
  difficulty, 
  showLabel = true, 
  size = 'md',
  className = '' 
}: DifficultyScaleProps) {
  const color = DIFFICULTY_SCALE.getColor(difficulty);
  const description = DIFFICULTY_SCALE.getDescription(difficulty);
  const icon = DIFFICULTY_SCALE.getIcon(difficulty);

  const sizeClasses = {
    sm: 'w-16 h-2',
    md: 'w-24 h-3',
    lg: 'w-32 h-4'
  };

  const textSizes = {
    sm: 'text-xs',
    md: 'text-sm',
    lg: 'text-base'
  };

  const iconSizes = {
    sm: 'text-sm',
    md: 'text-base',
    lg: 'text-lg'
  };

  // Calculate the fill percentage based on difficulty (1-10)
  const fillPercentage = (difficulty / 10) * 100;

  const getColorClasses = (color: string) => {
    switch (color) {
      case 'green':
        return 'bg-gradient-to-r from-green-400 to-green-600';
      case 'blue':
        return 'bg-gradient-to-r from-blue-400 to-blue-600';
      case 'orange':
        return 'bg-gradient-to-r from-orange-400 to-orange-600';
      case 'red':
        return 'bg-gradient-to-r from-red-400 to-red-600';
      case 'purple':
        return 'bg-gradient-to-r from-purple-400 to-purple-600';
      default:
        return 'bg-gradient-to-r from-gray-400 to-gray-600';
    }
  };

  const getBorderColorClasses = (color: string) => {
    switch (color) {
      case 'green':
        return 'border-green-300 bg-green-50 text-green-700';
      case 'blue':
        return 'border-blue-300 bg-blue-50 text-blue-700';
      case 'orange':
        return 'border-orange-300 bg-orange-50 text-orange-700';
      case 'red':
        return 'border-red-300 bg-red-50 text-red-700';
      case 'purple':
        return 'border-purple-300 bg-purple-50 text-purple-700';
      default:
        return 'border-gray-300 bg-gray-50 text-gray-700';
    }
  };

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      {/* Difficulty Scale Bar */}
      <div className={`relative ${sizeClasses[size]} bg-gray-200 rounded-full overflow-hidden`}>
        <div 
          className={`absolute top-0 left-0 h-full ${getColorClasses(color)} transition-all duration-300 ease-out`}
          style={{ width: `${fillPercentage}%` }}
        />
      </div>

      {/* Difficulty Number */}
      <span className={`font-bold ${textSizes[size]} text-gray-900`}>
        {difficulty}/10
      </span>

      {/* Icon */}
      <span className={`${iconSizes[size]}`}>
        {icon}
      </span>

      {/* Label (optional) */}
      {showLabel && (
        <span className={`${textSizes[size]} text-gray-600 hidden sm:inline`}>
          {description}
        </span>
      )}
    </div>
  );
}

// Badge version for compact display
export function DifficultyBadge({ 
  difficulty, 
  className = '' 
}: { 
  difficulty: number; 
  className?: string; 
}) {
  const color = DIFFICULTY_SCALE.getColor(difficulty);
  const icon = DIFFICULTY_SCALE.getIcon(difficulty);

  const getBadgeClasses = (color: string) => {
    switch (color) {
      case 'green':
        return 'border-green-400 bg-gradient-to-r from-green-50 to-green-100 text-green-800 shadow-sm';
      case 'blue':
        return 'border-blue-400 bg-gradient-to-r from-blue-50 to-blue-100 text-blue-800 shadow-sm';
      case 'orange':
        return 'border-orange-400 bg-gradient-to-r from-orange-50 to-orange-100 text-orange-800 shadow-sm';
      case 'red':
        return 'border-red-400 bg-gradient-to-r from-red-50 to-red-100 text-red-800 shadow-sm';
      case 'purple':
        return 'border-purple-400 bg-gradient-to-r from-purple-50 to-purple-100 text-purple-800 shadow-sm';
      default:
        return 'border-gray-400 bg-gradient-to-r from-gray-50 to-gray-100 text-gray-800 shadow-sm';
    }
  };

  return (
    <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-semibold border ${getBadgeClasses(color)} ${className}`}>
      <span>{icon}</span>
      <span>{difficulty}/10</span>
    </span>
  );
}
