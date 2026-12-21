// Adida wordmark with the heart, star and flower marks. Text uses Fredoka like the original logo.
export const MARKS = {
  heart: "M12 21s-8-5.2-8-11.2A4.6 4.6 0 0 1 12 7a4.6 4.6 0 0 1 8 2.8C20 15.8 12 21 12 21Z",
  star: "M12 2.5c.9 5.3 3.3 7.7 8.6 8.6-5.3.9-7.7 3.3-8.6 8.6-.9-5.3-3.3-7.7-8.6-8.6 5.3-.9 7.7-3.3 8.6-8.6Z",
  flower:
    "M12 9.2a2.8 2.8 0 1 0 0 5.6 2.8 2.8 0 0 0 0-5.6ZM12 2a3 3 0 0 1 3 3c0 1.1-.6 2-1.4 2.6A3 3 0 1 1 18.4 12 3 3 0 1 1 13.6 16.4 3 3 0 1 1 10.4 16.4 3 3 0 1 1 5.6 12 3 3 0 1 1 10.4 7.6 3 3 0 0 1 12 2Z",
};

export function Logo({ className = "", color = false }: { className?: string; color?: boolean }) {
  return (
    <svg className={className} viewBox="0 0 220 92" role="img" aria-label="Adida">
      <g transform="translate(74 0)">
        <path d={MARKS.heart} fill={color ? "#302332" : "currentColor"} transform="translate(0 2) scale(.95)" />
        <path d={MARKS.star} fill={color ? "#c58e9d" : "currentColor"} transform="translate(25 0) scale(1.05)" />
        <path d={MARKS.flower} fill={color ? "#ddb9bf" : "currentColor"} fillRule="evenodd" transform="translate(51 2) scale(.95)" />
      </g>
      <text x="110" y="64" textAnchor="middle" fill="currentColor" fontFamily="var(--font-fredoka), sans-serif" fontWeight="700" fontSize="44" letterSpacing="1.5">ADIDA</text>
      <text x="110" y="86" textAnchor="middle" fill="currentColor" fontFamily="var(--font-fredoka), sans-serif" fontWeight="500" fontSize="10.5" letterSpacing="5.2">GIFT STUDIO</text>
    </svg>
  );
}

export function Mark({ name, className = "", fill }: { name: keyof typeof MARKS; className?: string; fill: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path d={MARKS[name]} fill={fill} fillRule="evenodd" />
    </svg>
  );
}

export function WaIcon({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm5.3 14.2c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7-2.8-1.1-4.5-4-4.7-4.2-.1-.2-1.1-1.5-1.1-2.8 0-1.4.7-2 1-2.3.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.4 0 .5l-.3.5-.4.4c-.1.1-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.3 2.4 1.5.3.1.5.1.6-.1l.9-1c.2-.3.4-.2.6-.1l1.9.9c.3.1.5.2.5.3.1.1.1.6-.1 1.2Z" />
    </svg>
  );
}
