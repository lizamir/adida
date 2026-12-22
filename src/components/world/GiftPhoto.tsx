"use client";
// A gift with the visitor's name made part of it: thread on cloth, a burnt line on wood, ink on glass
// and paper (lib/stitch.ts works on the photo's own light). Drawn when it comes near the screen.
import { useEffect, useRef } from "react";
import Image, { getImageProps } from "next/image";
import { paintName, type Finish } from "@/lib/stitch";
import { dirOf, fontOf, useGift, type FontId } from "@/lib/personal";
import { giftOf } from "@/lib/catalog";

const RED = "#a81631", MILK = "#fff4e2", BURNT = "#5b2d13";
// x/y: centre of the name, max: the widest it may get, size: the largest letter (all in picture pixels)
type Spot = { x: number; y: number; max: number; size: number; rot?: number; hex: string; finish: Finish };
const SPOTS: Record<string, Spot> = {
  onesie: { x: 450, y: 450, max: 500, size: 250, hex: RED, finish: "thread" },
  mask: { x: 500, y: 178, max: 620, size: 275, hex: MILK, finish: "thread" },
  cup: { x: 227, y: 690, max: 330, size: 205, hex: RED, finish: "print" },
  board: { x: 347, y: 590, max: 520, size: 270, hex: BURNT, finish: "wood" },
  tote: { x: 263, y: 610, max: 400, size: 210, hex: RED, finish: "thread" },
  apron: { x: 277, y: 400, max: 250, size: 140, hex: RED, finish: "thread" },
  candle: { x: 291, y: 538, max: 430, size: 215, hex: RED, finish: "print" },
  bottle: { x: 124, y: 520, max: 330, size: 150, rot: -90, hex: RED, finish: "print" },
  shirt: { x: 497, y: 500, max: 470, size: 230, hex: RED, finish: "thread" },
  pacifier: { x: 74, y: 460, max: 420, size: 82, rot: -90, hex: RED, finish: "thread" },
  pack: { x: 432, y: 392, max: 220, size: 105, hex: RED, finish: "print" },
};

const pics = new Map<string, Promise<HTMLImageElement>>();
const load = (src: string) => {
  let p = pics.get(src);
  if (!p) {
    p = new Promise((ok, no) => {
      const i = new window.Image();
      i.onload = () => ok(i);
      i.onerror = no;
      i.src = src;
    });
    p.catch(() => pics.delete(src));
    pics.set(src, p);
  }
  return p;
};

export function GiftPhoto({ id, sizes, name, font, eager }: { id: string; sizes: string; name?: string; font?: FontId; eager?: boolean }) {
  const gift = useGift();
  const text = name ?? gift.name, face = font ?? gift.font;
  const ref = useRef<HTMLCanvasElement>(null);
  const { w, h, img: src, name: what } = giftOf(id);
  const s = SPOTS[id];
  const under = getImageProps({ src, alt: "", width: w, height: h }).props.src;

  useEffect(() => {
    const canvas = ref.current!;
    let live = true, timer = 0;
    const draw = async () => {
      const f = fontOf(face);
      const family = getComputedStyle(document.documentElement).getPropertyValue(f.v).trim() || "sans-serif";
      const [pic] = await Promise.all([load(under), document.fonts.load(`${f.weight} 100px ${family}`, text).catch(() => null)]);
      if (!live) return;
      const n = paintName(pic, w, h, { ...s, size: s.size * f.k, text, dir: dirOf(text), family, weight: f.weight, grow: f.grow + 0.014, scale: 1 });
      canvas.width = n.canvas.width;
      canvas.height = n.canvas.height;
      canvas.getContext("2d")!.drawImage(n.canvas, 0, 0);
      canvas.style.cssText = `left:${(n.x / w) * 100}%;top:${(n.y / h) * 100}%;width:${(n.w / w) * 100}%;height:${(n.h / h) * 100}%`;
    };
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      timer = window.setTimeout(() => void draw().catch(() => {}), 60);
    }, { rootMargin: "60%" });
    io.observe(canvas.parentElement!);
    return () => {
      live = false;
      clearTimeout(timer);
      io.disconnect();
    };
  }, [text, face, under, w, h, s]);

  return (
    <span className="gp" style={{ aspectRatio: `${w} / ${h}` }}>
      <Image src={src} alt={`${what}, הדמיה עם השם ${text}`} width={w} height={h} sizes={sizes} loading={eager ? "eager" : "lazy"} draggable={false} />
      <canvas ref={ref} aria-hidden="true" />
    </span>
  );
}
