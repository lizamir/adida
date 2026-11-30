// The Adida store as one 3D room. Each wall is a department in its own color;
// tabs turn the camera to a wall. Items react to hover and can be redesigned live.
import * as THREE from "three";
import { createStage } from "./stage.js";
import { createCup } from "./models/cup.js";
import { createOnesie, createTote, createMask } from "./models/fabric.js";
import { createCandle } from "./models/extras.js";
import { makeCanvas } from "./textures/patterns.js";
import { tween, stepTweens, ease } from "./tween.js";
import { drawLogo } from "../lib/logo.js";
import { WALLS, FLOOR, ONESIES, CUPS, TOTES, HOME } from "../content/store.js";
import { COLORS } from "../content/studio.js";

const R = 5; // half room size
const H = 6; // room height
const EYE = 2.25;
const LOOK_Y = 2.2;
const hex = (id) => COLORS.find((c) => c.id === id)?.hex ?? "#d9a441";
const toDesign = (d) => ({
  pattern: d.pattern,
  colorHex: hex(d.color),
  patternHex: d.patternColor ? hex(d.patternColor) : undefined,
  text: d.text,
  motif: d.motif,
});

/** Wall color with soft diagonal light streaks, like a lit showroom wall. */
function wallTexture(color) {
  const [c, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, 512, 512);
  ctx.globalAlpha = 0.07;
  ctx.fillStyle = "#ffffff";
  [[60, 90], [210, 40], [330, 120]].forEach(([x, w]) => {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + w, 0);
    ctx.lineTo(x + w - 260, 512);
    ctx.lineTo(x - 260, 512);
    ctx.fill();
  });
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

const white = () => new THREE.MeshStandardMaterial({ color: 0xfbf8f5, roughness: 0.8 });
const chrome = () => new THREE.MeshStandardMaterial({ color: 0xdddddd, metalness: 1, roughness: 0.22 });
const darkWood = () => new THREE.MeshStandardMaterial({ color: 0x3a2a22, roughness: 0.6 });

function box(w, h, d, mat) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.castShadow = m.receiveShadow = true;
  return m;
}

/** Open shelving unit with cols x rows cells. Returns the group and each cell's center. */
function cubby(cols, rows, cw, ch, depth, mat) {
  const g = new THREE.Group();
  const t = 0.045;
  const W = cols * cw;
  const Hh = rows * ch;
  const back = box(W + t, Hh + t, 0.02, mat);
  back.position.z = -depth / 2;
  g.add(back);
  for (let i = 0; i <= rows; i++) {
    const s = box(W + t, t, depth, mat);
    s.position.y = -Hh / 2 + i * ch;
    g.add(s);
  }
  for (let j = 0; j <= cols; j++) {
    const s = box(t, Hh + t, depth, mat);
    s.position.x = -W / 2 + j * cw;
    g.add(s);
  }
  const cells = [];
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++)
      cells.push(new THREE.Vector3(-W / 2 + cw * (c + 0.5), Hh / 2 - ch * (r + 1) + t / 2, 0));
  return { group: g, cells };
}

/** Wire hanger hook over a rail. */
function hanger() {
  const g = new THREE.Group();
  const mat = chrome();
  const shoulders = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.01, 8, 30, Math.PI), mat);
  shoulders.scale.y = 0.32;
  shoulders.position.y = -0.06;
  const hook = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.009, 8, 20, Math.PI * 1.4), mat);
  hook.position.y = 0.02;
  hook.rotation.z = -0.2;
  g.add(shoulders, hook);
  return g;
}

