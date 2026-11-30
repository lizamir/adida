// Smaller pieces: candle jar on a wood slab, pacifier clip, and the gift box.
import * as THREE from "three";
import { glass, woodTexture, liveTexture, weaveTexture } from "../materials.js";
import { drawPattern, drawName } from "../textures/patterns.js";

/** Glass jar with autumn-leaf wrap, rope, wood slab and a lit tealight. */
export function createCandle({ light: withLight = true, tex = 1 } = {}) {
  const group = new THREE.Group();
  const slab = new THREE.Mesh(
    new THREE.CylinderGeometry(0.78, 0.82, 0.16, 40),
    new THREE.MeshStandardMaterial({ map: woodTexture("#6b3d22", "#3e2213", true), roughness: 0.55 }),
  );
  slab.scale.set(1.15, 1, 0.95);
  slab.position.y = 0.08;
  slab.castShadow = slab.receiveShadow = true;

  const jar = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.85, 56, 1, true), glass());
  jar.position.set(-0.2, 0.585, 0);
  jar.renderOrder = 3;

  const print = liveTexture(Math.round(1024 * tex), Math.round(340 * tex));
  const wrapMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.405, 0.405, 0.7, 72, 1, true, Math.PI, Math.PI * 2),
    new THREE.MeshStandardMaterial({ map: print.texture, transparent: true, alphaTest: 0.4, side: THREE.DoubleSide, roughness: 0.4 }),
  );
  wrapMesh.position.copy(jar.position);

  const rope = new THREE.Mesh(
    new THREE.TorusGeometry(0.41, 0.035, 10, 60),
    new THREE.MeshStandardMaterial({ color: 0xa47b52, roughness: 1, bumpMap: weaveTexture(), bumpScale: 2 }),
  );
  rope.rotation.x = Math.PI / 2;
  rope.position.set(-0.2, 0.96, 0);

  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.1, 32), new THREE.MeshStandardMaterial({ color: 0xd8d8d8, metalness: 0.9, roughness: 0.3 }));
  cup.position.set(0.52, 0.21, 0.15);
  const wax = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.155, 0.02, 32), new THREE.MeshStandardMaterial({ color: 0xfff6e8, roughness: 0.7 }));
  wax.position.set(0.52, 0.255, 0.15);
  const flame = new THREE.Mesh(new THREE.SphereGeometry(0.04, 16, 16), new THREE.MeshBasicMaterial({ color: 0xffc46b }));
  flame.scale.set(1, 2.2, 1);
  flame.position.set(0.52, 0.34, 0.15);
  const light = new THREE.PointLight(0xffa040, 1.2, 2.2, 2);
  light.position.set(0.52, 0.45, 0.15);
  group.add(slab, jar, wrapMesh, rope, cup, wax, flame);
  if (withLight) group.add(light);

  function setDesign({ pattern, colorHex, text }) {
    const { ctx, canvas, texture } = print;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawPattern(ctx, pattern === "none" ? "leaves" : pattern, colorHex, canvas.width, canvas.height * 0.8, { density: 7, scale: 1.05, seed: 4 });
    drawName(ctx, text || "love grows", "#e0a43a", canvas.width / 2, canvas.height * 0.9, 50 * tex, {
      font: "'Great Vibes', cursive",
    });
    texture.needsUpdate = true;
  }

  /** Small flicker for the flame. */
  function animate(t) {
    const f = 1 + Math.sin(t * 13) * 0.08 + Math.sin(t * 7.3) * 0.06;
    flame.scale.y = 2.2 * f;
    light.intensity = 1.1 * f;
  }
  return { group, setDesign, animate };
}

/** Wooden clip with a bead chain and a pacifier. */
export function createClip() {
  const group = new THREE.Group();
  const colors = [0xe9b7ad, 0xf3ece2, 0x9cb89c, 0xd9a441];
  const beadMat = colors.map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.45 }));
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.7, 0.05, 0),
    new THREE.Vector3(-0.35, 0.08, 0.25),
    new THREE.Vector3(0.05, 0.05, 0.3),
    new THREE.Vector3(0.45, 0.06, 0.1),
    new THREE.Vector3(0.65, 0.05, -0.15),
  ]);
  const n = 16;
  for (let i = 0; i < n; i++) {
    const p = curve.getPoint(i / (n - 1));
    const big = i % 3 === 0;
    const bead = new THREE.Mesh(new THREE.SphereGeometry(big ? 0.075 : 0.055, 20, 16), beadMat[i % beadMat.length]);
    bead.position.copy(p);
    bead.castShadow = true;
    group.add(bead);
  }
  const clip = new THREE.Mesh(
    new THREE.BoxGeometry(0.34, 0.08, 0.14),
    new THREE.MeshStandardMaterial({ map: woodTexture("#d9b07a", "#b48550"), roughness: 0.6 }),
  );
  clip.position.set(-0.86, 0.05, -0.04);
  clip.castShadow = true;
  const shield = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.05, 40), new THREE.MeshStandardMaterial({ color: 0xe9b7ad, roughness: 0.35 }));
  shield.scale.set(1.3, 1, 1);
  shield.position.set(0.82, 0.04, -0.25);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.025, 10, 30), new THREE.MeshStandardMaterial({ color: 0xf3ece2, roughness: 0.4 }));
  ring.rotation.x = Math.PI / 2;
  ring.position.set(0.82, 0.09, -0.25);
  group.add(clip, shield, ring);
  return { group, setDesign: () => {} };
}

