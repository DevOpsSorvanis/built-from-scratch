// 3D printer components for "How does a 3D printer work?" (Deep Dive look: soft clay shapes, warm metals, glow inside).
// Units are metres. Everything is posed as a pure function of time by the shot (call .set(...) every frame).
import * as THREE from 'three';
import { rbox, mesh } from './sdf.js';
import { xrayMaterial } from './sets.js';

const TAU = Math.PI * 2;
const std = (color, rough = 0.6, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: rough, ...extra });
const phys = (color, extra = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.35, clearcoat: 0.6, ...extra });
const sh = (m) => { m.castShadow = true; m.receiveShadow = true; return m; };
const box = (w, h, d, mat, pos = [0, 0, 0]) => { const m = sh(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat)); m.position.set(...pos); return m; };

export const PRINT = '#FF7A1A';                                   // the filament / printed-part colour (orange PLA)
export const MAT = {
  frame: std('#2C3038', 0.45, { metalness: 0.55 }), panel: std('#E9E4DA', 0.6), dark: std('#1C1E23', 0.5),
  steel: std('#C9CED6', 0.3, { metalness: 0.9 }), bed: std('#C6A15B', 0.42, { metalness: 0.55 }), brass: std('#D9A548', 0.28, { metalness: 1 }),
  print: phys(PRINT, { roughness: 0.42, clearcoat: 0.35 }), printHot: phys(PRINT, { emissive: '#FF5A00', emissiveIntensity: 1.6 }),
};

// ═════════════════════════ THE GEAR (the printed part) ═════════════════════════
export const GEAR = { rRoot: 0.034, rTip: 0.041, teeth: 14, bore: 0.009, h: 0.024, layers: 40 };
function gearShape(g = GEAR, hole = true) {
  const s = new THREE.Shape(), N = g.teeth * 24, pitch = TAU / g.teeth;
  for (let i = 0; i <= N; i++) {
    const a = i / N * TAU, ph = (a % pitch) / pitch;
    const r = ph < 0.22 ? g.rRoot : ph < 0.36 ? g.rRoot + (g.rTip - g.rRoot) * (ph - 0.22) / 0.14 : ph < 0.64 ? g.rTip : ph < 0.78 ? g.rTip - (g.rTip - g.rRoot) * (ph - 0.64) / 0.14 : g.rRoot;
    i ? s.lineTo(Math.cos(a) * r, Math.sin(a) * r) : s.moveTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  if (hole) { const p = new THREE.Path(); p.absarc(0, 0, g.bore, 0, TAU, true); s.holes.push(p); }
  return s;
}
const circleShape = (r, holeR) => { const s = new THREE.Shape(); s.absarc(0, 0, r, 0, TAU, false); if (holeR) { const p = new THREE.Path(); p.absarc(0, 0, holeR, 0, TAU, true); s.holes.push(p); } return s; };
const extrude = (shape, depth, bevel) => { const geo = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2, curveSegments: 28 }); geo.rotateX(-Math.PI / 2); geo.translate(0, bevel, 0); return geo; };

