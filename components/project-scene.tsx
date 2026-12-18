/**
 * Project hero backdrop: a light blue sky over a hand-drawn grassy ground with bushes,
 * in the playful Explorables style. Mobile-safe: the grass band and a bush sit near the
 * centre, so nothing vital clips on a narrow screen. Styles in project-page.css.
 */
export function ProjectScene() {
  const bushes = [
    { x: 110, s: 1.05 },
    { x: 360, s: 0.78 },
    { x: 760, s: 0.72 },
    { x: 1150, s: 1.0 },
  ];
  const blades = [210, 300, 470, 690, 730, 980, 1070, 1240, 1360];
  return (
    <svg className="ps-hero-art" viewBox="0 0 1440 340" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      {/* faint painterly sky smudges */}
      <g fill="#ffffff" opacity="0.3">
        <ellipse cx="320" cy="70" rx="150" ry="24" />
        <ellipse cx="1080" cy="46" rx="180" ry="20" />
      </g>
      {/* grass, two layers for depth */}
      <path d="M0 250C200 232 380 240 560 246C820 254 1040 236 1240 244C1340 248 1400 246 1440 248V340H0Z" fill="#74b53a" />
      <path d="M0 272C240 256 520 266 760 268C1020 270 1240 260 1440 266V340H0Z" fill="#8ac64a" />
      {/* white dashed line along the grass top */}
      <path d="M0 250C200 232 380 240 560 246C820 254 1040 236 1240 244C1340 248 1400 246 1440 248" fill="none" stroke="#ffffff" strokeWidth="4" strokeLinecap="round" strokeDasharray="16 14" opacity="0.85" />
      {/* bushes */}
      {bushes.map((b, i) => (
        <g key={i} transform={`translate(${b.x} 250) scale(${b.s})`}>
          <circle cx="0" cy="-30" r="40" fill="#4f9f33" />
          <circle cx="-34" cy="-12" r="26" fill="#5aa83c" />
          <circle cx="34" cy="-12" r="26" fill="#5aa83c" />
          <circle cx="0" cy="-48" r="26" fill="#68b842" />
          <circle cx="-15" cy="-40" r="10" fill="#97d657" />
        </g>
      ))}
      {/* tall reed plant, like the one bottom-right of Explorables */}
      <g transform="translate(1335 254)">
        {[-26, -13, 0, 13, 26].map((a, i) => (
          <path key={i} d="M0 0C-6 -50 -2 -94 0 -122C2 -94 6 -50 0 0Z" fill={i % 2 ? "#57a637" : "#4b9a30"} transform={`rotate(${a})`} />
        ))}
      </g>
      {/* little grass blades */}
      {blades.map((x, i) => (
        <g key={i} transform={`translate(${x} 258)`}>
          <path d="M0 0C-2 -20 -2 -30 -5 -42C2 -30 3 -18 2 0Z" fill="#5aa83c" />
          <path d="M6 0C6 -16 8 -26 12 -36C9 -22 9 -12 9 0Z" fill="#6cbb44" />
        </g>
      ))}
    </svg>
  );
}
