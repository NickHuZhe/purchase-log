export function RoTitleGem() {
  return (
    <svg width="13" height="13" viewBox="0 0 16 16" className="shrink-0" aria-hidden="true">
      <defs>
        <linearGradient id="roOrbFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#eff6ff" />
          <stop offset="42%" stopColor="#9ec2f7" />
          <stop offset="58%" stopColor="#7ca6eb" />
          <stop offset="100%" stopColor="#5884d4" />
        </linearGradient>
        <linearGradient id="roOrbBand" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.45" />
          <stop offset="25%" stopColor="#ffffff" stopOpacity="0.95" />
          <stop offset="75%" stopColor="#ffffff" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0.45" />
        </linearGradient>
      </defs>
      <circle cx="8" cy="8" r="6.6" fill="url(#roOrbFill)" stroke="#5575b5" strokeWidth="1.2" />
      <ellipse cx="8" cy="4.2" rx="4.2" ry="2.1" fill="#ffffff" opacity="0.65" />
      <rect x="2" y="7" width="12" height="2" rx="1" fill="url(#roOrbBand)" />
      <circle cx="8" cy="8" r="5.6" fill="none" stroke="#dceaff" strokeWidth="0.7" opacity="0.7" />
    </svg>
  )
}
