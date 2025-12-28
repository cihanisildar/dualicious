import type { NextConfig } from "next";

// Extract R2 domain from public URL
const getR2Hostname = () => {
  const r2PublicUrl = process.env.R2_PUBLIC_URL;
  if (!r2PublicUrl) return null;
  try {
    return new URL(r2PublicUrl).hostname;
  } catch {
    return null;
  }
};

const r2Hostname = getR2Hostname();

const nextConfig: NextConfig = {
  eslint: {
    // Allow build to complete even with ESLint warnings
    ignoreDuringBuilds: true,
  },
  experimental: {
    serverActions: {
      bodySizeLimit: '10mb', // Increase from default 1mb to 10mb for image uploads
    },
  },
  images: {
    unoptimized: true, // Disable image optimization to avoid R2 SSL issues
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'media.istockphoto.com',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'images.pexels.com',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'picsum.photos',
        port: '',
        pathname: '/**',
      },
      // Add R2 hostname if available
      ...(r2Hostname ? [{
        protocol: 'https' as const,
        hostname: r2Hostname,
        port: '',
        pathname: '/**',
      }] : []),
    ],
  },
  webpack: (config) => {
    config.resolve.fallback = {
      ...config.resolve.fallback,
      fs: false,
      net: false,
      tls: false,
      process: require.resolve('process/browser'),
    };

    return config;
  },
};

export default nextConfig;