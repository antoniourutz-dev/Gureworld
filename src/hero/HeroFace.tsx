import type { AvatarCustomization } from '../types/world';

/** What the front of each hairdo looks like in the small portrait. What is not here has a swept fringe. */
const front: Partial<Record<AvatarCustomization['hairStyle'], string>> = {
  long_fringe: 'M14 31C13 11 51 11 50 31L46 27H18Z',
  spacebuns: 'M14 31C13 11 51 11 50 31L46 27H18Z',
  buzz: 'M14.4 33C12 11 52 11 49.6 33Q48 22 32 21Q16 22 14.4 33Z',
  samurai: 'M14.4 33C12 11 52 11 49.6 33Q48 22 32 21Q16 22 14.4 33Z',
  fade: 'M15 29C14 8 50 8 49 29L46 22L41 26L37 21L32 26L27 21L22 26L18 21Z',
  quiff: 'M15 30Q12 15 20 11Q30 2 46 8Q53 12 49 30Q48 21 42 20Q28 22 20 20Q16 22 15 30Z',
  curtain: 'M13 36C9 8 31 9 32 12C33 9 55 8 51 36Q49 23 32 14Q15 23 13 36Z',
  surfer: 'M13 36C9 8 31 9 32 12C33 9 55 8 51 36Q49 23 32 14Q15 23 13 36Z',
  wavy: 'M13 36C9 8 31 9 32 12C33 9 55 8 51 36Q49 23 32 14Q15 23 13 36Z',
  sidepart: 'M14 33C11 9 53 7 50 33Q49 22 43 19Q30 21 21 15Q16 21 14 33Z',
  topcurls: 'M15 27C14 10 50 10 49 27Q32 18 15 27Z',
  dreads: 'M14 31C12 9 52 9 50 31Q46 20 32 19Q18 20 14 31Z',
};
/** Small portrait for buttons, badges and devices without WebGL. */
export function HeroFace({ avatar, className }: { avatar: AvatarCustomization & { skinColor?: string; glasses?: boolean; beard?: boolean }; className?: string }) {
  const hair = avatar.hairColor;
  const style = avatar.hairStyle,
    long = style.startsWith('long') || ['braids', 'ponytail', 'wavy', 'halfup', 'sidebraid', 'mullet'].includes(style);
  const bob = ['bob', 'surfer', 'dreads'].includes(style);
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <circle cx="32" cy="32" r="32" fill="#bfe8f2" />
      <clipPath id="hero-face-clip">
        <circle cx="32" cy="32" r="32" />
      </clipPath>
      <g clipPath="url(#hero-face-clip)">
        {long && <path d="M11 30C9 8 55 8 53 30L56 64H8Z" fill={hair} />}
        {bob && <path d="M11 30C10 8 54 8 53 30V42Q50 50 44 47H20Q14 50 11 42Z" fill={hair} />}
        <path d="M14 64Q15 50 32 50T50 64Z" fill={avatar.jacketColor} />
        <path d="M20 53Q32 62 44 53L43 49H21Z" fill={avatar.scarfColor} />
        <ellipse cx="32" cy="33" rx="17" ry="17.5" fill={avatar.skinColor ?? '#f2c9a9'} />
        {avatar.beard && <path d="M15.2 36Q17 51 32 51T48.8 36Q45 42 39 40.5Q32 38.5 25 40.5Q19 42 15.2 36Z" fill={hair} />}
        {['bun', 'samurai', 'halfup'].includes(style) && <circle cx="32" cy="9" r="7" fill={hair} />}
        {style === 'spacebuns' && [18, 46].map((x) => <circle key={x} cx={x} cy="13" r="7.5" fill={hair} />)}
        {style === 'dreads' && [11, 15, 49, 53].map((x) => <path key={x} d={`M${x} 24V${x % 2 ? 50 : 46}`} stroke={hair} strokeWidth="5" strokeLinecap="round" />)}
        <path
          d={front[style] ?? 'M14 32C12 9 52 9 50 32Q47 22 38 19Q29 28 17 25Z'}
          fill={hair}
        />
        {avatar.hairStyle === 'curly' && (
          <g fill={hair}>
            {[[13, 30], [12.5, 23], [17, 16.5], [24, 12.5], [32, 11], [40, 12.5], [47, 16.5], [51.5, 23], [51, 30]].map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="5.6" />)}
            {[[20, 23.5], [28, 21], [36, 21], [44, 23.5]].map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="4.4" />)}
          </g>
        )}
        {style === 'topcurls' && <g fill={hair}>{[[17, 20], [22, 14], [29, 11], [36, 11], [43, 14], [47.5, 20], [24, 22], [32, 20], [40, 22]].map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="5" />)}</g>}
        {[25, 39].map((x) => (
          <g key={x}>
            <ellipse cx={x} cy="35" rx="3.9" ry="4.7" fill="#fffdf6" />
            <circle cx={x} cy="35.4" r="3.1" fill={avatar.eyeColor ?? '#4a2f22'} />
            <circle cx={x} cy="35.4" r="1.6" fill="#17212b" />
            <circle cx={x - 1} cy="34" r="0.9" fill="#fff" />
          </g>
        ))}
        {avatar.glasses && <g fill="none" stroke="#22303c" strokeWidth="1.7"><circle cx="25" cy="35" r="6" /><circle cx="39" cy="35" r="6" /><path d="M31 35H33" /></g>}
        <path d="M27.5 43Q32 47 36.5 43" fill="none" stroke="#8d4436" strokeWidth="1.8" strokeLinecap="round" />
        <circle cx="20.5" cy="41" r="2.3" fill="#f39a8c" opacity=".6" />
        <circle cx="43.5" cy="41" r="2.3" fill="#f39a8c" opacity=".6" />
      </g>
    </svg>
  );
}
