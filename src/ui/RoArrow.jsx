export function RoArrow({ open = false, className = '' }) {
  return (
    <svg
      viewBox="0 0 14 14"
      aria-hidden="true"
      className={`h-3.5 w-3.5 shrink-0 transition-transform duration-150 ${open ? 'rotate-90' : ''} ${className}`}
    >
      <defs>
        <linearGradient id="roArrowGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="50%" stopColor="#b8cef5" />
          <stop offset="100%" stopColor="#7294d4" />
        </linearGradient>
      </defs>
      <polygon
        points="2.5,1.5 12,7 2.5,12.5"
        fill="url(#roArrowGrad)"
        stroke="#466299"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <polyline
        points="3.8,3.6 9.2,7 3.8,10.4"
        fill="none"
        stroke="#ffffff"
        strokeWidth="1"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.85"
      />
    </svg>
  )
}
