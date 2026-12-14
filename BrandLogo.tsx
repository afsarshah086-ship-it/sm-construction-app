import React from 'react';

interface BrandLogoProps {
  variant?: 'light' | 'dark';
  size?: 'sm' | 'md';
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ variant = 'dark', size = 'md' }) => {
  const iconSize = size === 'sm' ? 'w-8 h-8' : 'w-9 h-9';
  const textColor = variant === 'light' ? 'text-white' : 'text-[#0B1F3A]';

  return (
    <div className="flex items-center gap-2.5 whitespace-nowrap shrink-0">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 64 64"
        className={`${iconSize} shrink-0`}
        aria-hidden="true"
      >
        <rect width="64" height="64" rx="14" fill="#0B1F3A" />
        <path
          d="M12 31 L32 14 L52 31 L47 31 L32 18.5 L17 31 Z"
          fill="#D4AF37"
        />
        <rect x="19" y="32" width="5" height="17" rx="1" fill="#FFFFFF" />
        <rect x="29.5" y="27" width="5" height="22" rx="1" fill="#D4AF37" />
        <rect x="40" y="32" width="5" height="17" rx="1" fill="#FFFFFF" />
        <rect x="15" y="49" width="34" height="3.5" rx="1" fill="#D4AF37" />
      </svg>
      <span className={`font-display font-bold tracking-tight text-lg ${textColor} whitespace-nowrap`}>
        SM CONSTRUCTION
      </span>
    </div>
  );
};
