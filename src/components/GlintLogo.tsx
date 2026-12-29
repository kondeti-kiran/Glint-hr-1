import React from 'react';

interface GlintLogoProps {
  size?: 'md' | 'sm';
  iconOnly?: boolean;
  className?: string;
}

export function GlintLogo({ size = 'md', iconOnly = false, className = '' }: GlintLogoProps) {
  const iconSize = size === 'md' ? 30 : 24;
  const textSize = size === 'md' ? 'text-[22px]' : 'text-[18px]';

  return (
    <div className={`inline-flex items-center gap-2.5 select-none whitespace-nowrap shrink-0 ${className}`}>
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <defs>
          <linearGradient id="glintPrismMain" x1="4" y1="4" x2="28" y2="28" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#A7F3D0" />
            <stop offset="50%" stopColor="#34D399" />
            <stop offset="100%" stopColor="#059669" />
          </linearGradient>
          <linearGradient id="glintPrismHighlight" x1="16" y1="3" x2="16" y2="29" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#ECFDF5" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#34D399" stopOpacity="0.15" />
          </linearGradient>
        </defs>
        <rect
          x="1"
          y="1"
          width="30"
          height="30"
          rx="8"
          fill="#071810"
          stroke="rgba(110, 231, 183, 0.24)"
          strokeWidth="1"
        />
        <path
          d="M16 5.5L24.5 16L16 26.5L7.5 16L16 5.5Z"
          fill="url(#glintPrismMain)"
        />
        <path
          d="M16 5.5L20.25 16L16 26.5L11.75 16L16 5.5Z"
          fill="url(#glintPrismHighlight)"
        />
        <circle cx="16" cy="16" r="2.1" fill="#03120B" />
      </svg>
      {!iconOnly && (
        <span className={`font-display font-bold tracking-[-0.025em] text-white ${textSize}`}>
          Glint<span className="text-[#6ee7b7]">HR</span>
        </span>
      )}
    </div>
  );
}
