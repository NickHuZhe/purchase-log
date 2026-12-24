export function RoTitleGem() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" className="shrink-0" aria-hidden="true">
      <defs>
        <radialGradient id="roGemBg" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#9ec5f8" />
          <stop offset="68%" stopColor="#5887d6" />
          <stop offset="100%" stopColor="#355899" />
        </radialGradient>
      </defs>
      <circle cx="8" cy="8" r="7" fill="url(#roGemBg)" stroke="#2f4a7d" strokeWidth="1.2" />
      <circle cx="8" cy="8" r="5.3" fill="none" stroke="#eef6ff" strokeWidth="1.2" opacity="0.85" />
      <rect x="2.2" y="6.8" width="11.6" height="2.4" rx="1.2" fill="#ffffff" opacity="0.92" />
    </svg>
  )
}