/** the gear as a stack of printed layers. .set(k) shows k of GEAR.layers (fractional = the newest one fading in) */
export function layeredGear(mat = MAT.print, g = GEAR) {
  const group = new THREE.Group(), lh = g.h / g.layers, geo = extrude(gearShape(g), lh * 0.55, lh * 0.22), meshes = [];
  for (let i = 0; i < g.layers; i++) { const m = sh(new THREE.Mesh(geo, mat)); m.position.y = i * lh; group.add(m); meshes.push(m); }
  return { group, meshes, lh, set(k) { meshes.forEach((m, i) => { m.visible = i < Math.ceil(k); m.scale.set(1, i < Math.floor(k) ? 1 : Math.max(0.05, k - i), 1); }); } };
}
/** the gear without its top: outer wall, bore wall and honeycomb infill (what's inside a normal print). h = height built */
export function infillGear(mat = MAT.print, g = GEAR, { wall = 0.0028, cell = 0.0075, t = 0.0009, h = g.h * 0.6 } = {}) {
  const group = new THREE.Group();
  const outer = gearShape(g, false), hole = new THREE.Path(); hole.absarc(0, 0, g.rRoot - wall, 0, TAU, true); outer.holes.push(hole);
  group.add(sh(new THREE.Mesh(extrude(outer, h, 0), mat)));
  group.add(sh(new THREE.Mesh(extrude(circleShape(g.bore + wall, g.bore), h, 0), mat)));
  // honeycomb: hexagon edges on a grid, kept between the two walls
  const edges = [], R = g.rRoot - wall + 0.0005, r0 = g.bore + wall - 0.0005, side = cell / Math.sqrt(3);
  for (let row = -8; row <= 8; row++) for (let col = -8; col <= 8; col++) {
    const cx = col * cell + (row % 2 ? cell / 2 : 0), cz = row * side * 1.5;
    for (let k = 0; k < 6; k++) {
      const a0 = Math.PI / 6 + k * Math.PI / 3, a1 = a0 + Math.PI / 3;
      const x0 = cx + Math.cos(a0) * side, z0 = cz + Math.sin(a0) * side, x1 = cx + Math.cos(a1) * side, z1 = cz + Math.sin(a1) * side, mx = (x0 + x1) / 2, mz = (z0 + z1) / 2, d = Math.hypot(mx, mz);
      if (d > R - 0.0008 || d < r0 + 0.0008) continue;
      if (edges.some((e) => Math.hypot(e[0] - mx, e[1] - mz) < 1e-4)) continue;
      edges.push([mx, mz, Math.atan2(z1 - z0, x1 - x0)]);
    }
  }
  const inst = new THREE.InstancedMesh(new THREE.BoxGeometry(side + t * 0.8, h * 0.96, t), mat, edges.length), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0);
  edges.forEach(([x, z, a], i) => { q.setFromAxisAngle(up, -a); m4.compose(new THREE.Vector3(x, h * 0.48, z), q, new THREE.Vector3(1, 1, 1)); inst.setMatrixAt(i, m4); });
  inst.castShadow = inst.receiveShadow = true; group.add(inst);
  return { group, cells: edges.length };
}
/** the finished gear as one solid piece of x-ray glass, split into slices for the "slicing" shot. .set(gap, glow) */
export function slicedGear(xmat, g = GEAR, n = 12) {
  const group = new THREE.Group(), lh = g.h / n, geo = extrude(gearShape(g), lh * 0.8, lh * 0.08), meshes = [];
  for (let i = 0; i < n; i++) { const m = new THREE.Mesh(geo, xmat); group.add(m); meshes.push(m); }
  return { group, meshes, set(gap) { meshes.forEach((m, i) => (m.position.y = (i - (n - 1) / 2) * (lh + gap))); } };
}

// ═════════════════════════ THE PRINTER (desktop, bed moves in Y, head in X, gantry in Z) ═════════════════════════
/**
 * makePrinter() → { group, head, bed, gear, infill, set({ x, y, layers, spin, infillOn }) }.  Origin = bottom centre of the
 * base, front = +z. x: head position (m, ±0.12), y: bed offset front/back (m), layers: printed layers (0..GEAR.layers).
 */
