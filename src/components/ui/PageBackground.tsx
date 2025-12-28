interface PageBackgroundProps {
  /** Custom image URL. Defaults to the restaurant/bar image */
  imageUrl?: string;
  /** Overlay opacity. Defaults to 30 (bg-black/30) */
  overlayOpacity?: number;
  /** Gradient start opacity. Defaults to 0.4 */
  gradientStart?: number;
  /** Gradient end opacity. Defaults to 0.3 */
  gradientEnd?: number;
  /** Additional className for the background container */
  className?: string;
}

/**
 * Reusable page background component with image, gradient overlay, and dark overlay.
 * Used consistently across all pages for a unified look.
 */
export default function PageBackground({
  imageUrl = 'https://images.pexels.com/photos/1126728/pexels-photo-1126728.jpeg?auto=compress&cs=tinysrgb&w=1920',
  overlayOpacity = 30,
  gradientStart = 0.4,
  gradientEnd = 0.3,
  className = '',
}: PageBackgroundProps) {
  return (
    <>
      {/* Background Image with Gradient */}
      <div
        className={`absolute inset-0 bg-cover bg-center bg-no-repeat ${className}`}
        style={{
          backgroundImage: `linear-gradient(rgba(0, 0, 0, ${gradientStart}), rgba(0, 0, 0, ${gradientEnd})), url("${imageUrl}")`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      />
      {/* Dark Overlay for better text readability */}
      <div className={`absolute inset-0 bg-black/${overlayOpacity}`} />
    </>
  );
}

