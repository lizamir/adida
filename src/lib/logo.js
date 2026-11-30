// Adida logo: three little "joy" marks (heart, sparkle, daisy) over a rounded
// heavy wordmark, with a spaced sub-line. Same idea as a rain store's three drops,
// re-told for gifts. Used as inline SVG in the UI and drawn onto the 3D wall.

export const MARKS = {
  heart: "M12 21s-8-5.2-8-11.2A4.6 4.6 0 0 1 12 7a4.6 4.6 0 0 1 8 2.8C20 15.8 12 21 12 21Z",
  sparkle: "M12 2.5c.9 5.3 3.3 7.7 8.6 8.6-5.3.9-7.7 3.3-8.6 8.6-.9-5.3-3.3-7.7-8.6-8.6 5.3-.9 7.7-3.3 8.6-8.6Z",
  daisy:
    "M12 9.2a2.8 2.8 0 1 0 0 5.6 2.8 2.8 0 0 0 0-5.6ZM12 2a3 3 0 0 1 3 3c0 1.1-.6 2-1.4 2.6A3 3 0 1 1 18.4 12 3 3 0 1 1 13.6 16.4 3 3 0 1 1 10.4 16.4 3 3 0 1 1 5.6 12 3 3 0 1 1 10.4 7.6 3 3 0 0 1 12 2Z",
};

export const MARK_COLORS = { heart: "#e8317f", sparkle: "#ff8a1f", daisy: "#7bbf1e" };

/**
 * Inline SVG logo.
 * color: true paints the marks in brand colors; false uses currentColor (mono).
 */
export function logoSvg({ color = false, sub = "GIFT STUDIO", className = "logo-svg" } = {}) {
  const fill = (k) => (color ? MARK_COLORS[k] : "currentColor");
  return `<svg class="${className}" viewBox="0 0 220 92" aria-hidden="true" focusable="false">
    <g transform="translate(74 0)">
      <path d="${MARKS.heart}" fill="${fill("heart")}" transform="translate(0 2) scale(.95)"/>
      <path d="${MARKS.sparkle}" fill="${fill("sparkle")}" transform="translate(25 0) scale(1.05)"/>
      <path d="${MARKS.daisy}" fill="${fill("daisy")}" transform="translate(51 2) scale(.95)"/>
    </g>
    <text x="110" y="64" text-anchor="middle" fill="currentColor" font-family="Fredoka, sans-serif" font-weight="700" font-size="44" letter-spacing="1.5">ADIDA</text>
    ${sub ? `<text x="110" y="86" text-anchor="middle" fill="currentColor" font-family="Fredoka, sans-serif" font-weight="500" font-size="10.5" letter-spacing="5.2">${sub}</text>` : ""}
  </svg>`;
}

/** Draws the logo on a 2D canvas (for the 3D lobby wall). */
export function drawLogo(ctx, cx, top, scale, { color = "#17110f", marks = color, sub = "GIFT STUDIO", shadow = true } = {}) {
  ctx.save();
  if (shadow) {
    ctx.shadowColor = "rgba(80, 10, 40, 0.28)";
    ctx.shadowBlur = 18 * scale;
    ctx.shadowOffsetY = 8 * scale;
  }
  const s = scale;
  ["heart", "sparkle", "daisy"].forEach((k, i) => {
    ctx.save();
    ctx.translate(cx - 36 * s + i * 26 * s, top);
    ctx.scale(s, s);
    ctx.fillStyle = marks === "brand" ? MARK_COLORS[k] : marks;
    ctx.fill(new Path2D(MARKS[k]));
    ctx.restore();
  });
  ctx.fillStyle = color;
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  ctx.font = `700 ${44 * s}px Fredoka, sans-serif`;
  ctx.letterSpacing = `${1.5 * s}px`;
  ctx.fillText("ADIDA", cx, top + 64 * s);
  if (sub) {
    ctx.font = `500 ${10.5 * s}px Fredoka, sans-serif`;
    ctx.letterSpacing = `${5.2 * s}px`;
    ctx.fillText(sub, cx, top + 86 * s);
  }
  ctx.restore();
}
