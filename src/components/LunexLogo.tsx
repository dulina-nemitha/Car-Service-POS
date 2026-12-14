interface LunexLogoProps {
  height?: number;
  className?: string;
}

/**
 * Crisp transparent SVG matching the uploaded LUNEX + 4 NFC wave arcs logo.
 */
export default function LunexLogo({ height = 34, className = "" }: LunexLogoProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 264 72"
      height={height}
      aria-label="LUNEX"
      className={`w-auto select-none ${className}`}
      fill="none"
    >
      {/* LUNEX clean geometric sans wordmark */}
      <text
        x="2"
        y="52"
        fill="currentColor"
        fontFamily="-apple-system, BlinkMacSystemFont, 'SF Pro Display', 'Helvetica Neue', Arial, sans-serif"
        fontSize="50"
        fontWeight="300"
        letterSpacing="4"
      >
        LUNEX
      </text>
      {/* 4 concentric NFC wireless wave arcs */}
      <g
        stroke="currentColor"
        strokeWidth="3.2"
        strokeLinecap="round"
        fill="none"
      >
        <path d="M 196 24 A 24 24 0 0 1 196 48" />
        <path d="M 209 18 A 34 34 0 0 1 209 54" />
        <path d="M 222 12 A 44 44 0 0 1 222 60" />
        <path d="M 235 6 A 54 54 0 0 1 235 66" />
      </g>
    </svg>
  );
}
