// WCAG contrast of every colour pair the illustrated sections use, also as seen with the three
// kinds of colour blindness (Machado 2009, full strength). Run: node scripts/contrast.mjs
const lin = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
export const SEE = {
  normal: [[1, 0, 0], [0, 1, 0], [0, 0, 1]],
  protan: [[0.152286, 1.052583, -0.204868], [0.114503, 0.786281, 0.099216], [-0.003882, -0.048116, 1.051998]],
  deutan: [[0.367322, 0.860646, -0.227968], [0.280085, 0.672501, 0.047413], [-0.01182, 0.04294, 0.968881]],
  tritan: [[1.255528, -0.076749, -0.178779], [-0.078411, 0.930809, 0.147602], [0.004733, 0.691367, 0.3039]],
};
const lum = (h, m) => { const c = lin(h); const [r, g, b] = m.map((x) => Math.min(1, Math.max(0, x[0] * c[0] + x[1] * c[1] + x[2] * c[2]))); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
export const ratio = (a, b, m = SEE.normal) => { const [x, y] = [lum(a, m), lum(b, m)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const R = "#c4203b", B = "#ffdc93", M = "#fff4e2", K = "#2a1410", P = "#f8b8cb";
const old = process.argv.includes("--old");
const PAIRS = old ? [
  ["poster word on red", "#dd3e58", R, 3], ["poster word on pink", "#fbd0dc", "#f8b8cb", 3], ["poster word on wine", "#9c1f3c", "#7d0d27", 3],
  ["cup lid on red", R, R, 3], ["step number on butter", "#ffe8b8", B, 3], ["pacifier ring on its wall", R, "#dd3e58", 3], ["mask strap on pink", B, "#f8b8cb", 3], ["straw on red", "#7d0d27", R, 3],
] : [
  ["big word: red on milk", R, M, 3],
  ["text: milk on red", M, R, 4.5], ["text: dark on milk", K, M, 4.5], ["text: milk on dark", M, K, 4.5],
  ["card label: red on milk", R, M, 4.5], ["outline on red (light)", M, R, 3], ["outline on milk", K, M, 3],
  ["big word: pink on red", P, R, 3], ["big word: red on pink", R, P, 3], ["text: dark on pink", K, P, 4.5], ["outline on pink", K, P, 3],
  ["hero: pink ADIDA on red", "#f8b8cb", R, 3], ["hero: tag text on paper", "#a51832", "#f8e5cb", 4.5], ["hero: field text on butter", "#3b0d22", B, 4.5],
];
let bad = 0;
for (const [n, a, b, need] of PAIRS) {
  const v = Object.entries(SEE).map(([k, m]) => [k, ratio(a, b, m)]);
  const ok = v.every(([, r]) => r >= need); if (!ok) bad++;
  console.log(ok ? "PASS" : "FAIL", n.padEnd(30), `need ${need}`, v.map(([k, r]) => `${k} ${r.toFixed(2)}`).join("  "));
}
console.log(bad ? `${bad} failing` : "all pass");
