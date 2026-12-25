import type { AvatarCustomization } from '../types/world';

/** Small portrait for buttons, badges and devices without WebGL. */
export function HeroFace({ avatar, className }: { avatar: AvatarCustomization; className?: string }) {
  const hair = avatar.hairColor;
  const long = avatar.hairStyle.startsWith('long') || avatar.hairStyle === 'braids' || avatar.hairStyle === 'ponytail';
  const bob = avatar.hairStyle === 'bob';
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
        <ellipse cx="32" cy="33" rx="17" ry="17.5" fill="#f2c9a9" />
        <path
          d={
            avatar.hairStyle === 'long_fringe'
              ? 'M14 31C13 11 51 11 50 31L46 27H18Z'
              : 'M14 32C12 9 52 9 50 32Q47 22 38 19Q29 28 17 25Z'
          }
          fill={hair}
        />
        {[25, 39].map((x) => (
          <g key={x}>
            <ellipse cx={x} cy="35" rx="3.9" ry="4.7" fill="#fffdf6" />
            <circle cx={x} cy="35.4" r="3.1" fill={avatar.eyeColor ?? '#4a2f22'} />
            <circle cx={x} cy="35.4" r="1.6" fill="#17212b" />
            <circle cx={x - 1} cy="34" r="0.9" fill="#fff" />
          </g>
        ))}
        <path d="M27.5 43Q32 47 36.5 43" fill="none" stroke="#8d4436" strokeWidth="1.8" strokeLinecap="round" />
        <circle cx="20.5" cy="41" r="2.3" fill="#f39a8c" opacity=".6" />
        <circle cx="43.5" cy="41" r="2.3" fill="#f39a8c" opacity=".6" />
      </g>
    </svg>
  );
}