export function makePrinter() {
  const group = new THREE.Group(), M = MAT;
  group.add(sh(new THREE.Mesh(mesh((p) => rbox(p, [0, 0.035, 0], [0.2, 0.035, 0.18], 0.012), [[-0.22, -0.01, -0.2], [0.22, 0.08, 0.2]], 0.006), M.frame)));
  group.add(box(0.12, 0.04, 0.012, M.panel, [0.12, 0.035, 0.181]));                                          // little screen panel
  group.add(box(0.07, 0.028, 0.004, std('#123A4A', 0.3, { emissive: '#4FD1E8', emissiveIntensity: 0.25 }), [0.12, 0.036, 0.188]));
  for (const s of [-1, 1]) group.add(box(0.028, 0.43, 0.03, M.frame, [s * 0.205, 0.285, -0.07]));           // uprights
  group.add(box(0.44, 0.03, 0.03, M.frame, [0, 0.5, -0.07]));
  for (const s of [-1, 1]) group.add(box(0.008, 0.36, 0.008, M.steel, [s * 0.17, 0.29, -0.07]));            // Z rods
  // bed (moves front/back) carrying the print
  const bed = new THREE.Group(); group.add(bed);
  bed.add(box(0.25, 0.012, 0.25, M.dark, [0, 0.082, 0]), box(0.24, 0.004, 0.24, M.bed, [0, 0.09, 0]));
  const BEDTOP = 0.092;
  const gear = layeredGear(); gear.group.position.y = BEDTOP; bed.add(gear.group);
  const infill = infillGear(); infill.group.position.y = BEDTOP; infill.group.visible = false; bed.add(infill.group);
  // gantry + head (move up with each layer)
  const gantry = new THREE.Group(); group.add(gantry);
  gantry.add(box(0.4, 0.024, 0.026, M.frame, [0, 0, -0.07]));
  const head = new THREE.Group(); gantry.add(head);
  head.add(box(0.062, 0.07, 0.05, M.panel, [0, 0.0, -0.045]), box(0.064, 0.012, 0.052, std('#F08A3C', 0.45), [0, 0.04, -0.045]));
  const fan = sh(new THREE.Mesh(new THREE.CylinderGeometry(0.019, 0.019, 0.006, 28), M.dark)); fan.rotation.x = Math.PI / 2; fan.position.set(0, 0.002, -0.018); head.add(fan);
  const blades = new THREE.Group(); blades.position.set(0, 0.002, -0.014); head.add(blades);
  for (let i = 0; i < 5; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.004, 0.016, 0.002), M.steel); b.rotation.z = i * TAU / 5; b.position.set(Math.sin(i * TAU / 5) * 0.008, Math.cos(i * TAU / 5) * 0.008, 0); blades.add(b); }
  const hb = box(0.022, 0.014, 0.018, std('#B9B2A6', 0.4, { metalness: 0.6 }), [0, -0.046, -0.045]); head.add(hb);
  const noz = sh(new THREE.Mesh(new THREE.ConeGeometry(0.007, 0.014, 6), M.brass)); noz.rotation.x = Math.PI; noz.position.set(0, -0.06, -0.045); head.add(noz);
  const NOZ = 0.067;                                                                                          // head origin → nozzle tip
  const glow = new THREE.PointLight('#FF8A3C', 0, 0.12, 2); glow.position.set(0, -0.066, -0.045); head.add(glow);
  // spool on the right upright + feed tube to the head
  const spool = new THREE.Group(); spool.position.set(0.265, 0.4, -0.07); group.add(spool);
  for (const s of [-1, 1]) { const d = sh(new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.006, 40), std('#2B2E35', 0.5))); d.rotation.z = Math.PI / 2; d.position.x = s * 0.032; spool.add(d); }
  const wound = sh(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.058, 40), M.print)); wound.rotation.z = Math.PI / 2; spool.add(wound);
  const hub = sh(new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.07, 20), M.panel)); hub.rotation.z = Math.PI / 2; spool.add(hub);
  for (let i = 0; i < 6; i++) { const r = sh(new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.0016, 6, 60), std('#E06410', 0.5))); r.rotation.y = Math.PI / 2; r.position.x = -0.026 + i * 0.0104; spool.add(r); }
  const tubeM = phys('#F3EEE6', { transparent: true, opacity: 0.85, roughness: 0.2 });
  let tube = null;
  const api = {
    group, head, bed, gear, infill, spool, BEDTOP, NOZ,
    /** nozzle tip in world space */
    tip: new THREE.Vector3(),
    set({ x = 0, y = 0, layers = 0, spin = 0, heat = 1, infillOn = false, infillH = null } = {}) {
      const lh = GEAR.h / GEAR.layers, top = infillOn ? (infillH ?? GEAR.h * 0.6) : layers * lh;
      bed.position.z = y - 0.045; gear.set(infillOn ? 0 : layers); gear.group.visible = !infillOn; infill.group.visible = infillOn;
      gantry.position.y = BEDTOP + top + NOZ + 0.002; head.position.x = x;
      blades.rotation.z = spin * 30; spool.rotation.x = -spin * 0.6; glow.intensity = 0.06 * heat;
      // feed tube: spool → over the top bar → into the head
      if (tube) { group.remove(tube); tube.geometry.dispose(); }
      const hy = gantry.position.y + 0.04;
      const curve = new THREE.CatmullRomCurve3([V(0.265, 0.47, -0.07), V(0.2, 0.62, -0.06), V((x + 0.2) / 2, 0.66, -0.07), V(x, hy + 0.12, -0.08), V(x, hy, -0.045)]);
      tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 40, 0.0035, 8, false), tubeM); tube.castShadow = true; group.add(tube);
      group.updateMatrixWorld(true); api.tip.set(0, -0.066, -0.045); head.localToWorld(api.tip);
    },
  };
  api.set({});
  return api;
}
const V = (x, y, z) => new THREE.Vector3(x, y, z);