export function createRoomScene(canvas, { onHover, onSelect, onFirstFrame, onWall, onTapOutside } = {}) {
  const stage = createStage(canvas, { fov: 50, position: [0, EYE, 0.01], target: [0, EYE, -1], neutral: true });
  const { scene, camera, renderer, key, rim } = stage;
  rim.intensity = 0;
  key.intensity = 1.5;
  key.color.set(0xffffff);
  key.shadow.camera.left = -4.5;
  key.shadow.camera.right = 4.5;
  key.shadow.camera.top = 4;
  key.shadow.camera.bottom = -2;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.radius = 10;
  key.shadow.blurSamples = 16;
  scene.add(new THREE.HemisphereLight(0xffffff, 0xf6b8a2, 1.15));
  scene.add(key.target);

  // ----- Room shell -----
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(2 * R, 2 * R), new THREE.MeshStandardMaterial({ color: FLOOR, roughness: 0.9 }));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(2 * R, 2 * R), new THREE.MeshStandardMaterial({ color: 0xfff5f0 }));
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.y = H;
  scene.add(floor, ceiling);

  const selectable = [];
  const items = [];
  const walls = WALLS.map((color, i) => {
    const g = new THREE.Group();
    g.rotation.y = (i * Math.PI) / 2;
    const plane = new THREE.Mesh(
      new THREE.PlaneGeometry(2 * R, H),
      new THREE.MeshStandardMaterial({ map: wallTexture(color), roughness: 0.95 }),
    );
    plane.position.set(0, H / 2, -R);
    plane.receiveShadow = true;
    g.add(plane);
    scene.add(g);
    return g;
  });

  /** Registers a product so it can be hovered and redesigned. */
  const kindCount = {};
  function addItem(wallIndex, kind, model, data, pos, { scale = 1, rot = [0, 0, 0], sway = false } = {}) {
    const root = new THREE.Group();
    root.position.copy(pos);
    root.rotation.set(...rot);
    model.group.scale.setScalar(scale);
    root.add(model.group);
    walls[wallIndex].add(root);
    kindCount[kind] = (kindCount[kind] ?? -1) + 1;
    const item = { kind, index: kindCount[kind], model, data: { ...data }, root, base: pos.clone(), scale, lift: 0, wall: wallIndex, sway, phase: Math.random() * 6, rot0: rot[1], spin: 0, spinV: 0 };
    root.userData.item = item;
    model.setDesign(toDesign(data));
    items.push(item);
    root.traverse((o) => o.isMesh && selectable.push(o));
    return item;
  }

  // ----- Wall 0: lobby / baby (pink) — logo + rail of bodysuits -----
  {
    const [c, ctx] = makeCanvas(1400, 600);
    drawLogo(ctx, 700, 40, 5.6, { color: "#17110f", marks: "#17110f", sub: "GIFT STUDIO" });
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    const logo = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 4.2 * (600 / 1400)), new THREE.MeshBasicMaterial({ map: tex, transparent: true }));
    logo.position.set(0, 3.95, -R + 0.01);
    walls[0].add(logo);

    const railY = 2.7;
    const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 8.4, 16), chrome());
    rail.rotation.z = Math.PI / 2;
    rail.position.set(0, railY, -R + 0.5);
    rail.castShadow = true;
    walls[0].add(rail);
    [-4.2, 4.2].forEach((x) => {
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.5, 12), chrome());
      arm.rotation.x = Math.PI / 2;
      arm.position.set(x, railY, -R + 0.25);
      walls[0].add(arm);
    });

    ONESIES.forEach((d, i) => {
      const x = -3.6 + i * 0.9;
      const h = hanger();
      h.position.set(x, railY - 0.03, -R + 0.5);
      walls[0].add(h);
      const model = createOnesie({ base: d.base, tex: 0.5 });
      addItem(0, "onesie", model, d, new THREE.Vector3(x, railY - 0.55, -R + 0.5), { scale: 0.5, sway: true });
    });
  }

  // ----- Wall 1: cups (lilac) — white 3x3 cubby -----
  {
    const u = cubby(3, 3, 0.86, 0.96, 0.56, white());
    u.group.position.set(0, 2.15, -R + 0.29);
    walls[1].add(u.group);
    CUPS.forEach((d, i) => {
      const p = u.cells[i].clone().add(u.group.position);
      p.y += 0.02;
      addItem(1, "cup", createCup({ tex: 0.5 }), d, p, { scale: 0.47, rot: [0, -0.3 + Math.random() * 0.6, 0] });
    });
  }

  // ----- Wall 2: bags (orange) — dark wood peg rail with totes -----
  {
    const bar = box(6, 0.16, 0.09, darkWood());
    bar.position.set(0, 3.45, -R + 0.05);
    walls[2].add(bar);
    TOTES.forEach((d, i) => {
      const x = (i - 1) * 1.95;
      const peg = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.22, 12), darkWood());
      peg.rotation.x = Math.PI / 2;
      peg.position.set(x, 3.45, -R + 0.15);
      walls[2].add(peg);
      addItem(2, "tote", createTote({ base: d.base, tex: 0.6 }), d, new THREE.Vector3(x, 2.42, -R + 0.17), { scale: 1.12, sway: true });
    });
  }

  // ----- Wall 3: home (lime) — white cubby: candles on top, sleep masks below -----
  {
    const u = cubby(3, 2, 1.2, 1.08, 0.66, white());
    u.group.position.set(0, 1.95, -R + 0.34);
    walls[3].add(u.group);
    HOME.candles.forEach((d, i) => {
      const p = u.cells[i].clone().add(u.group.position);
      addItem(3, "candle", createCandle({ light: false, tex: 0.5 }), d, p, { scale: 0.5, rot: [0, -0.4, 0] });
    });
    HOME.masks.forEach((d, i) => {
      const p = u.cells[i + 3].clone().add(u.group.position);
      p.y += 0.3;
      addItem(3, "mask", createMask({ base: d.base, tex: 0.5 }), d, p, { scale: 0.62, rot: [-0.25, 0, 0] });
    });
  }

  // ----- Camera rig -----
  const rig = { yaw: 0, dolly: 0, lookY: LOOK_Y, pan: 0 };
  const focus = { k: 0, pos: new THREE.Vector3(), look: new THREE.Vector3() };
  let wall = 0;
  const dir = new THREE.Vector3();
  const lookTarget = new THREE.Vector3();

  function portrait() {
    return camera.aspect < 0.9;
  }

  function applyCamera() {
    const yaw = rig.yaw + rig.pan;
    dir.set(-Math.sin(yaw), 0, -Math.cos(yaw));
    const back = portrait() ? 0.2 : -2.1;
    const base = new THREE.Vector3(dir.x * (rig.dolly + back), EYE + (portrait() ? 0.5 : 0), dir.z * (rig.dolly + back));
    lookTarget.copy(base).addScaledVector(dir, 3);
    lookTarget.y = rig.lookY + (portrait() ? 0.45 : 0);
    camera.position.copy(base).lerp(focus.pos, focus.k);
    lookTarget.lerp(focus.look, focus.k);
    camera.fov = portrait() ? 60 : 53;
    camera.updateProjectionMatrix();
    camera.lookAt(lookTarget);
    // key light from behind the viewer, so items cast soft shadows on the wall
    const wy = rig.yaw;
    key.position.set(Math.sin(wy) * 1.5 - Math.cos(wy) * 1.2, 5.2, Math.cos(wy) * 1.5 + Math.sin(wy) * 1.2);
    key.target.position.set(-Math.sin(wy) * R, 1.8, -Math.cos(wy) * R);
  }

  /** Only the wall in view casts shadows, so neighbours don't leave stray shapes. */
  function syncShadows() {
    walls.forEach((g, i) => g.traverse((o) => o.isMesh && o !== g.children[0] && (o.castShadow = i === wall)));
  }

  /** Turns to a tab's wall (shortest way round) and zooms. */
  function goTo(tab) {
    wall = tab.wall;
    syncShadows();
    const target = (tab.wall * Math.PI) / 2;
    let delta = ((target - rig.yaw) % (Math.PI * 2) + Math.PI * 3) % (Math.PI * 2) - Math.PI;
    const from = { ...rig };
    const to = { yaw: rig.yaw + delta, dolly: tab.zoom ? 3.6 : 0, lookY: tab.zoom ? 2.45 : LOOK_Y, pan: 0 };
    hover(null);
    tween(
      1.1,
      (p) => {
        rig.yaw = from.yaw + (to.yaw - from.yaw) * p;
        rig.dolly = from.dolly + (to.dolly - from.dolly) * p;
        rig.lookY = from.lookY + (to.lookY - from.lookY) * p;
        rig.pan = 0;
      },
      { easing: ease.inOutCubic, done: () => stage.renderOnce() },
    );
    kick();
  }

  /** Turns to a wall by index (used by drag-snap and the side arrows). */
  function goToWall(i, fromDrag = false) {
    goTo({ wall: i, zoom: 0 });
    onWall?.(i, fromDrag);
  }

  /** Moves the camera close to one item (used while customizing). */
  function focusOn(item) {
    // aim at the item's visual center, not its origin (cups sit on their base)
    const p = new THREE.Box3().setFromObject(item.root).getCenter(new THREE.Vector3());
    const n = new THREE.Vector3(Math.sin(item.wall * Math.PI / 2), 0, Math.cos(item.wall * Math.PI / 2));
    const dist = { tote: 4.4, onesie: 3.2, cup: 3, candle: 3.2, mask: 3 }[item.kind] ?? 3;
    focus.pos.copy(p).addScaledVector(n, dist);
    focus.pos.y += 0.1;
    focus.look.copy(p);
    // shift so the item sits beside the side panel on wide screens
    if (!portrait()) {
      const side = new THREE.Vector3(n.z, 0, -n.x);
      // camera moves right so the item lands left of center, beside the panel
      focus.pos.addScaledVector(side, dist * 0.32);
      focus.look.addScaledVector(side, dist * 0.32);
    } else {
      // phone: panel covers the bottom half, so frame the item higher
      focus.look.y -= dist * 0.28;
    }
    const from = focus.k;
    tween(0.9, (k) => (focus.k = from + (1 - from) * k), { easing: ease.inOutCubic, done: () => stage.renderOnce() });
    kick();
  }
  function unfocus() {
    const from = focus.k;
    tween(0.8, (k) => (focus.k = from * (1 - k)), { easing: ease.inOutCubic, done: () => stage.renderOnce() });
    kick();
  }

  // ----- Hover & select -----
  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  let hovered = null;
  let selected = null;

  function pick(e) {
    const r = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObjects(selectable, false)[0];
    let o = hit?.object;
    while (o && !o.userData.item) o = o.parent;
    const item = o?.userData.item;
    return item && item.wall === wall ? item : null;
  }

  /** Screen position just under an item, for the HTML label. */
  function labelPoint(item) {
    const p = new THREE.Vector3();
    const b = new THREE.Box3().setFromObject(item.root);
    p.set((b.min.x + b.max.x) / 2, b.min.y, (b.min.z + b.max.z) / 2).project(camera);
    const r = canvas.getBoundingClientRect();
    return { x: ((p.x + 1) / 2) * r.width, y: ((1 - p.y) / 2) * r.height };
  }

  function hover(item) {
    if (item === hovered) return;
    hovered = item;
    canvas.style.cursor = item ? "pointer" : "";
    onHover?.(item, item ? labelPoint(item) : null);
    kick();
  }

  canvas.addEventListener("pointermove", (e) => {
    if (e.pointerType === "mouse" && !selected && !drag) hover(pick(e));
  });
  canvas.addEventListener("pointerleave", () => !selected && hover(null));

  // Drag (mouse or finger) turns the room freely; on release it snaps to the nearest wall.
  let drag = null;
  canvas.addEventListener("pointerdown", (e) => {
    if (selected) {
      drag = { x: e.clientX, last: e.clientX, spin: true, moved: false, start: selected.spin };
      selected.spinV = 0;
      selected.userSpun = true;
    } else drag = { x: e.clientX, yaw: rig.yaw, moved: false };
    canvas.setPointerCapture?.(e.pointerId);
  });
  canvas.addEventListener("pointermove", (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x;
    if (drag.spin) {
      if (Math.abs(dx) > 4) drag.moved = true;
      // 360° turntable: the open item follows the finger, with momentum on release
      selected.spin = drag.start + dx * 0.012;
      selected.spinV = (e.clientX - drag.last) * 0.012;
      drag.last = e.clientX;
      kick();
      return;
    }
    if (Math.abs(dx) > 6) drag.moved = true;
    if (drag.moved) {
      hover(null);
      rig.yaw = drag.yaw + dx * (portrait() ? 0.008 : 0.0045);
      rig.dolly *= 0.9;
      kick();
    }
  });
  const endDrag = (e) => {
    if (!drag) return;
    if (drag.spin) {
      if (!drag.moved && e.type === "pointerup" && pick(e) !== selected) onTapOutside?.();
      drag = null;
      return;
    }
    if (drag.moved) {
      const i = Math.round(rig.yaw / (Math.PI / 2));
      goToWall(((i % 4) + 4) % 4, true);
    } else if (e.type === "pointerup") {
      const item = pick(e);
      if (item) onSelect?.(item);
    }
    drag = null;
  };
  canvas.addEventListener("pointerup", endDrag);
  canvas.addEventListener("pointercancel", endDrag);

  // ----- Loop -----
  let first = true;
  stage.onFrame((dt, t) => {
    stepTweens(dt);
    items.forEach((it) => {
      const target = it === hovered || it === selected ? 1 : 0;
      it.lift += (target - it.lift) * Math.min(1, dt * 9 || 1);
      const n = 0.18 * it.lift;
      it.root.position.set(it.base.x, it.base.y + 0.04 * it.lift, it.base.z + n);
      it.model.group.scale.setScalar(it.scale * (1 + 0.08 * it.lift));
      if (it.sway) it.root.rotation.z = Math.sin(t * 0.9 + it.phase) * 0.025;
      if (it === selected) {
        if (!drag?.spin) {
          it.spin += it.spinV + (it.userSpun ? 0 : dt * 0.6);
          it.spinV *= 0.94;
        }
      } else if (it.spin) {
        it.spin *= 0.86;
        if (Math.abs(it.spin) < 0.001) it.spin = 0;
      }
      it.root.rotation.y = it.rot0 + it.spin;
    });
    applyCamera();
    if (first) {
      first = false;
      onFirstFrame?.();
    }
  });

  /** Renders a few frames when the loop is paused (reduced motion). */
  function kick() {
    if (!stage.isAnimating()) {
      stage.renderOnce();
      requestAnimationFrame(() => stage.renderOnce());
    }
  }

  syncShadows();
  applyCamera();
  stage.renderOnce();

  return {
    goTo,
    goToWall,
    step(dir) {
      goToWall((((wall + dir) % 4) + 4) % 4);
    },
    findItem(kind, index) {
      return items.find((it) => it.kind === kind && it.index === index) ?? null;
    },
    select(item) {
      if (selected && selected !== item) {
        selected.spin = Math.atan2(Math.sin(selected.spin), Math.cos(selected.spin));
        selected.userSpun = false;
      }
      selected = item;
      hovered = null;
      onHover?.(null, null);
      if (item) focusOn(item);
      else unfocus();
    },
    redesign(item, design) {
      item.data = { ...item.data, ...design };
      item.model.setDesign(toDesign(item.data));
      kick();
    },
  };
}
