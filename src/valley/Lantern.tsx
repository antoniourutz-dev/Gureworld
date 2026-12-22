export function Lantern({ lit }: { lit: boolean }) {
  return (
    <svg
      viewBox="0 0 52 68"
      className={'lantern' + (lit ? ' lit' : '')}
      aria-hidden="true"
      fill="none"
      stroke="#142f46"
      strokeWidth="3"
      strokeLinejoin="round"
    >
      <path d="M17 16V10a9 9 0 0118 0v6" stroke={lit ? '#ffcd61' : '#96aec2'} />
      <path d="M14 17Q-5 33 14 51H38Q57 33 38 17Z" fill={lit ? '#ff8329' : '#8ba4ba'} />
      <path d="M21 17Q10 34 21 51H31Q42 34 31 17Z" stroke="none" fill={lit ? '#ffdc62' : '#ccdeea'} />
      <path
        d="M26 21L29 31L37 34L29 37L26 47L23 37L15 34L23 31Z"
        fill={lit ? '#fffbd9' : '#7893aa'}
        stroke="none"
      />
      <path d="M26 54V65M20 56L18 63M32 56L34 63" stroke={lit ? '#ff9b35' : '#96aec2'} />
      <path d="M12 12H40V18H12ZM12 50H40V56H12Z" fill={lit ? '#ffd063' : '#d6e5ed'} />
    </svg>
  );
}
