import { useId } from 'react';

interface LogoProps {
  /** Rendered width/height in px (the mark scales from a 64-unit viewBox). */
  size?: number;
  className?: string;
}

/**
 * Custom Aura Tab Pro mark.
 *
 * A machined tablet slab silhouette (currentColor stroke, so it inherits
 * text color), cut diagonally by a gradient "aura" blade, with a red
 * Magic Key segment riding the top edge — an echo of the physical slider
 * on the 3D model.
 */
export function Logo({ size = 32, className }: LogoProps) {
  const uid = useId();
  const bladeId = `${uid}-blade`;
  const slabId = `${uid}-slab`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id={bladeId} x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#818cf8" />
          <stop offset="55%" stopColor="#a855f7" />
          <stop offset="100%" stopColor="#d946ef" />
        </linearGradient>
        <clipPath id={slabId}>
          <rect x="9" y="25" width="46" height="24" rx="6" />
        </clipPath>
      </defs>

      {/* Magic Key — red slider riding the top edge */}
      <rect x="25" y="20" width="14" height="5.5" rx="2.75" fill="#bf141a" />

      {/* Aura blade — diagonal gradient ribbon, clipped to the slab */}
      <path
        d="M 2 52 L 48 18"
        stroke={`url(#${bladeId})`}
        strokeWidth="10"
        strokeLinecap="round"
        clipPath={`url(#${slabId})`}
      />

      {/* Machined slab outline */}
      <rect
        x="9"
        y="25"
        width="46"
        height="24"
        rx="6"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
      />
    </svg>
  );
}
