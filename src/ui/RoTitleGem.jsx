export function RoTitleGem() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" className="shrink-0" aria-hidden="true">
      <defs>
        {/* 玻璃球主體深邃鈷藍漸層 */}
        <radialGradient id="roGlassBase" cx="42%" cy="38%" r="62%">
          <stop offset="0%" stopColor="#7aa6eb" />
          <stop offset="55%" stopColor="#4670c4" />
          <stop offset="88%" stopColor="#2c4c96" />
          <stop offset="100%" stopColor="#1e3775" />
        </radialGradient>
        {/* 底部玻璃折射透光亮弧 */}
        <radialGradient id="roBottomCaustic" cx="50%" cy="85%" r="55%">
          <stop offset="0%" stopColor="#eef6ff" stopOpacity="0.95" />
          <stop offset="55%" stopColor="#9ec5fa" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#4670c4" stopOpacity="0" />
        </radialGradient>
        {/* 中腰柔和光帶 */}
        <linearGradient id="roMidGlow" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#cfe3ff" stopOpacity="0.15" />
          <stop offset="50%" stopColor="#ffffff" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#cfe3ff" stopOpacity="0.15" />
        </linearGradient>
      </defs>

      {/* 1. 球體外陰影與深鈷藍玻璃底 */}
      <circle cx="8" cy="8.3" r="6.6" fill="#1e3775" opacity="0.22" />
      <circle cx="8" cy="7.8" r="6.6" fill="url(#roGlassBase)" stroke="#243f82" strokeWidth="1" />

      {/* 2. 下半球玻璃折射亮光（玻璃球最靈魂的底部透光） */}
      <circle cx="8" cy="7.8" r="5.8" fill="url(#roBottomCaustic)" />

      {/* 3. 貫穿球體中腰的柔和冰藍光暈 */}
      <ellipse cx="8" cy="7.6" rx="5.6" ry="1.4" fill="url(#roMidGlow)" />

      {/* 4. 頂部 11 點鐘方向集中亮白高光點 */}
      <ellipse cx="6.6" cy="4.2" rx="3.1" ry="1.5" transform="rotate(-14 6.6 4.2)" fill="#ffffff" opacity="0.92" />
      <circle cx="4.6" cy="5.8" r="0.8" fill="#ffffff" opacity="0.75" />

      {/* 5. 內緣微亮玻璃邊框反光 */}
      <circle cx="8" cy="7.8" r="5.9" fill="none" stroke="#b8d6ff" strokeWidth="0.6" opacity="0.55" />
    </svg>
  )
}