/** Open gift box with crinkle paper and a lid that leans behind, printed with the name. */
export function createGiftBox() {
  const group = new THREE.Group();
  const boxMat = new THREE.MeshStandardMaterial({ color: 0xefe4d2, roughness: 0.7 });
  const W = 2.2;
  const D = 1.5;
  const H = 0.55;
  const t = 0.04;

  // base: floor + four walls so items can sit inside
  const floor = new THREE.Mesh(new THREE.BoxGeometry(W, t, D), boxMat);
  floor.position.y = t / 2;
  const walls = [
    [W, H, t, 0, H / 2, D / 2],
    [W, H, t, 0, H / 2, -D / 2],
    [t, H, D, W / 2, H / 2, 0],
    [t, H, D, -W / 2, H / 2, 0],
  ].map(([w, h, d, x, y, z]) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), boxMat);
    m.position.set(x, y, z);
    m.castShadow = m.receiveShadow = true;
    return m;
  });
  floor.receiveShadow = true;
  group.add(floor, ...walls);

  // crinkle paper
  const paperMat = new THREE.MeshStandardMaterial({ color: 0xd9b26a, roughness: 0.6, metalness: 0.2 });
  const strip = new THREE.BoxGeometry(0.16, 0.012, 0.03);
  const paper = new THREE.InstancedMesh(strip, paperMat, 420);
  const m4 = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  for (let i = 0; i < 420; i++) {
    q.setFromEuler(new THREE.Euler(Math.random() * 3, Math.random() * 3, Math.random() * 3));
    m4.compose(
      new THREE.Vector3((Math.random() - 0.5) * (W - 0.15), 0.1 + Math.random() * 0.32, (Math.random() - 0.5) * (D - 0.15)),
      q,
      new THREE.Vector3(1, 1, 1),
    );
    paper.setMatrixAt(i, m4);
  }
  group.add(paper);

  // lid leaning behind with the printed name + ribbon
  const print = liveTexture(1024, 700);
  const lidTop = new THREE.MeshStandardMaterial({ map: print.texture, roughness: 0.65 });
  const lid = new THREE.Mesh(new THREE.BoxGeometry(W + 0.08, D + 0.08, 0.16), [boxMat, boxMat, boxMat, boxMat, lidTop, boxMat]);
  lid.position.set(0, (D + 0.08) / 2 + 0.02, -D / 2 - 0.35);
  lid.rotation.x = -0.22;
  lid.castShadow = true;
  group.add(lid);

  function setDesign({ text, colorHex, boxHex }) {
    boxMat.color.set(boxHex);
    const { ctx, canvas, texture } = print;
    const dark = new THREE.Color(boxHex).getHSL({}).l < 0.3;
    ctx.fillStyle = boxHex;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    // ribbon
    const ribbon = ctx.createLinearGradient(0, 0, canvas.width, 0);
    ribbon.addColorStop(0, "#b8822a");
    ribbon.addColorStop(0.5, "#f4d27e");
    ribbon.addColorStop(1, "#b8822a");
    ctx.fillStyle = ribbon;
    ctx.fillRect(canvas.width * 0.82, 0, 54, canvas.height);
    ctx.fillStyle = dark ? "rgba(255,255,255,.55)" : "rgba(40,25,15,.55)";
    ctx.font = "600 34px Fredoka, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("A D I D A", canvas.width * 0.42, canvas.height * 0.28);
    drawName(ctx, text || "באהבה", dark && colorHex === "#1a1612" ? "#d9a441" : colorHex, canvas.width * 0.42, canvas.height * 0.55, 150);
    texture.needsUpdate = true;
  }
  return { group, setDesign, size: { W, D, H } };
}
