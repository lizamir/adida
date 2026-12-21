"use client";
// Confetti for the hero, round 8 (Liz, 20.12: "too much"): no more ambient rain.
// Only a small puff of paper strips out of the box when an item goes in
// ("adida:burst", detail { x, y, big } in client px); the last item gets a slightly
// bigger one. Paper strips only, no dots. Off with reduced motion. Calm palette.
import { useEffect, useRef } from "react";

const INK = "#302332";
const COLORS = ["#c58e9d", "#ebe1d6", "#e2c4c8", INK];
const HEART_D = "M12 21s-8-5.2-8-11.2A4.6 4.6 0 0 1 12 7a4.6 4.6 0 0 1 8 2.8C20 15.8 12 21 12 21Z";

type Piece = { x: number; y: number; vy: number; vx: number; rot: number; vr: number; s: number; kind: number; color: string; phase: number; flip: number; burst: boolean };
export type BurstDetail = { x: number; y: number; big?: boolean };

export function Confetti({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = canvas.getContext("2d")!;
    const HEART = new Path2D(HEART_D);
    let w = 0, h = 0, raf = 0, visible = true, last = performance.now();
    const dpr = Math.min(devicePixelRatio, 2);
    const pieces: Piece[] = [];

    const make = (y?: number): Piece => {
      const kind = Math.random() < 0.08 ? 1 : 0; // 0 paper strip, 1 a rare heart
      return {
        x: Math.random() * w,
        y: y ?? -20,
        vy: 22 + Math.random() * 30,
        vx: -8 - Math.random() * 8, // slight slant, like wind-blown rain
        rot: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 2.2,
        s: kind ? 9 + Math.random() * 7 : 5 + Math.random() * 6,
        kind,
        color: COLORS[Math.floor(Math.random() * (kind ? 3 : COLORS.length))],
        phase: Math.random() * Math.PI * 2,
        flip: Math.random() * Math.PI * 2,
        burst: false,
      };
    };

    const resize = () => {
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    resize();

    // a fountain out of the box: up and outward, then gravity takes it
    const onBurst = (e: Event) => {
      const d = (e as CustomEvent<BurstDetail>).detail;
      const r = canvas.getBoundingClientRect();
      const n = d.big ? (w < 760 ? 26 : 40) : w < 760 ? 10 : 16;
      for (let i = 0; i < n; i++) {
        const p = make();
        const ang = -Math.PI / 2 + (Math.random() - 0.5) * (d.big ? 1.8 : 1.2);
        const sp = (d.big ? 320 : 240) + Math.random() * (d.big ? 220 : 140);
        Object.assign(p, { x: d.x - r.left, y: d.y - r.top, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, vr: (Math.random() - 0.5) * 9, burst: true });
        pieces.push(p);
      }
      if (visible) {
        cancelAnimationFrame(raf);
        last = performance.now();
        raf = requestAnimationFrame(tick);
      }
    };
    window.addEventListener("adida:burst", onBurst);

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && pieces.length) {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      }
    });
    io.observe(canvas);

    function tick(now: number) {
      if (!visible) return;
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      ctx.clearRect(0, 0, w, h);
      for (let i = pieces.length - 1; i >= 0; i--) {
        const p = pieces[i];
        p.phase += dt * 1.6;
        p.flip += dt * 3;
        if (p.burst) {
          p.vy += 520 * dt; // gravity
          p.vx *= 1 - 1.6 * dt; // air
          p.vy = Math.min(p.vy, 260);
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          if (p.y > h + 30 || p.x < -40 || p.x > w + 40) {
            pieces.splice(i, 1);
            continue;
          }
        } else {
          p.y += p.vy * dt;
          p.x += (p.vx + Math.sin(p.phase) * 14) * dt;
          if (p.y > h + 20 || p.x < -30) Object.assign(p, make(), { x: Math.random() * (w + 60) });
        }
        p.rot += p.vr * dt;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.globalAlpha = p.color === INK ? 0.45 : 0.9;
        ctx.fillStyle = p.color;
        if (p.kind === 0) {
          // paper strip that turns over as it falls
          ctx.scale(1, Math.abs(Math.cos(p.flip)) * 0.9 + 0.1);
          ctx.fillRect(-p.s, -p.s * 0.35, p.s * 2, p.s * 0.7);
        } else {
          const k = p.s / 24;
          ctx.scale(k, k);
          ctx.translate(-12, -12);
          ctx.fill(HEART);
        }
        ctx.restore();
      }
      if (pieces.length) raf = requestAnimationFrame(tick);
    }

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("adida:burst", onBurst);
    };
  }, []);

  return <canvas ref={ref} className={className} aria-hidden="true" />;
}
