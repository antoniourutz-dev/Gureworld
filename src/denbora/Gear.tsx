/** One of the gears, with the question it carries. */
export const Gear = ({ hue, size = 44, spin = false }: { hue: string; size?: number; spin?: boolean }) => (
  <svg className={spin ? 'past-gear spin' : 'past-gear'} width={size} height={size} viewBox="-50 -50 100 100" aria-hidden>
    <g>
      {Array.from({ length: 12 }, (_, i) => <rect key={i} x="-7" y="-49" width="14" height="22" rx="3" fill="#d79a2e" transform={`rotate(${i * 30})`} />)}
      <circle r="38" fill="#eab348" stroke="#8a5a12" strokeWidth="3" />
    </g>
    <circle r="21" fill={hue} stroke="#8a5a12" strokeWidth="3" />
    <text y="9.5" textAnchor="middle" fontSize="27" fontWeight="700" fill="#fff" fontFamily="Fredoka, sans-serif">?</text>
  </svg>
);
