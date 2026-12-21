// Flat illustrations of Adida's gift items for the hero (Liz, 17.12): drawn, not photos.
// Only items from Adi's real catalogue (content.md). One hand: plum outline,
// palette fills, a few stitch lines. viewBox 64 x 64.
export type BabyKind = "onesie" | "pacifier" | "tetra" | "duck" | "mask" | "cup" | "leopard" | "bottle" | "tote" | "candle" | "shirt" | "board" | "apron";

const S = { stroke: "var(--ink)", strokeWidth: 2.2, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
const stitch = { ...S, strokeWidth: 1.3, strokeDasharray: "2.2 2.6", fill: "none" };

export function BabyItem({ kind, className = "" }: { kind: BabyKind; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 64 64" aria-hidden="true">
      {kind === "onesie" && (
        <g>
          {/* body suit with short sleeves and a snap crotch */}
          <path {...S} fill="var(--blue)" d="M23 7c2.5 4 15.5 4 18 0l13 7-4.5 10-5.5-2.5V40c0 4-2 6.5-5 8.5V55h-14v-6.5c-3-2-5-4.5-5-8.5V21.5L14.5 24 10 14z" />
          <path {...S} fill="none" d="M23 7c1 6 17 6 18 0" />
          <path {...stitch} d="M14.5 21 19 19M49.5 21 45 19M25 52h14" />
          <circle cx="28" cy="55" r="1.3" fill="var(--ink)" />
          <circle cx="32" cy="55" r="1.3" fill="var(--ink)" />
          <circle cx="36" cy="55" r="1.3" fill="var(--ink)" />
          <path fill="var(--pink)" stroke="var(--ink)" strokeWidth="1.4" d="M32 37s-5-3.2-5-6.6a2.7 2.7 0 0 1 5-1.5 2.7 2.7 0 0 1 5 1.5C37 33.8 32 37 32 37Z" />
        </g>
      )}
      {kind === "pacifier" && (
        <g>
          {/* ring handle, butterfly shield, button */}
          <circle {...S} fill="none" cx="32" cy="15" r="9" strokeWidth="4.6" stroke="var(--ink)" />
          <circle cx="32" cy="15" r="9" fill="none" stroke="var(--lavender)" strokeWidth="2" />
          <path {...S} fill="var(--blue)" d="M32 26c7-6 22-5 22 6 0 10-12 14-22 9-10 5-22 1-22-9 0-11 15-12 22-6Z" />
          <path {...stitch} d="M16 32c0-5 8-6 12-3M48 32c0-5-8-6-12-3" />
          <circle {...S} fill="var(--lavender)" cx="32" cy="33" r="6" />
          <ellipse {...S} fill="var(--pink)" cx="32" cy="50" rx="5" ry="7" />
        </g>
      )}
      {kind === "tetra" && (
        <g>
          {/* a stack of folded cloth diapers with striped edges */}
          <path {...S} fill="var(--lavender)" d="M10 40 32 30l22 10-22 11z" />
          <path {...S} fill="var(--lavender)" d="M10 40v6l22 11 22-11v-6L32 51z" />
          <path {...S} fill="#efe6f5" d="M10 30 32 20l22 10-22 11z" />
          <path {...S} fill="#efe6f5" d="M10 30v6l22 11 22-11v-6L32 41z" />
          <path stroke="var(--blue)" strokeWidth="2.2" fill="none" d="M15 30.5 32 23l17 7.5M15 30.5 32 38l17-7.5" />
          <path {...stitch} d="M12 39l20 10 20-10" />
          {/* a little ribbon tie */}
          <path {...S} fill="var(--pink)" d="M32 38c-4-4-9-3-8 0s5 2 8 0c3 2 7 3 8 0s-4-4-8 0Z" />
        </g>
      )}
      {kind === "duck" && (
        <g>
          {/* soft plush duckling */}
          <path {...S} fill="#efe6f5" d="M12 40c0-9 8-13 15-12-3-3-4-6-4-9 0-6 5-10 11-10s11 4 11 10c0 5-3 8-6 10 7 1 12 6 12 12 0 8-8 13-20 13S12 49 12 40Z" />
          <path {...S} fill="var(--blue)" d="M22 40c4-5 13-5 15 1-4 6-12 5-15-1Z" />
          <path {...S} fill="var(--pink)" d="M44 17c4-1 8 0 9 2-2 2-6 3-9 2z" />
          <circle cx="38" cy="16" r="1.9" fill="var(--ink)" />
          <path {...stitch} d="M18 48c6 4 20 5 28 0" />
        </g>
      )}
      {kind === "mask" && (
        <g>
          {/* sleep mask with closed eyes */}
          <path {...S} fill="none" stroke="var(--blue)" strokeWidth="3" d="M6 30c-2-6 2-10 6-10M58 30c2-6-2-10-6-10" />
          <path {...S} fill="var(--lavender)" d="M32 22c6-6 24-6 24 8s-14 14-24 8C22 44 8 44 8 30s18-14 24-8Z" />
          <path {...S} fill="none" d="M15 31c3 3 8 3 11 0M38 31c3 3 8 3 11 0" />
          <path {...S} fill="none" strokeWidth="1.5" d="M17 34l-1 3M21 35v3M25 34l1 3M40 34l-1 3M44 35v3M48 34l1 3" />
          <path {...stitch} d="M12 28c4-6 14-6 18-2M34 26c4-4 14-4 18 2" />
        </g>
      )}
      {(kind === "cup" || kind === "leopard") && (
        <g>
          {/* glass tumbler: "for the teacher" with little pots, or leopard print with a name */}
          <path {...S} fill={kind === "cup" ? "#efe6f5" : "var(--pink)"} d="M16 10h32l-4 44a4 4 0 0 1-4 4H24a4 4 0 0 1-4-4z" />
          <ellipse {...S} fill="none" cx="32" cy="10" rx="16" ry="3" />
          {kind === "cup" ? (
            <>
              <path {...S} fill="var(--lavender)" d="M22 40h8l-1 8h-6zM34 40h8l-1 8h-6z" />
              <path {...S} fill="none" stroke="var(--blue)" strokeWidth="2" d="M26 40c0-4-3-6-3-9M26 40c0-3 3-5 4-7M38 40c0-5 0-8-2-11M38 40c1-3 3-4 4-5" />
              <path {...S} fill="none" strokeWidth="1.6" d="M24 22c2-2 4 2 6 0s4 2 6 0 4 2 4 0" />
            </>
          ) : (
            <>
              {[[23, 20], [36, 17], [41, 30], [27, 34], [36, 44], [24, 48], [31, 25]].map(([x, y], i) => (
                <path key={i} fill="var(--ink)" d={`M${x} ${y}c2-2 5-1 5 1s-3 3-5 2-2-1 0-3Z`} />
              ))}
              <path {...S} fill="none" stroke="var(--blue)" strokeWidth="2.4" d="M22 40c3-3 5 3 8 0s5 3 8 0 4 2 5 0" />
            </>
          )}
        </g>
      )}
      {kind === "bottle" && (
        <g>
          <rect {...S} fill="var(--lavender)" x="25" y="4" width="14" height="9" rx="3" />
          <path {...S} fill="var(--blue)" d="M22 13h20c2 0 4 2 4 4v38c0 3-2 5-5 5H23c-3 0-5-2-5-5V17c0-2 2-4 4-4z" />
          <rect {...S} fill="var(--pink)" x="18" y="30" width="28" height="12" />
          <path {...S} fill="none" strokeWidth="1.6" d="M23 36c2-2 4 2 6 0s4 2 6 0 4 2 6 0" />
          <path {...stitch} d="M22 20v6" />
        </g>
      )}
      {kind === "tote" && (
        <g>
          <path {...S} fill="none" strokeWidth="2.6" d="M23 22c0-12 18-12 18 0" />
          <path {...S} fill="var(--lavender)" d="M12 22h40l-3 34H15z" />
          <path {...stitch} d="M15 26h34" />
          <path fill="var(--pink)" stroke="var(--ink)" strokeWidth="1.8" d="M32 48s-8-5-8-10.5a4.3 4.3 0 0 1 8-2.3 4.3 4.3 0 0 1 8 2.3C40 43 32 48 32 48Z" />
        </g>
      )}
      {kind === "candle" && (
        <g>
          <path {...S} fill="var(--blue)" d="M32 6c4 5 5 9 0 12-5-3-4-7 0-12Z" />
          <path {...S} fill="none" d="M32 18v5" />
          <path {...S} fill="#efe6f5" d="M16 22h32v30c0 3-2 6-6 6H22c-4 0-6-3-6-6z" />
          <path fill="var(--pink)" d="M17.2 30h29.6v22c0 2.4-1.8 4.8-4.8 4.8H22c-3 0-4.8-2.4-4.8-4.8z" opacity=".85" />
          <rect {...S} fill="var(--lavender)" x="21" y="36" width="22" height="12" rx="2" />
          <path {...S} fill="none" strokeWidth="1.5" d="M25 42c2-2 3 2 5 0s3 2 5 0 3 2 4 0" />
        </g>
      )}
      {kind === "shirt" && (
        <g>
          {/* birthday t-shirt with a big star */}
          <path {...S} fill="var(--lavender)" d="M22 8c2 4 18 4 20 0l15 8-5 11-6-3v32H18V24l-6 3-5-11z" />
          <path {...S} fill="none" d="M22 8c2 6 18 6 20 0" />
          <path {...S} fill="var(--pink)" d="M32 26l3 7 7 .6-5.4 4.6 1.8 7-6.4-4-6.4 4 1.8-7-5.4-4.6 7-.6z" />
          <path {...stitch} d="M12 24l5-2M52 24l-5-2" />
        </g>
      )}
      {kind === "board" && (
        <g>
          {/* cutting board with an engraved dedication */}
          <path {...S} fill="#efe6f5" d="M14 14h36c3 0 5 2 5 5v26c0 3-2 5-5 5H40v6c0 2-2 3-4 3h-8c-2 0-4-1-4-3v-6H14c-3 0-5-2-5-5V19c0-3 2-5 5-5z" />
          <circle {...S} fill="var(--pink)" cx="32" cy="55" r="2" />
          <path {...S} fill="none" stroke="var(--lavender)" strokeWidth="2" d="M16 20h32v24H16z" />
          <path fill="var(--pink)" stroke="var(--ink)" strokeWidth="1.5" d="M32 32s-5-3-5-6.5a2.7 2.7 0 0 1 5-1.4 2.7 2.7 0 0 1 5 1.4C37 29 32 32 32 32Z" />
          <path {...S} fill="none" strokeWidth="1.5" d="M22 38c2-2 4 2 6 0s4 2 6 0 4 2 6 0" />
        </g>
      )}
      {kind === "apron" && (
        <g>
          <path {...S} fill="none" stroke="var(--lavender)" strokeWidth="3" d="M24 14c0-8 16-8 16 0" />
          <path {...S} fill="var(--blue)" d="M22 12h20v10l8 4-2 30c0 2-2 3-4 3H20c-2 0-4-1-4-3l-2-30 8-4z" />
          <path {...S} fill="none" stroke="var(--lavender)" strokeWidth="3" d="M14 28c-6 2-8 6-8 10M50 28c6 2 8 6 8 10" />
          <rect {...S} fill="var(--pink)" x="24" y="38" width="16" height="11" rx="2" />
          <path {...stitch} d="M18 30h28" />
        </g>
      )}
    </svg>
  );
}