// ═════════════════════════ X-RAY EXTRUDER (big, on the x-ray stage) ═════════════════════════
/**
 * The feeder + hot end at human scale (≈1.6 m tall) as x-ray glass with the working parts solid and glowing.
 * Returns { group, set(t, feed, heat) }: feed = filament travel (m), heat 0..1 = heater glow. Filament runs down x = 0.
 */
export function xrayExtruder() {
  const group = new THREE.Group(), glass = xrayMaterial('#4FD1E8', 0.42), glassDim = xrayMaterial('#4FD1E8', 0.26);
  const gm = (geo, mat, pos, rot) => { const m = new THREE.Mesh(geo, mat); m.position.set(...pos); if (rot) m.rotation.set(...rot); group.add(m); return m; };
  // stepper motor (glass box) + drive gear (bright, spins) + idler bearing
  gm(new THREE.BoxGeometry(0.46, 0.46, 0.4), glass, [-0.36, 1.62, -0.05]);
  gm(new THREE.CylinderGeometry(0.06, 0.06, 0.3, 24), glassDim, [-0.36, 1.62, 0.12], [Math.PI / 2, 0, 0]);
  const gearM = new THREE.MeshStandardMaterial({ color: '#E6F7FF', emissive: '#7FDDF2', emissiveIntensity: 0.45, roughness: 0.3, metalness: 0.6 });
  const drive = new THREE.Group(); drive.position.set(-0.1, 1.62, 0.12); group.add(drive);
  const dg = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.07, 40), gearM); dg.rotation.x = Math.PI / 2; drive.add(dg);
  for (let i = 0; i < 18; i++) { const tth = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.03, 0.07), gearM); const a = i / 18 * TAU; tth.position.set(Math.cos(a) * 0.078, Math.sin(a) * 0.078, 0); tth.rotation.z = a; drive.add(tth); }
  const idler = gm(new THREE.CylinderGeometry(0.065, 0.065, 0.06, 32), glass, [0.1, 1.62, 0.12], [Math.PI / 2, 0, 0]);
  gm(new THREE.TorusGeometry(0.065, 0.006, 8, 40), gearM, [0.1, 1.62, 0.15]);
  // heat sink fins, heat break, heater block, nozzle
  for (let i = 0; i < 7; i++) gm(new THREE.BoxGeometry(0.34, 0.018, 0.3), glassDim, [0, 1.05 + i * 0.045, 0.06]);
  const heaterM = new THREE.MeshPhysicalMaterial({ color: '#3A2A22', roughness: 0.45, metalness: 0.4, emissive: '#FF4A10', emissiveIntensity: 0 });
  const block = gm(mesh((p) => rbox(p, [0, 0, 0], [0.21, 0.1, 0.15], 0.02), [[-0.23, -0.12, -0.17], [0.23, 0.12, 0.17]], 0.012), heaterM, [0, 0.86, 0.06]);
  const cartM = new THREE.MeshStandardMaterial({ color: '#552010', emissive: '#FF6A20', emissiveIntensity: 0 });
  const cart = gm(new THREE.CylinderGeometry(0.035, 0.035, 0.34, 20), cartM, [0.09, 0.86, 0.06], [0, 0, Math.PI / 2]);
  const nozM = new THREE.MeshStandardMaterial({ color: '#D9A548', roughness: 0.3, metalness: 1, emissive: '#FF6A00', emissiveIntensity: 0 });
  const prof = [V2(0.0, 0), V2(0.03, 0), V2(0.04, 0.012), V2(0.11, 0.16), V2(0.11, 0.2), V2(0.0, 0.2)];
  const noz = gm(new THREE.LatheGeometry(prof, 6), nozM, [0, 0.56, 0.06]);
  // the filament: cool part above, glowing melt inside the heater, a bead out of the tip
  const filM = new THREE.MeshPhysicalMaterial({ color: PRINT, roughness: 0.35, clearcoat: 0.6, emissive: PRINT, emissiveIntensity: 0.12 });
  const meltM = new THREE.MeshPhysicalMaterial({ color: '#FFB060', emissive: '#FF6A00', emissiveIntensity: 0, roughness: 0.2 });
  gm(new THREE.CylinderGeometry(0.03, 0.03, 1.9, 20), filM, [-0.0, 1.98, 0.12]);
  const melt = gm(new THREE.CylinderGeometry(0.031, 0.025, 0.3, 20), meltM, [0, 0.83, 0.06]);
  const bead = gm(new THREE.CylinderGeometry(0.022, 0.026, 0.2, 16), meltM, [0, 0.46, 0.06]);
  const ticks = new THREE.InstancedMesh(new THREE.TorusGeometry(0.032, 0.006, 6, 24), new THREE.MeshStandardMaterial({ color: '#8A3A08', roughness: 0.6 }), 16); group.add(ticks);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI / 2), one = new THREE.Vector3(1, 1, 1);
  const hot = new THREE.PointLight('#FF7A30', 0, 1.6, 2); hot.position.set(0, 0.8, 0.4); group.add(hot);
  return {
    group, block, noz,
    set(t, feed = 0, heat = 0, ooze = 0) {
      drive.rotation.z = -feed / 0.078; idler.rotation.y = feed / 0.065;
      for (let i = 0; i < 16; i++) { const y = 2.9 - ((i * 0.12 + feed) % 1.92); m4.compose(V(0, y, 0.12), q, one); ticks.setMatrixAt(i, m4); }
      ticks.instanceMatrix.needsUpdate = true;
      heaterM.emissiveIntensity = 0.32 * heat; cartM.emissiveIntensity = 0.9 * heat; nozM.emissiveIntensity = 0.18 * heat; meltM.emissiveIntensity = 0.9 * heat;
      melt.visible = heat > 0.05; hot.intensity = 1.0 * heat;
      bead.visible = ooze > 0.01; bead.scale.y = Math.max(0.01, ooze); bead.position.y = 0.56 - 0.1 * ooze;
    },
  };
}
const V2 = (x, y) => new THREE.Vector2(x, y);

