'use client';

interface PartnershipBadgeProps {
  status?: 'community' | 'verified' | 'official' | 'removed';
  verifiedByRestaurant?: boolean;
  className?: string;
}

export default function PartnershipBadge({
  status = 'community',
  verifiedByRestaurant = false,
  className = ''
}: PartnershipBadgeProps) {
  // Only show badge for verified, official, or removed status
  // Hide "Community" badge to avoid negative messaging (per VERIFICATION_STRATEGY.md)
  if (status === 'community' && !verifiedByRestaurant) {
    return null;
  }

  const getBadgeConfig = (status: string, verified: boolean) => {
    switch (status) {
      case 'verified':
        return {
          text: 'Verified',
          icon: '✅',
          classes: 'bg-green-100 text-green-700 border-green-300',
        };
      case 'official':
        return {
          text: 'Official Partner',
          icon: '🤝',
          classes: 'bg-blue-100 text-blue-700 border-blue-300',
        };
      case 'removed':
        return {
          text: 'Removed',
          icon: '❌',
          classes: 'bg-red-100 text-red-700 border-red-300',
        };
      default:
        return {
          text: 'Community',
          icon: '👥',
          classes: 'bg-gray-100 text-gray-700 border-gray-300',
        };
    }
  };

  const config = getBadgeConfig(status, verifiedByRestaurant);

  return (
    <div className="flex items-center gap-2">
      <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-semibold border ${config.classes} ${className}`}>
        <span>{config.icon}</span>
        <span>{config.text}</span>
      </span>
      {verifiedByRestaurant && (
        <span className="inline-flex items-center gap-0.5 px-2 py-1 bg-blue-600 text-white rounded-full text-xs font-semibold shadow-md">
          <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
          </svg>
          Verified by Restaurant
        </span>
      )}
    </div>
  );
}

// Compact version for small spaces
export function PartnershipBadgeCompact({
  status = 'community',
  verifiedByRestaurant = false,
  className = ''
}: PartnershipBadgeProps) {
  // Only show badge for verified, official, or removed status
  // Hide "Community" badge to avoid negative messaging (per VERIFICATION_STRATEGY.md)
  if (status === 'community' && !verifiedByRestaurant) {
    return null;
  }

  const getIcon = (status: string) => {
    switch (status) {
      case 'verified':
        return '✅';
      case 'official':
        return '🤝';
      case 'removed':
        return '❌';
      default:
        return '👥';
    }
  };

  const getColor = (status: string) => {
    switch (status) {
      case 'verified':
        return 'text-green-600';
      case 'official':
        return 'text-blue-600';
      case 'removed':
        return 'text-red-600';
      default:
        return 'text-gray-600';
    }
  };

  return (
    <span className={`${getColor(status)} ${className}`} title={`${status} challenge`}>
      {getIcon(status)}
    </span>
  );
}
