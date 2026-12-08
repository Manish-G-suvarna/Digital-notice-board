export default function BrandLogo({ size = 'md', className = '' }) {
  const sizes = {
    sm: 'h-8 w-8',
    md: 'h-10 w-10',
    lg: 'h-12 w-12',
  };

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={`${sizes[size] || sizes.md} shrink-0 drop-shadow-md ${className}`}
    >
      <defs>
        <linearGradient id="brandGrad" x1="6" y1="4" x2="58" y2="60" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1d44f5" />
          <stop offset="55%" stopColor="#4f46e5" />
          <stop offset="100%" stopColor="#0ea5e9" />
        </linearGradient>
        <linearGradient id="cardGrad" x1="16" y1="16" x2="48" y2="50" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.98" />
          <stop offset="100%" stopColor="#e0e7ff" stopOpacity="0.95" />
        </linearGradient>
      </defs>
      <rect x="3" y="3" width="58" height="58" rx="16" fill="url(#brandGrad)" />
      <rect
        x="3.75"
        y="3.75"
        width="56.5"
        height="56.5"
        rx="15.25"
        stroke="#ffffff"
        strokeOpacity="0.22"
        strokeWidth="1.5"
      />
      {/* Digital Notice Card */}
      <rect x="14" y="16" width="36" height="33" rx="6" fill="url(#cardGrad)" />
      {/* Board Header Clip */}
      <rect x="24" y="12" width="16" height="6" rx="3" fill="#141b57" />
      <circle cx="32" cy="15" r="1.8" fill="#38bdf8" />
      {/* Notice Content Lines */}
      <rect x="20" y="24" width="16" height="3.2" rx="1.6" fill="#1d44f5" />
      <rect x="20" y="31" width="24" height="2.6" rx="1.3" fill="#64748b" fillOpacity="0.55" />
      <rect x="20" y="37" width="19" height="2.6" rx="1.3" fill="#64748b" fillOpacity="0.45" />
      <rect x="20" y="42.5" width="11" height="2.4" rx="1.2" fill="#4f46e5" fillOpacity="0.7" />
      {/* Live Pulse Dot */}
      <circle cx="48" cy="16" r="7" fill="#10b981" stroke="#ffffff" strokeWidth="2.2" />
      <circle cx="48" cy="16" r="2.2" fill="#ffffff" />
    </svg>
  );
}