// ═════════════════════════ MACRO: AT THE NOZZLE TIP ═════════════════════════
/** a macro set: giant brass nozzle at the origin (tip y = 0) laying a glowing line over the layers below. set(t, travel) */
export function nozzleMacro(E) {
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#120805'); scene.fog = new THREE.FogExp2('#1A0A05', 0.09);
  scene.environment = E.envMap; scene.environmentIntensity = 0.12;
  const brass = new THREE.MeshStandardMaterial({ color: '#D9A548', roughness: 0.25, metalness: 1, emissive: '#5A2A00', emissiveIntensity: 0.08 });
  const prof = [V2(0.0, 0), V2(0.12, 0), V2(0.16, 0.04), V2(0.62, 1.0), V2(0.62, 1.5), V2(0.0, 1.5)];
  const noz = new THREE.Mesh(new THREE.LatheGeometry(prof, 6), brass); scene.add(noz);
  const hole = new THREE.Mesh(new THREE.CircleGeometry(0.05, 24), new THREE.MeshBasicMaterial({ color: '#FFB060' })); hole.rotation.x = Math.PI / 2; hole.position.y = -0.001; scene.add(hole);
  const blk = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.2, 2.0), new THREE.MeshStandardMaterial({ color: '#2A1E18', roughness: 0.5, metalness: 0.4, emissive: '#FF4A10', emissiveIntensity: 0.06 })); blk.position.y = 2.1; scene.add(blk);
  const hotM = new THREE.MeshPhysicalMaterial({ color: '#FFB060', emissive: '#FF6A00', emissiveIntensity: 1.0, roughness: 0.15, clearcoat: 1 });
  const warmM = new THREE.MeshPhysicalMaterial({ color: PRINT, emissive: '#FF4A00', emissiveIntensity: 0.28, roughness: 0.3, clearcoat: 1 });
  const coolM = new THREE.MeshPhysicalMaterial({ color: PRINT, roughness: 0.4, clearcoat: 0.6 });
  const R = 0.075, Y0 = -0.08 - R;                                                     // the fresh line sits just under the tip
  const strand = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.06, 0.1, 20), hotM); strand.position.y = -0.05; scene.add(strand);
  const lineGeo = new THREE.CapsuleGeometry(R, 1, 6, 16); lineGeo.rotateZ(Math.PI / 2);
  const lines = new THREE.Group(); scene.add(lines);
  const fresh = new THREE.Mesh(new THREE.CylinderGeometry(R, R, 0.8, 18), hotM); fresh.rotation.z = Math.PI / 2; scene.add(fresh);
  const warm = new THREE.Mesh(new THREE.CylinderGeometry(R, R, 1.4, 18), warmM); warm.rotation.z = Math.PI / 2; scene.add(warm);
  const cool = new THREE.Mesh(new THREE.CylinderGeometry(R, R, 12, 18), coolM); cool.rotation.z = Math.PI / 2; scene.add(cool);
  for (let layer = 1; layer < 7; layer++) for (let k = -4; k <= 4; k++) { const l = new THREE.Mesh(new THREE.CylinderGeometry(R, R, 24, 18), coolM); l.rotation.z = Math.PI / 2; l.position.set(0, Y0 - layer * R * 1.7, k * R * 1.85); lines.add(l); }
  for (let k = 1; k <= 4; k++) { const l = new THREE.Mesh(new THREE.CylinderGeometry(R, R, 24, 18), coolM); l.rotation.z = Math.PI / 2; l.position.set(-6, Y0, -k * R * 1.85); lines.add(l); }
  const p1 = new THREE.PointLight('#FF8A3C', 1.4, 4, 2); p1.position.set(0.1, -0.1, 0.4); scene.add(p1);
  const key = new THREE.DirectionalLight('#FFE2C2', 1.4); key.position.set(2, 3, 3); scene.add(key);
  scene.add(new THREE.HemisphereLight('#FFB08A', '#1A0805', 0.5));
  return {
    scene,
    set(t) {
      fresh.position.set(-0.4, Y0, 0); warm.position.set(-1.5, Y0, 0); cool.position.set(-8.2, Y0, 0);
      strand.scale.x = strand.scale.z = 1 + Math.sin(t * 9) * 0.04; p1.intensity = 1.4 + Math.sin(t * 7) * 0.15;
      lines.position.x = (t * 0.6) % 2;                                               // the layers below slide by (the nozzle travels)
    },
  };
}
