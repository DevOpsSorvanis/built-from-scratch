// Inside Out engine: the COMPONENT ZOO. Every reusable thing on screen lives here.
// All functions draw immediately with the shared ctx, in 1080x1920 canvas pixels unless a scale is given.
import { ctx, C, W, H, TAU, lerp, clamp, rnd, rr, circle, ell, line, fillAll } from './lib.js';

// ═════════════════════════ PROPS ═════════════════════════
/** a piece of gum (pill shape). s = scale (1 = 80x52 px) */
export function gum(x, y, s, rot = 0, sx = 1, sy = 1) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s * sx, s * sy);
  rr(-40, -26, 80, 52, 24); ctx.fillStyle = C.gum; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.gumEdge; ctx.stroke();
  ell(-14, -11, 14, 6, C.white, -0.3);
  circle(14, 8, 4, '#E2DCD0'); circle(24, -4, 3, '#E2DCD0'); circle(-4, 10, 3, '#E2DCD0');
  ctx.restore();
}

/** the J-shaped stomach (flat, pink, highlight). s = scale; pulse 0..1 swells it */
function stomachPath() {
  ctx.beginPath(); ctx.moveTo(-30, -110);
  ctx.bezierCurveTo(-30, -40, -120, -20, -100, 50);
  ctx.bezierCurveTo(-80, 120, 40, 120, 90, 60);
  ctx.bezierCurveTo(120, 25, 110, -10, 95, -20);
}
export function stomach(x, y, s, pulse = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  stomachPath(); ctx.strokeStyle = C.pinkDark; ctx.lineWidth = 92 + pulse * 14; ctx.stroke();
  stomachPath(); ctx.strokeStyle = C.pink; ctx.lineWidth = 80 + pulse * 14; ctx.stroke();
  ctx.save(); ctx.translate(-8, -8); stomachPath(); ctx.strokeStyle = C.pinkLight; ctx.globalAlpha = 0.7; ctx.lineWidth = 22; ctx.stroke(); ctx.restore();
  ctx.restore();
}
/** the stomach's top opening in local units (where the esophagus joins), for a stomach drawn at (x, y, s) */
export const stomachTop = (x, y, s) => [x - 30 * s, y - 110 * s];

/** flat heart icon. beat 0..1 scales it up */
export function heart(x, y, s, beat = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * (1 + beat * 0.12), s * (1 + beat * 0.12));
  const p = () => { ctx.beginPath(); ctx.moveTo(0, 70); ctx.bezierCurveTo(-150, -20, -90, -130, 0, -60); ctx.bezierCurveTo(90, -130, 150, -20, 0, 70); };
  p(); ctx.fillStyle = C.pinkDark; ctx.fill(); ctx.save(); ctx.translate(-6, -6); ctx.scale(0.92, 0.92); p(); ctx.fillStyle = C.red; ctx.fill(); ctx.restore();
  ell(-48, -52, 22, 12, C.pinkLight, -0.6);
  ctx.restore();
}

/** stopwatch. ang = hand angle in radians */
export function stopwatch(x, y, s, ang) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-40, -330, 80, 60, 14); ctx.fillStyle = C.watch; ctx.fill();
  ctx.save(); ctx.rotate(0.75); rr(-22, -300, 44, 46, 10); ctx.fill(); ctx.restore();
  circle(0, 0, 280, C.watch); circle(0, 0, 240, C.white);
  for (let i = 0; i < 12; i++) { ctx.save(); ctx.rotate(i * Math.PI / 6); rr(-6, -226, 12, i % 3 === 0 ? 44 : 26, 6); ctx.fillStyle = C.watch; ctx.fill(); ctx.restore(); }
  ctx.save(); ctx.rotate(ang); rr(-9, -200, 18, 220, 9); ctx.fillStyle = C.red; ctx.fill(); ctx.restore();
  circle(0, 0, 24, C.watch);
  ctx.restore();
}

/** tear-off calendar card: big number + word under it. Card is 600x680 at s = 1 */
export function calendar(x, y, s, big, small, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  rr(-300, -340, 600, 680, 46); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.stroke();
  rr(-300, -340, 600, 170, [46, 46, 0, 0]); ctx.fillStyle = C.red; ctx.fill(); ctx.lineWidth = 10; ctx.stroke();
  for (const bx of [-150, 150]) { rr(bx - 18, -390, 36, 100, 18); ctx.fillStyle = C.ink; ctx.fill(); }
  ctx.fillStyle = C.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  ctx.font = '900 330px Inter'; ctx.fillText(big, 0, 170);
  ctx.font = '900 92px Inter'; ctx.letterSpacing = '4px'; ctx.fillText(small, 0, 285); ctx.letterSpacing = '0px';
  ctx.restore();
}

// ═════════════════════════ GRAPHICS ═════════════════════════
/** dark rounded label ("GUM BASE"). sc animates the pop */
export function pill(text, x, y, size, bg = C.ink, fg = C.white, sc = 1) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
  ctx.font = `900 ${size}px Inter`; ctx.letterSpacing = '2px';
  const w = ctx.measureText(text).width + size * 1.1, h = size * 1.6;
  rr(-w / 2, -h / 2, w, h, h / 2); ctx.fillStyle = bg; ctx.fill();
  ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, size * 0.05);
  ctx.letterSpacing = '0px'; ctx.restore();
}
/** label with a pointer line down to a target point */
export function tag(text, x, y, tx, ty, size = 60, sc = 1) {
  if (sc <= 0) return;
  ctx.save(); ctx.globalAlpha = clamp(sc); line([[x, y], [tx, ty]], C.ink, 8); ctx.restore();
  pill(text, x, y, size, C.ink, C.white, sc);
}
/** the danger X (red, ink outline). a = alpha */
export function redX(x, y, s, a = 1) {
  if (a <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha = a; ctx.lineCap = 'round';
  for (const [w, c] of [[96, C.ink], [72, C.red]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(-230, -230); ctx.lineTo(230, 230); ctx.moveTo(230, -230); ctx.lineTo(-230, 230); ctx.stroke(); }
  ctx.restore();
}
/** flat red arrow pointing along ang (radians). len in px */
export function arrow(x, y, len, ang = 0, a = 1) {
  if (a <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.globalAlpha = a;
  ctx.beginPath(); ctx.moveTo(-len / 2, -28); ctx.lineTo(len / 2 - 110, -28); ctx.lineTo(len / 2 - 110, -80); ctx.lineTo(len / 2, 0);
  ctx.lineTo(len / 2 - 110, 80); ctx.lineTo(len / 2 - 110, 28); ctx.lineTo(-len / 2, 28); ctx.closePath(); ctx.fillStyle = C.red; ctx.fill();
  ctx.restore();
}
/** red warning triangle with "!" */
export function warning(x, y, s) {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(0, -130); ctx.lineTo(140, 110); ctx.lineTo(-140, 110); ctx.closePath();
  ctx.lineJoin = 'round'; ctx.lineWidth = 40; ctx.strokeStyle = C.red; ctx.stroke(); ctx.fillStyle = C.red; ctx.fill();
  rr(-14, -60, 28, 110, 14); ctx.fillStyle = C.white; ctx.fill(); circle(0, 82, 17, C.white);
  ctx.restore();
}
/** "enzyme" chomper: pink pac-man. open = mouth angle (rad), flip = face left */
export function chomper(x, y, r, open, flip) {
  ctx.save(); ctx.translate(x, y); if (flip) ctx.scale(-1, 1);
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, r, open, TAU - open); ctx.closePath(); ctx.fillStyle = C.pink; ctx.fill();
  ctx.lineWidth = 6; ctx.strokeStyle = C.pinkDark; ctx.stroke(); circle(r * 0.15, -r * 0.5, r * 0.13, C.ink);
  ctx.restore();
}
/** impact burst (yellow rays) */
export function burst(x, y, s, a) {
  if (a <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.globalAlpha = a; ctx.strokeStyle = C.yellow; ctx.lineCap = 'round'; ctx.lineWidth = 12;
  for (let i = 0; i < 8; i++) { const an = i * Math.PI / 4; ctx.beginPath(); ctx.moveTo(Math.cos(an) * 30 * s, Math.sin(an) * 30 * s); ctx.lineTo(Math.cos(an) * 80 * s, Math.sin(an) * 80 * s); ctx.stroke(); }
  ctx.restore();
}
/** horizontal speed lines trailing left of (x, y) */
export function speedLines(x, y, a) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a; for (let i = 0; i < 5; i++) line([[x - 80 - i * 20, y - 60 + i * 30], [x - 260 - i * 40, y - 60 + i * 30]], C.ink, 10); ctx.restore();
}
/** three "shock" strokes around a point (head reaction) */
export function shockLines(x, y, r, a) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a;
  for (const an of [-2.4, -Math.PI / 2, -0.75]) line([[x + Math.cos(an) * r, y + Math.sin(an) * r], [x + Math.cos(an) * (r + 70), y + Math.sin(an) * (r + 70)]], C.ink, 14);
  ctx.restore();
}

// ═════════════════════════ BACKGROUNDS ═════════════════════════
/** (A) real world: a simple room with a window, framed picture, plant and floor */
export function room() {
  fillAll(C.bg);
  ctx.fillStyle = C.floor; ctx.fillRect(-300, 1560, W + 600, 700);
  rr(600, 230, 360, 440, 22); ctx.fillStyle = C.white; ctx.fill();
  rr(622, 252, 316, 396, 12); ctx.fillStyle = C.sky; ctx.fill();
  ell(720, 360, 70, 30, C.white); ell(770, 345, 50, 34, C.white);
  ctx.fillStyle = C.white; ctx.fillRect(772, 252, 14, 396); ctx.fillRect(622, 442, 316, 14);
  rr(110, 330, 200, 150, 10); ctx.fillStyle = C.ink; ctx.fill(); rr(124, 344, 172, 122, 4); ctx.fillStyle = '#F7D88A'; ctx.fill();
  ctx.beginPath(); ctx.moveTo(124, 466); ctx.lineTo(190, 390); ctx.lineTo(240, 440); ctx.lineTo(270, 410); ctx.lineTo(296, 466); ctx.fillStyle = '#E0956B'; ctx.fill();
  for (const [x, y, r] of [[130, 1170, -0.5], [170, 1140, 0], [210, 1170, 0.5], [150, 1110, -0.2], [195, 1105, 0.25]]) ell(x, y, 26, 62, C.leaf, r);
  rr(110, 1200, 120, 130, 14); ctx.fillStyle = C.pot; ctx.fill();
}
/** (B) x-ray: navy film with a cyan grid and a sweeping scan line */
export function xray(t) {
  fillAll(C.navy);
  ctx.strokeStyle = C.cyan; ctx.globalAlpha = 0.07; ctx.lineWidth = 2;
  for (let x = 0; x <= W; x += 90) { ctx.beginPath(); ctx.moveTo(x, -300); ctx.lineTo(x, H + 300); ctx.stroke(); }
  for (let y = 0; y <= H; y += 90) { ctx.beginPath(); ctx.moveTo(-300, y); ctx.lineTo(W + 300, y); ctx.stroke(); }
  const sy = ((t * 700) % (H + 400)) - 200;
  ctx.globalAlpha = 0.1; ctx.fillStyle = C.cyan; ctx.fillRect(-300, sy, W + 600, 70);
  ctx.globalAlpha = 0.25; ctx.fillRect(-300, sy + 66, W + 600, 6); ctx.globalAlpha = 1;
}
/** (C) inside the stomach: wobbling pink wall, folds, acid pool (acid = 0..1 strength), rising bubbles */
export function insideStomach(t, acid = 1) {
  fillAll(C.stomachBg);
  for (let i = 0; i < 7; i++) circle(rnd(i) * W + Math.sin(t + i) * 20, rnd(i + 9) * H + Math.cos(t * 0.8 + i) * 20, 120 + rnd(i + 3) * 140, C.stomachBgDark);
  ctx.beginPath();
  for (let a = 0; a <= TAU + 0.01; a += 0.05) {
    const r = 1 + 0.035 * Math.sin(3 * a + t * 2) + 0.02 * Math.sin(5 * a - t * 3);
    const x = 540 + 480 * r * Math.cos(a), y = 880 + 660 * r * Math.sin(a); a === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
  }
  ctx.closePath(); ctx.fillStyle = C.pink; ctx.fill();
  ctx.save(); ctx.clip();
  ctx.strokeStyle = C.stomachFold; ctx.lineWidth = 20; ctx.lineCap = 'round';
  for (let i = 0; i < 5; i++) { const y0 = 360 + i * 120; ctx.beginPath(); for (let x = 80; x <= 1000; x += 20) { const y = y0 + Math.sin(x * 0.012 + t * 1.5 + i) * 26; x === 80 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.stroke(); }
  if (acid > 0) {
    ctx.beginPath(); ctx.moveTo(0, H); for (let x = 0; x <= W; x += 20) ctx.lineTo(x, 1180 + Math.sin(x * 0.015 + t * 3) * 18); ctx.lineTo(W, H); ctx.closePath();
    ctx.fillStyle = C.yellow; ctx.globalAlpha = 0.55 * acid; ctx.fill(); ctx.globalAlpha = 1;
    for (let i = 0; i < 16; i++) {
      const ph = (t * 0.6 + rnd(i)) % 1; ctx.globalAlpha = 0.85 * (1 - ph) * acid;
      ctx.beginPath(); ctx.arc(120 + rnd(i + 20) * 840 + Math.sin(t * 3 + i) * 12, 1400 - ph * 700, 10 + rnd(i + 5) * 18, 0, TAU);
      ctx.strokeStyle = C.yellow; ctx.lineWidth = 6; ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}

// ═════════════════════════ INTESTINE ═════════════════════════
/** serpentine gut path (5 rows) filling the upper screen; returns { pts, at(u) -> [x, y, angle], draw() } */
export function makeGut({ L = 210, R = 870, r = 100, y0 = 320, rows = 5 } = {}) {
  const pts = [];
  for (let y = y0 - 260; y < y0; y += 8) pts.push([L, y]);
  for (let row = 0; row < rows; row++) {
    const y = y0 + row * 2 * r, ltr = row % 2 === 0;
    for (let i = 0; i <= 60; i++) pts.push([ltr ? lerp(L, R, i / 60) : lerp(R, L, i / 60), y]);
    if (row < rows - 1) { const cy = y + r; for (let i = 1; i <= 24; i++) { const k = i / 24, a = ltr ? -Math.PI / 2 + k * Math.PI : -Math.PI / 2 - k * Math.PI; pts.push([(ltr ? R : L) + r * Math.cos(a), cy + r * Math.sin(a)]); } }
  }
  const last = pts[pts.length - 1]; for (let x = last[0]; x < 1250; x += 10) pts.push([x, last[1]]);
  const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const len = cum[cum.length - 1];
  const at = (u) => { const d = clamp(u) * len; let i = 1; while (i < cum.length - 1 && cum[i] < d) i++; const a = pts[i - 1], b = pts[i], k = (d - cum[i - 1]) / ((cum[i] - cum[i - 1]) || 1); return [lerp(a[0], b[0], k), lerp(a[1], b[1], k), Math.atan2(b[1] - a[1], b[0] - a[0])]; };
  const draw = () => {
    const path = () => { ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (const q of pts) ctx.lineTo(q[0], q[1]); };
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    path(); ctx.strokeStyle = C.cyan; ctx.globalAlpha = 0.25; ctx.lineWidth = 112; ctx.stroke(); ctx.globalAlpha = 1;
    path(); ctx.strokeStyle = C.pinkDark; ctx.lineWidth = 92; ctx.stroke();
    path(); ctx.strokeStyle = C.pink; ctx.lineWidth = 76; ctx.stroke();
    path(); ctx.strokeStyle = C.pinkLight; ctx.globalAlpha = 0.6; ctx.lineWidth = 22; ctx.stroke(); ctx.globalAlpha = 1;
  };
  return { pts, at, draw };
}
/** a straight gut segment across the screen at y (close-up). Returns nothing; draw blockages on top */
export function gutTube(y, t = 0, width = 300) {
  const tube = () => { ctx.beginPath(); for (let x = -150; x <= 1230; x += 20) { const yy = y + Math.sin(x * 0.006 + t * 0.5) * 20; x === -150 ? ctx.moveTo(x, yy) : ctx.lineTo(x, yy); } };
  ctx.lineCap = 'round';
  tube(); ctx.strokeStyle = C.pinkDark; ctx.lineWidth = width + 30; ctx.stroke();
  tube(); ctx.strokeStyle = C.pink; ctx.lineWidth = width; ctx.stroke();
  tube(); ctx.strokeStyle = C.pinkLight; ctx.globalAlpha = 0.5; ctx.lineWidth = width * 0.2; ctx.stroke(); ctx.globalAlpha = 1;
}

// ═════════════════════════ CHARACTER ═════════════════════════
// One hero: flat man, blue tee, navy pants. Origin = chest centre; at s = 1 he is ~950 px tall (head top -480, feet +620).
// Arm poses are elbow/hand points for the RIGHT arm (the left mirrors). Blend them with armPose(a, b, t).
export const ARM = {
  down: { e: [172, 0], h: [176, 138] },
  mouth: { e: [220, -50], h: [58, -262] },     // hand at the mouth (eating, gasp)
  point: { e: [240, -90], h: [205, -300] },    // index finger up (pass finger: angle)
  wave: { e: [250, -120], h: [300, -330] },
  hip: { e: [250, 20], h: [150, 110] },
  palm: { e: [255, -40], h: [330, -120] },     // hand out to the side, palm up (holding something small)
  hold: { e: [215, 60], h: [150, 40] },        // both hands in front of the chest (holding a laptop: use front)
};
export const armPose = (a, b, t) => ({ e: [lerp(a.e[0], b.e[0], t), lerp(a.e[1], b.e[1], t)], h: [lerp(a.h[0], b.h[0], t), lerp(a.h[1], b.h[1], t)] });
/** mouth position in the man's local coords (for things going in / out of the mouth) */
export const MOUTH = [0, -272];
/** points along the food path in local coords: mouth -> throat -> stomach top -> inside stomach */
export const FOOD_PATH = [[0, -262], [0, -200], [-4, -80], [-12, 58]];

let SUIT = false;
function arm(side, pose, finger, xr) {
  const sx = side, sh = [140 * sx, -170], e = [pose.e[0] * sx, pose.e[1]], h = [pose.h[0] * sx, pose.h[1]];
  const ang = Math.atan2(h[1] - e[1], h[0] - e[0]);
  if (xr) {
    line([sh, e], C.cyan, 58); line([e, h], C.cyan, 52);
    ctx.save(); ctx.translate(h[0], h[1]); ctx.rotate(ang); ell(6, 0, 38, 32, C.cyan); ctx.restore();
    if (finger != null) { ctx.save(); ctx.translate(h[0], h[1]); ctx.rotate(finger); rr(-15, -90, 30, 88, 15); ctx.fillStyle = C.cyan; ctx.fill(); rr(-10, -85, 20, 78, 10); ctx.fillStyle = C.xnavy; ctx.fill(); line([[0, -76], [0, -10]], C.cyan, 6); ctx.restore(); }
    line([sh, e], C.xnavy, 48); line([e, h], C.xnavy, 42);
    ctx.save(); ctx.translate(h[0], h[1]); ctx.rotate(ang); ell(6, 0, 33, 27, C.xnavy); for (const k of [-12, 0, 12]) line([[-10, k * 0.8], [28, k]], C.cyan, 6); ctx.restore();
    line([sh, e], C.cyan, 13); circle(e[0], e[1], 11, C.cyan);
    const nx = -(h[1] - e[1]), ny = h[0] - e[0], nl = Math.hypot(nx, ny) || 1, ox = nx / nl * 7, oy = ny / nl * 7;
    line([[e[0] + ox, e[1] + oy], [h[0] + ox, h[1] + oy]], C.cyan, 7); line([[e[0] - ox, e[1] - oy], [h[0] - ox, h[1] - oy]], C.cyan, 7);
    return;
  }
  if (SUIT) { line([sh, e], C.suitShade, 62); line([e, h], C.suitShade, 56); line([sh, e], C.suit, 54); line([e, h], C.suit, 48);
    ctx.save(); ctx.translate(h[0], h[1]); ctx.rotate(ang); ell(6, 0, 34, 28, C.shirt); ell(-2, -sx * 22, 15, 10, C.shirt, -0.5 * sx); ctx.restore(); return; }
  line([sh, e], C.skin, 50); line([e, h], C.skin, 44);
  line([sh, [lerp(sh[0], e[0], 0.55), lerp(sh[1], e[1], 0.55)]], C.shirt, 72);       // short sleeve
  if (finger != null) { ctx.save(); ctx.translate(h[0], h[1]); ctx.rotate(finger); rr(-11, -86, 22, 80, 11); ctx.fillStyle = C.skin; ctx.fill(); ctx.restore(); }
  ctx.save(); ctx.translate(h[0], h[1]); ctx.rotate(ang); ell(6, 0, 34, 28, C.skin); ell(-2, -sx * 22, 15, 10, C.skin, -0.5 * sx); ctx.restore();
}
function torsoPath() {
  ctx.beginPath(); ctx.moveTo(-50, -214);
  ctx.bezierCurveTo(-130, -214, -162, -196, -164, -120); ctx.lineTo(-140, 192); ctx.quadraticCurveTo(-138, 210, -120, 210);
  ctx.lineTo(120, 210); ctx.quadraticCurveTo(138, 210, 140, 192); ctx.lineTo(164, -120); ctx.bezierCurveTo(162, -196, 130, -214, 50, -214); ctx.closePath();
}
function skeletonTorso(pulse) {
  ctx.save(); torsoPath(); ctx.clip();
  ctx.fillStyle = C.xnavy; ctx.fillRect(-170, -220, 340, 440);
  for (let y = -192; y < 200; y += 32) { rr(-14, y, 28, 24, 7); ctx.fillStyle = C.cyan; ctx.globalAlpha = 0.9; ctx.fill(); }
  ctx.globalAlpha = 1; ctx.strokeStyle = C.cyan; ctx.lineCap = 'round';
  for (const sd of [-1, 1]) {
    ctx.lineWidth = 13; ctx.beginPath(); ctx.moveTo(sd * 22, -186); ctx.quadraticCurveTo(sd * 80, -202, sd * 146, -180); ctx.stroke();
    for (let i = 0; i < 6; i++) { const y = -150 + i * 37; ctx.lineWidth = 11; ctx.beginPath(); ctx.moveTo(sd * 18, y); ctx.quadraticCurveTo(sd * 152, y - 26, sd * 116, y + 56); ctx.stroke(); }
    ctx.lineWidth = 12; ctx.beginPath(); ctx.ellipse(sd * 72, 232, 74, 46, 0, Math.PI, TAU); ctx.stroke();
  }
  line([[0, -205], [-4, -80]], C.pink, 22);
  stomach(20, 10, 0.8, pulse);
  ctx.restore();
  ctx.save(); ctx.globalAlpha = 0.8; torsoPath(); ctx.strokeStyle = C.cyan; ctx.lineWidth = 7; ctx.stroke(); ctx.restore();
}
function head(o) {
  ctx.save(); ctx.translate(0, -350);
  if (o.suit) { ell(0, 4, 146, 156, C.suitShade); ell(0, 0, 138, 148, C.suit); ell(0, 14, 96, 104, C.skin); }
  else {
  ell(0, -34, 116, 94, C.hair);
  for (const sd of [-1, 1]) { ell(sd * 104, 14, 22, 28, C.skin); ell(sd * 106, 14, 10, 15, C.skinShade); }
  ell(0, 12, 102, 112, C.skin);
  // fringe with side part
  ctx.beginPath(); ctx.moveTo(-104, -6); ctx.quadraticCurveTo(-118, -112, -14, -124); ctx.quadraticCurveTo(96, -132, 112, -26);
  ctx.quadraticCurveTo(92, -70, 40, -74); ctx.quadraticCurveTo(-20, -76, -58, -50); ctx.quadraticCurveTo(-86, -34, -104, -6); ctx.closePath();
  ctx.fillStyle = C.hair; ctx.fill(); rr(-106, -40, 18, 46, 8); ctx.fill(); rr(88, -40, 18, 46, 8); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-60, -98); ctx.quadraticCurveTo(0, -118, 62, -96); ctx.strokeStyle = C.hairHi; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.stroke();
  }
  // brows: brow 0..1 raises them; smirk tilts
  const br = (o.brow || 0) * 16, tl = o.smirk ? 1 : 0, fr = o.frown ? 1 : 0;
  ctx.strokeStyle = C.hair; ctx.lineWidth = 12;
  ctx.beginPath(); ctx.moveTo(-66, -26 - br - fr * 6); ctx.quadraticCurveTo(-44, -40 - br - tl * 4, -20, -32 - br + tl * 6 + fr * 12); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(20, -32 - br - tl * 8 + fr * 12); ctx.quadraticCurveTo(44, -42 - br - tl * 10, 66, -28 - br - tl * 6 - fr * 6); ctx.stroke();
  // eyes: 'n' | 'wide' | 'closed'
  if (o.eyes === 'wide') {
    for (const sd of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sd * 40, 6, 24, 27, 0, 0, TAU); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = C.ink; ctx.stroke(); circle(sd * 40, 8, 12, C.ink); circle(sd * 40 + 4, 3, 4, C.white); }
  } else if (o.eyes === 'closed') {
    for (const sd of [-1, 1]) { ctx.beginPath(); ctx.arc(sd * 40, 2, 13, 0.15 * Math.PI, 0.85 * Math.PI); ctx.strokeStyle = C.ink; ctx.lineWidth = 7; ctx.stroke(); }
  } else {
    const look = o.look || 0;
    for (const sd of [-1, 1]) { ell(sd * 40 + look * 6, 6, 11, 14, C.ink); circle(sd * 40 + 4 + look * 6, 1, 4, C.white); }
  }
  ctx.beginPath(); ctx.moveTo(4, 26); ctx.quadraticCurveTo(16, 44, 0, 48); ctx.strokeStyle = C.skinShade; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.stroke();
  ctx.globalAlpha = 0.3; for (const sd of [-1, 1]) ell(sd * 62, 46, 20, 12, C.pink); ctx.globalAlpha = 1;
  // mouth: 'smile' | 'smirk' | 'chew' | 'o' | 'flat' | 'grin'
  const m = o.mouth || 'smile'; ctx.lineCap = 'round'; ctx.strokeStyle = C.mouth; ctx.lineWidth = 8;
  if (m === 'smile') { ctx.beginPath(); ctx.moveTo(-24, 70); ctx.quadraticCurveTo(0, 90, 24, 70); ctx.stroke(); }
  if (m === 'smirk') { ctx.beginPath(); ctx.moveTo(-22, 74); ctx.quadraticCurveTo(8, 88, 32, 64); ctx.stroke(); }
  if (m === 'flat') { ctx.beginPath(); ctx.moveTo(-20, 76); ctx.lineTo(20, 76); ctx.stroke(); }
  if (m === 'chew') ell(0, 76, 18, 4 + 8 * (o.chew || 0), C.mouth);
  if (m === 'o') { ell(0, 80, 20, 27, C.mouth); ell(0, 96, 13, 8, C.pink); }
  if (m === 'grin') { ctx.beginPath(); ctx.moveTo(-34, 66); ctx.quadraticCurveTo(0, 112, 34, 66); ctx.closePath(); ctx.fillStyle = C.mouth; ctx.fill(); rr(-26, 66, 52, 12, 4); ctx.fillStyle = C.white; ctx.fill(); }
  if (o.suit) { rr(-74, 30, 148, 84, 34); ctx.fillStyle = C.suitShade; ctx.fill(); rr(-70, 26, 140, 80, 32); ctx.fillStyle = C.suit; ctx.fill();
    for (const k of [52, 68, 84]) line([[-50, k], [50, k]], C.suitShade, 4); }
  ctx.restore();
}
/**
 * The hero. o = { x, y, s, arm (pose), finger (rad or null), eyes, mouth, chew, brow, smirk, frown, look (-1..1),
 *   xray (bool: whole body becomes x-ray, head stays normal), pulse (stomach swell 0..1),
 *   holding: [drawFn(x, y)] drawn at the right hand, inside: [x, y, rot] a gum drawn inside the body (local coords) }
 */
export function man(o) {
  const s = o.s || 1, XR = !!o.xray; SUIT = !!o.suit;
  const shirt = SUIT ? C.suit : C.shirt, shirtShade = SUIT ? C.suitShade : C.shirtShade, pants = SUIT ? C.suit : C.pants, pantsShade = SUIT ? C.suitShade : C.pantsShade;
  ctx.save(); ctx.translate(o.x, o.y); ctx.scale(s, s);
  if (XR) {
    for (const x of [-128, 6]) {
      rr(x, 180, 122, 440, 40); ctx.fillStyle = C.xnavy; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = C.cyan; ctx.stroke();
      const cx = x + 61; line([[cx, 200], [cx, 380]], C.cyan, 16); circle(cx, 400, 20, C.cyan); line([[cx - 9, 420], [cx - 9, 600]], C.cyan, 8); line([[cx + 9, 420], [cx + 9, 600]], C.cyan, 8);
    }
    rr(-36, -250, 72, 60, 20); ctx.fillStyle = C.xnavy; ctx.fill();
    for (let y = -246; y < -200; y += 22) { rr(-13, y, 26, 16, 6); ctx.fillStyle = C.cyan; ctx.fill(); }
  } else {
    rr(-128, 180, 122, 440, 40); ctx.fillStyle = pants; ctx.fill(); rr(6, 180, 122, 440, 40); ctx.fill();
    rr(6, 180, 40, 440, [0, 0, 0, 30]); ctx.fillStyle = pantsShade; ctx.fill();
    rr(-36, -250, 72, 60, 20); ctx.fillStyle = SUIT ? C.suit : C.skin; ctx.fill();
  }
  if (!o.front) arm(-1, o.armL || ARM.down, null, XR);
  if (XR) skeletonTorso(o.pulse || 0);
  else {
    torsoPath(); ctx.fillStyle = shirt; ctx.fill();
    ctx.save(); torsoPath(); ctx.clip(); ctx.beginPath(); ctx.moveTo(95, -220); ctx.quadraticCurveTo(70, 0, 100, 220); ctx.lineTo(200, 220); ctx.lineTo(200, -220); ctx.closePath(); ctx.fillStyle = shirtShade; ctx.fill(); ctx.restore();
    ctx.beginPath(); ctx.ellipse(0, -214, 46, 26, 0, 0, Math.PI); ctx.fillStyle = SUIT ? C.suit : C.skin; ctx.fill(); ctx.strokeStyle = shirtShade; ctx.lineWidth = 12; ctx.stroke();
    if (SUIT) { line([[0, -200], [0, 200]], C.suitShade, 8); }
  }
  head(o);
  if (o.front) { o.front(); arm(-1, o.armL || o.arm || ARM.down, null, XR); }   // a held object in front of the chest, both hands over it
  const ra = o.arm || ARM.down;
  arm(1, ra, o.finger ?? null, XR);
  if (o.holding) o.holding(ra.h[0] - 34, ra.h[1] - 14);
  if (o.inside) gum(o.inside[0], o.inside[1], 0.5, o.inside[2] || 0);
  ctx.restore();
}
/** follow FOOD_PATH: u 0..1 → [x, y] in the man's local coords */
export function foodAt(u) {
  const P = FOOD_PATH, n = P.length - 1, k = clamp(u) * n, i = Math.min(n - 1, Math.floor(k)), f = k - i;
  return [lerp(P[i][0], P[i + 1][0], f), lerp(P[i][1], P[i + 1][1], f)];
}

// ═════════════════════════ LAPTOP FACTORY (how a laptop is made) ═════════════════════════
/** 4-point sparkle star */
export function star(x, y, r, a = 1, col = C.white) {
  if (a <= 0 || r <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.globalAlpha = clamp(a); ctx.beginPath();
  for (let i = 0; i < 8; i++) { const an = i * Math.PI / 4 - Math.PI / 2, rad = i % 2 ? r * 0.28 : r; i ? ctx.lineTo(Math.cos(an) * rad, Math.sin(an) * rad) : ctx.moveTo(Math.cos(an) * rad, Math.sin(an) * rad); }
  ctx.closePath(); ctx.fillStyle = col; ctx.fill(); ctx.restore();
}
/** a pile of sand. (x, y) = centre of its base; k 0..1 = how much of it there is (height + width) */
export function sandPile(x, y, s, k = 1) {
  if (k <= 0.01) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * (0.55 + 0.45 * k), s * k);
  const hill = () => { ctx.beginPath(); ctx.moveTo(-190, 0); ctx.bezierCurveTo(-120, -40, -80, -170, 0, -170); ctx.bezierCurveTo(80, -170, 120, -40, 190, 0); ctx.closePath(); };
  hill(); ctx.fillStyle = C.sand; ctx.fill();
  ctx.save(); hill(); ctx.clip(); ctx.beginPath(); ctx.moveTo(10, -175); ctx.bezierCurveTo(70, -150, 110, -40, 200, 0); ctx.lineTo(220, 10); ctx.lineTo(220, -200); ctx.closePath(); ctx.fillStyle = C.sandShade; ctx.fill();
  ell(-50, -120, 34, 14, C.sandLight, -0.6); ctx.restore();
  for (let i = 0; i < 22; i++) { const u = rnd(i) * 2 - 1, v = rnd(i + 30); circle(u * 150 * (1 - v * 0.6), -v * 150 * (1 - Math.abs(u) * 0.8) - 6, 4, i % 2 ? C.sandShade : C.sandLight); }
  ctx.restore();
}
/** laptop, front view. origin = the hinge (where the lid meets the base). open 0..1, screen: 'off' | 'on' */
export function laptop(x, y, s, { open = 1, screen = 'on', glow = 0 } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const lh = 340 * open;
  if (lh > 6) {
    rr(-250, -lh, 500, lh, 18); ctx.fillStyle = C.metal; ctx.fill();
    rr(-234, -lh + 16, 468, lh - 30, 8); ctx.fillStyle = C.chipBlack; ctx.fill();
    if (screen === 'on' && lh > 60) {
      ctx.save(); rr(-222, -lh + 28, 444, lh - 54, 6); ctx.clip(); ctx.fillStyle = C.sky; ctx.fillRect(-230, -lh, 460, lh);
      circle(150, -lh + 90, 40, C.yellow); ell(-100, -lh + 110, 70, 26, C.white); ell(-60, -lh + 96, 48, 30, C.white);
      ctx.fillStyle = C.leaf; ctx.beginPath(); ctx.moveTo(-240, 0); ctx.lineTo(-120, -lh * 0.42); ctx.lineTo(-20, -lh * 0.22); ctx.lineTo(80, -lh * 0.5); ctx.lineTo(240, 0); ctx.fill();
      if (glow > 0) { ctx.globalAlpha = glow * 0.6; ctx.fillStyle = C.white; ctx.fillRect(-230, -lh, 460, lh); }
      ctx.restore();
    }
    circle(0, -lh + 9, 4, C.chipTop);
  }
  ctx.beginPath(); ctx.moveTo(-250, 0); ctx.lineTo(250, 0); ctx.lineTo(290, 36); ctx.lineTo(-290, 36); ctx.closePath(); ctx.fillStyle = C.metalLight; ctx.fill();
  ctx.beginPath(); ctx.moveTo(-205, 6); ctx.lineTo(205, 6); ctx.lineTo(222, 20); ctx.lineTo(-222, 20); ctx.closePath(); ctx.fillStyle = C.chipTop; ctx.fill();
  rr(-290, 34, 580, 22, [0, 0, 12, 12]); ctx.fillStyle = C.metalDark; ctx.fill();
  rr(-40, 38, 80, 8, 4); ctx.fillStyle = C.metal; ctx.fill();
  ctx.restore();
}
/** laptop opened flat, seen from above, for the assembly shot. origin = hinge centre.
 *  screen/battery/keys 0..1 = how far each part has dropped in; lit 0..1 lights the screen */
export function laptopTop(x, y, s, { screen = 1, battery = 1, keys = 1, lit = 0 } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  // shells
  rr(-270, -400, 540, 370, 26); ctx.fillStyle = C.metalDark; ctx.fill(); rr(-262, -394, 524, 356, 22); ctx.fillStyle = C.metal; ctx.fill();
  rr(-270, 30, 540, 370, 26); ctx.fillStyle = C.metalDark; ctx.fill(); rr(-262, 36, 524, 356, 22); ctx.fillStyle = C.metal; ctx.fill();
  rr(-200, -34, 400, 68, 14); ctx.fillStyle = C.metalDark; ctx.fill();
  // base interior: board up top, the battery bay below
  rr(-240, 56, 480, 316, 14); ctx.fillStyle = C.chipTop; ctx.fill();
  rr(-226, 68, 452, 122, 10); ctx.fillStyle = C.pcb; ctx.fill();
  rr(-40, 92, 80, 76, 6); ctx.fillStyle = C.chipBlack; ctx.fill();
  for (let i = 0; i < 6; i++) { rr(-200 + i * 26, 96, 16, 66, 3); ctx.fillStyle = C.chipBlack; ctx.fill(); rr(70 + i * 24, 110, 14, 40, 3); ctx.fill(); }
  // battery (slides up from below)
  if (battery > 0) {
    ctx.save(); ctx.translate(0, (1 - battery) * 900);
    rr(-226, 204, 452, 156, 12); ctx.fillStyle = C.chipBlack; ctx.fill(); rr(-214, 214, 210, 136, 8); ctx.fillStyle = C.chipTop; ctx.fill(); rr(4, 214, 210, 136, 8); ctx.fill();
    ctx.beginPath(); ctx.moveTo(14, 230); ctx.lineTo(-30, 290); ctx.lineTo(0, 290); ctx.lineTo(-14, 336); ctx.lineTo(34, 270); ctx.lineTo(4, 270); ctx.closePath(); ctx.fillStyle = C.yellow; ctx.fill();
    ctx.restore();
  }
  // keyboard deck (drops from above the camera: big → its size)
  if (keys > 0) {
    const sc = lerp(1.35, 1, keys);
    ctx.save(); ctx.globalAlpha = clamp(keys * 2.5); ctx.translate(0, 214); ctx.scale(sc, sc); ctx.translate(0, -214);
    rr(-250, 46, 500, 336, 18); ctx.fillStyle = C.metalLight; ctx.fill();
    for (let r = 0; r < 5; r++) for (let c = 0; c < 12; c++) { rr(-222 + c * 37.5, 66 + r * 37, 31, 30, 6); ctx.fillStyle = C.chipBlack; ctx.fill(); }
    rr(-120, 66 + 4 * 37, 240, 30, 6); ctx.fillStyle = C.chipBlack; ctx.fill();
    rr(-100, 266, 200, 100, 12); ctx.fillStyle = C.metal; ctx.fill();
    ctx.restore();
  }
  // screen panel (slides down into the lid)
  if (screen > 0) {
    ctx.save(); ctx.translate(0, -(1 - screen) * 900);
    rr(-246, -380, 492, 330, 14); ctx.fillStyle = C.chipBlack; ctx.fill();
    ctx.save(); rr(-228, -362, 456, 294, 8); ctx.clip(); ctx.fillStyle = C.chipTop; ctx.fillRect(-240, -370, 480, 320);
    if (lit > 0) {
      ctx.globalAlpha = clamp(lit); ctx.fillStyle = C.sky; ctx.fillRect(-240, -370, 480, 320);
      circle(140, -290, 40, C.yellow); ell(-90, -270, 70, 26, C.white); ell(-50, -284, 48, 30, C.white);
      ctx.fillStyle = C.leaf; ctx.beginPath(); ctx.moveTo(-240, -60); ctx.lineTo(-120, -190); ctx.lineTo(-20, -130); ctx.lineTo(80, -210); ctx.lineTo(240, -60); ctx.fill();
    }
    ctx.restore(); ctx.restore();
  }
  ctx.restore();
}
/** crucible of melting sand/silicon on a heater. melt 0..1: sand → glowing liquid. origin = rim centre */
export function crucible(x, y, s, melt, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-250, 200, 500, 80, 18); ctx.fillStyle = C.chipBlack; ctx.fill();
  ctx.beginPath(); for (let i = 0; i <= 12; i++) { const xx = -210 + i * 35, yy = 240 + (i % 2 ? -16 : 16); i ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); }
  ctx.strokeStyle = melt > 0.05 ? C.orange : C.chipTop; ctx.lineWidth = 12; ctx.lineJoin = 'round'; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-210, -10); ctx.lineTo(210, -10); ctx.lineTo(170, 196); ctx.quadraticCurveTo(0, 220, -170, 196); ctx.closePath(); ctx.fillStyle = C.metalDark; ctx.fill();
  ctx.beginPath(); ctx.moveTo(150, -10); ctx.lineTo(210, -10); ctx.lineTo(170, 196); ctx.lineTo(120, 200); ctx.closePath(); ctx.fillStyle = C.chipTop; ctx.globalAlpha = 0.4; ctx.fill(); ctx.globalAlpha = 1;
  ell(0, -10, 212, 42, C.metal);
  const hot = melt > 0.5 ? C.yellow : C.orange;
  ell(0, -6, 190, 32, melt > 0.02 ? (melt > 0.3 ? C.orange : C.sandShade) : C.sand);
  if (melt > 0.3) { ctx.globalAlpha = clamp((melt - 0.3) * 2); ell(Math.sin(t * 2) * 10, -8, 150, 22, hot); ell(-60, -12, 40, 8, C.white); ctx.globalAlpha = 1; }
  if (melt > 0.4) { ctx.save(); ctx.globalAlpha = 0.5 * clamp((melt - 0.4) * 3); ctx.strokeStyle = C.orange; ctx.lineWidth = 9; ctx.lineCap = 'round';
    for (let k = -1; k <= 1; k++) { ctx.beginPath(); for (let i = 0; i <= 10; i++) { const yy = -70 - i * 16, xx = k * 90 + Math.sin(i * 0.9 + t * 6 + k) * 14; i ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.stroke(); }
    ctx.restore(); }
  ctx.restore();
}
/** a lump of pure silicon (faceted, metallic) */
export function siliconLump(x, y, s, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  const P = [[-120, 20], [-90, -70], [-10, -110], [90, -80], [130, 10], [80, 90], [-40, 100]];
  ctx.beginPath(); P.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.closePath(); ctx.fillStyle = C.metal; ctx.fill();
  ctx.beginPath(); ctx.moveTo(-10, -110); ctx.lineTo(90, -80); ctx.lineTo(20, -10); ctx.closePath(); ctx.fillStyle = C.metalLight; ctx.fill();
  ctx.beginPath(); ctx.moveTo(130, 10); ctx.lineTo(80, 90); ctx.lineTo(20, -10); ctx.lineTo(90, -80); ctx.closePath(); ctx.fillStyle = C.metalDark; ctx.fill();
  ctx.beginPath(); ctx.moveTo(-40, 100); ctx.lineTo(80, 90); ctx.lineTo(20, -10); ctx.closePath(); ctx.fillStyle = C.die; ctx.fill();
  ell(-60, -40, 22, 9, C.white, -0.6);
  ctx.restore();
}
/** silicon ingot standing up. (x, yb) = its bottom centre, len = body length; spin = rotation phase */
export function ingot(x, yb, s, len, spin = 0) {
  ctx.save(); ctx.translate(x, yb); ctx.scale(s, s);
  const top = -len;
  line([[0, top - 60], [0, -2000]], C.metalDark, 14);
  ctx.beginPath(); ctx.moveTo(-90, top); ctx.lineTo(-14, top - 64); ctx.lineTo(14, top - 64); ctx.lineTo(90, top); ctx.closePath(); ctx.fillStyle = C.metal; ctx.fill();
  ctx.save(); rr(-90, top, 180, len, [0, 0, 90, 90]); ctx.clip(); ctx.fillStyle = C.metal; ctx.fillRect(-100, top, 200, len + 10);
  for (let k = 0; k < 3; k++) { const px = ((spin * 60 + k * 70) % 210) - 105; ctx.fillStyle = C.metalLight; ctx.globalAlpha = 0.8; ctx.fillRect(px, top, 18, len + 10); }
  ctx.globalAlpha = 1; ctx.fillStyle = C.metalDark; ctx.fillRect(56, top, 40, len + 10);
  ctx.restore();
  ctx.restore();
}
/** a wafer, face on. grid 0..1 = how many chip squares are printed (row by row); shine = sweep phase 0..1 */
export function wafer(x, y, r, { grid = 0, shine = -1, sy = 1, rot = 0 } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(1, sy);
  ctx.beginPath(); ctx.arc(0, 0, r, 0.5 * Math.PI + 0.08, 2.5 * Math.PI - 0.08); ctx.closePath(); ctx.fillStyle = C.metalDark; ctx.fill();
  ctx.beginPath(); ctx.arc(0, 0, r * 0.95, 0.5 * Math.PI + 0.09, 2.5 * Math.PI - 0.09); ctx.closePath(); ctx.fillStyle = C.metal; ctx.fill();
  ctx.save(); ctx.clip();
  if (grid > 0) { const n = 9, cs = (r * 1.9) / n, cnt = Math.floor(grid * n * n);
    for (let i = 0; i < cnt; i++) { const gx = i % n, gy = Math.floor(i / n), cx = -r * 0.95 + gx * cs, cy = -r * 0.95 + gy * cs;
      if (Math.hypot(cx + cs / 2, cy + cs / 2) > r * 0.86) continue; rr(cx + 3, cy + 3, cs - 6, cs - 6, 3); ctx.fillStyle = i >= cnt - 3 ? C.yellow : C.die; ctx.fill(); } }
  if (shine >= 0 && shine <= 1) { ctx.save(); ctx.rotate(-0.6); ctx.fillStyle = C.white; ctx.globalAlpha = 0.55; const sx = lerp(-r * 1.4, r * 1.4, shine); ctx.fillRect(sx, -r * 1.5, r * 0.22, r * 3); ctx.fillRect(sx + r * 0.3, -r * 1.5, r * 0.07, r * 3); ctx.restore(); }
  ctx.restore();
  ctx.restore();
}
/** a packaged chip (black square, metal pins, lighter die). s = 1 → 220 px */
export function chip(x, y, s, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  for (let i = 0; i < 7; i++) { const p = -84 + i * 28; for (const [a, b, w, h] of [[p - 6, -134, 12, 30], [p - 6, 104, 12, 30], [-134, p - 6, 30, 12], [104, p - 6, 30, 12]]) { rr(a, b, w, h, 3); ctx.fillStyle = C.metalLight; ctx.fill(); } }
  rr(-110, -110, 220, 220, 18); ctx.fillStyle = C.chipBlack; ctx.fill();
  rr(-62, -62, 124, 124, 10); ctx.fillStyle = C.chipTop; ctx.fill();
  circle(-80, -80, 9, C.chipTop);
  ell(-30, -40, 24, 8, C.die, -0.5);
  ctx.restore();
}
/** a tiny on/off switch (transistor icon). on 0..1 */
export function switchIcon(x, y, w, on) {
  const h = w * 0.5;
  rr(x - w / 2, y - h / 2, w, h, h / 2); ctx.fillStyle = on > 0.5 ? C.cyan : C.track; ctx.fill();
  circle(x + lerp(-w / 2 + h / 2, w / 2 - h / 2, clamp(on)), y, h * 0.38, on > 0.5 ? C.white : C.metalDark);
}
/** a bare circuit board. (x, y) = centre, w x h */
export function pcb(x, y, w, h) {
  rr(x - w / 2, y - h / 2, w, h, 22); ctx.fillStyle = C.pcbDark; ctx.fill();
  rr(x - w / 2 + 10, y - h / 2 + 10, w - 20, h - 20, 16); ctx.fillStyle = C.pcb; ctx.fill();
  ctx.save(); ctx.strokeStyle = C.pcbLine; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (let i = 0; i < 9; i++) { const yy = y - h / 2 + 50 + i * (h - 100) / 8, x0 = x - w / 2 + 40 + rnd(i) * 80;
    ctx.beginPath(); ctx.moveTo(x0, yy); ctx.lineTo(x0 + 120 + rnd(i + 5) * 140, yy); ctx.lineTo(x0 + 160 + rnd(i + 5) * 140, yy + 30); ctx.lineTo(x + w / 2 - 50, yy + 30); ctx.stroke(); }
  ctx.restore();
  for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { circle(x + a * (w / 2 - 34), y + b * (h / 2 - 34), 14, C.yellow); circle(x + a * (w / 2 - 34), y + b * (h / 2 - 34), 7, C.pcbDark); }
}
/** board parts: kind 'chip' | 'ram' | 'cap' | 'res'. sc animates a pop */
export function part(kind, x, y, sc = 1, shiny = 0) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
  if (kind === 'chip') chip(0, 0, 0.62);
  if (kind === 'ram') { for (let i = 0; i < 6; i++) { rr(-60 + i * 22, -46, 8, 92, 2); ctx.fillStyle = C.metalLight; ctx.fill(); } rr(-70, -38, 140, 76, 8); ctx.fillStyle = C.chipBlack; ctx.fill(); circle(-52, -22, 5, C.chipTop); }
  if (kind === 'cap') { circle(0, 0, 26, C.metalDark); circle(0, 0, 21, C.metal); line([[-10, 0], [10, 0]], C.metalDark, 5); line([[0, -10], [0, 10]], C.metalDark, 5); }
  if (kind === 'res') { rr(-24, -11, 48, 22, 4); ctx.fillStyle = C.chipBlack; ctx.fill(); rr(-30, -11, 10, 22, 2); ctx.fillStyle = C.metalLight; ctx.fill(); rr(20, -11, 10, 22, 2); ctx.fill(); }
  if (shiny > 0) { ctx.globalAlpha = clamp(shiny); star(kind === 'chip' ? 80 : 36, kind === 'chip' ? -80 : -24, kind === 'chip' ? 26 : 16, 1, C.yellow); }
  ctx.restore();
}
/** pick-and-place robot head on a ceiling rail: carriage at x, nozzle tip at (x, y). carrying = drawFn(x, y) */
export function robotHead(x, y, railY = 170, carrying = null) {
  rr(-300, railY - 26, W + 600, 52, 12); ctx.fillStyle = C.metalDark; ctx.fill(); ctx.fillStyle = C.metal; ctx.fillRect(-300, railY - 8, W + 600, 10);
  rr(x - 70, railY - 50, 140, 100, 18); ctx.fillStyle = C.chipTop; ctx.fill(); circle(x, railY, 18, C.yellow);
  rr(x - 22, railY + 40, 44, y - railY - 110, 8); ctx.fillStyle = C.metal; ctx.fill();
  rr(x - 50, y - 90, 100, 60, 14); ctx.fillStyle = C.chipTop; ctx.fill();
  ctx.beginPath(); ctx.moveTo(x - 20, y - 32); ctx.lineTo(x + 20, y - 32); ctx.lineTo(x + 8, y - 4); ctx.lineTo(x - 8, y - 4); ctx.closePath(); ctx.fillStyle = C.metalDark; ctx.fill();
  if (carrying) carrying(x, y + 22);
}
/** reflow oven with a glowing window. (x, y) = centre; heat 0..1 */
export function oven(x, y, w, h, heat, t) {
  ctx.beginPath(); ctx.roundRect(x - w / 2, y - h / 2, w, h, 28); ctx.roundRect(x - w / 2 + 30, y - h / 2 + 80, w - 60, h - 120, 16); ctx.fillStyle = C.chipTop; ctx.fill('evenodd');
  rr(x - w / 2 + 16, y - h / 2 + 16, w - 32, 44, 12); ctx.fillStyle = C.chipBlack; ctx.fill();
  for (let i = 0; i < 4; i++) circle(x - w / 2 + 50 + i * 46, y - h / 2 + 38, 11, i < 1 + heat * 3 ? C.orange : C.metalDark);
  // window: orange glow with heat waves (alpha so the board shows through)
  ctx.save(); rr(x - w / 2 + 30, y - h / 2 + 80, w - 60, h - 120, 16); ctx.clip();
  ctx.globalAlpha = 0.25 + 0.3 * heat; ctx.fillStyle = C.orange; ctx.fillRect(x - w / 2, y - h / 2, w, h);
  ctx.globalAlpha = 0.5 * heat; ctx.strokeStyle = C.yellow; ctx.lineWidth = 8; ctx.lineCap = 'round';
  for (let k = 0; k < 5; k++) { ctx.beginPath(); for (let i = 0; i <= 12; i++) { const xx = x - w / 2 + 60 + k * (w - 120) / 4 + Math.sin(i * 0.8 + t * 7 + k) * 12, yy = y + h / 2 - 50 - i * 22; i ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.stroke(); }
  ctx.restore();
  ctx.save(); rr(x - w / 2 + 30, y - h / 2 + 80, w - 60, h - 120, 16); ctx.lineWidth = 14; ctx.strokeStyle = C.chipBlack; ctx.stroke(); ctx.restore();
}
/** aluminium block milled from above. (x, y) = centre, w x h; carve 0..1 = how much of the pocket is cut (left → right) */
export function alBlock(x, y, w, h, carve) {
  rr(x - w / 2, y - h / 2 + 18, w, h, 26); ctx.fillStyle = C.metalDark; ctx.fill();
  rr(x - w / 2, y - h / 2, w, h, 26); ctx.fillStyle = C.metal; ctx.fill();
  ctx.save(); rr(x - w / 2, y - h / 2, w, h, 26); ctx.clip(); ctx.fillStyle = C.metalLight; ctx.globalAlpha = 0.6;
  ctx.beginPath(); ctx.moveTo(x - w / 2 + 60, y - h / 2); ctx.lineTo(x - w / 2 + 130, y - h / 2); ctx.lineTo(x - w / 2 - 40, y + h / 2); ctx.lineTo(x - w / 2 - 110, y + h / 2); ctx.fill(); ctx.restore();
  if (carve > 0) {
    const px = x - w / 2 + 40, pw = (w - 80) * clamp(carve);
    rr(px, y - h / 2 + 40, Math.max(30, pw), h - 80, 18); ctx.fillStyle = C.metalDark; ctx.fill();
    rr(px + 10, y - h / 2 + 50, Math.max(10, pw - 20), h - 100, 12); ctx.fillStyle = C.die; ctx.globalAlpha = 0.5; ctx.fill(); ctx.globalAlpha = 1;
  }
}
/** milling bit seen from above, spinning. (x, y) = centre */
export function millBit(x, y, r, spin) {
  circle(x, y, r + 14, C.chipTop); circle(x, y, r, C.metalLight);
  ctx.save(); ctx.translate(x, y); ctx.rotate(spin); ctx.strokeStyle = C.metalDark; ctx.lineWidth = 9; ctx.lineCap = 'round';
  for (let k = 0; k < 4; k++) { ctx.rotate(Math.PI / 2); ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(r * 0.5, -r * 0.2, r * 0.9, r * 0.25); ctx.stroke(); }
  ctx.restore(); circle(x, y, r * 0.18, C.chipTop);
}
/** a human hair (huge, close-up), vertical band centred on x */
export function hairStrand(x, w, t = 0) {
  ctx.save(); ctx.beginPath(); ctx.rect(x - w / 2, -300, w, H + 600); ctx.fillStyle = C.hair; ctx.fill(); ctx.clip();
  ctx.fillStyle = C.hairHi; ctx.fillRect(x - w / 2 + w * 0.12, -300, w * 0.14, H + 600);
  ctx.strokeStyle = C.hairHi; ctx.lineWidth = 7; ctx.globalAlpha = 0.7;
  for (let yy = -200 + (t * 30) % 120; yy < H + 200; yy += 120) { ctx.beginPath(); ctx.moveTo(x - w / 2, yy + 40); ctx.quadraticCurveTo(x, yy - 30, x + w / 2, yy + 40); ctx.stroke(); }
  ctx.restore();
}
/** magnifying glass; inside() draws the zoomed view (already clipped to the lens) */
export function magnifier(x, y, r, inside) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(0.75); rr(-26, r + 6, 52, r * 0.9, 20); ctx.fillStyle = C.chipBlack; ctx.fill(); ctx.restore();
  ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.clip(); inside(); ctx.restore();
  ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.lineWidth = 34; ctx.strokeStyle = C.chipBlack; ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y, r - 4, -2.4, -1.6); ctx.lineWidth = 10; ctx.strokeStyle = C.white; ctx.globalAlpha = 0.5; ctx.stroke(); ctx.globalAlpha = 1;
}
/** chip cleanroom: yellow-lit room, ceiling air filters, airflow streaks falling */
export function cleanroom(t) {
  fillAll(C.fab);
  ctx.fillStyle = C.fabDark; ctx.fillRect(-300, 1580, W + 600, 700);
  for (let i = 0; i < 4; i++) { rr(-60 + i * 300, 60, 260, 110, 10); ctx.fillStyle = C.white; ctx.fill(); for (let k = 1; k < 6; k++) { ctx.fillStyle = C.suitShade; ctx.fillRect(-60 + i * 300 + k * 43, 70, 4, 90); } }
  ctx.save(); ctx.strokeStyle = C.white; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.globalAlpha = 0.7;
  for (let i = 0; i < 14; i++) { const xx = 30 + i * 78, ph = ((t * 0.9 + rnd(i)) % 1), yy = 200 + ph * 1300; ctx.beginPath(); ctx.moveTo(xx, yy); ctx.lineTo(xx, yy + 90); ctx.stroke(); }
  ctx.restore();
  for (const sx of [-1, 1]) { const x0 = sx < 0 ? -40 : 900; rr(x0, 700, 220, 880, 22); ctx.fillStyle = C.metal; ctx.fill(); rr(x0 + 30, 760, 160, 120, 12); ctx.fillStyle = C.chipTop; ctx.fill(); circle(x0 + 60 + (sx > 0 ? 100 : 0), 950, 16, C.leaf); }
}

// ═════════════════════════ CHOCOLATE (how chocolate is made) ═════════════════════════
/** cacao pod (ribbed, football shaped). open 0..1 splits it lengthwise to show beans in white pulp. ripe: 'yellow'|'orange' */
export function pod(x, y, s, rot = 0, { open = 0, ripe = 'orange' } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  const body = C[ripe] || C.orange, shade = ripe === 'yellow' ? '#E0B52E' : C.podShade;
  const half = (sd) => { ctx.beginPath(); ctx.moveTo(0, -190); ctx.bezierCurveTo(sd * 140, -150, sd * 130, 150, 0, 190); ctx.closePath(); };
  if (open > 0) {
    const g = open * 70;
    ell(0, 0, 70 + g * 0.3, 160, C.gum);                                         // the white pulp mass
    for (let i = 0; i < 10; i++) { const r = Math.floor(i / 2), sd = i % 2 ? 1 : -1; ell(sd * 24, -120 + r * 58, 22, 30, C.beanRaw, sd * 0.3); ell(sd * 24 - 6, -128 + r * 58, 7, 9, C.white); }
    for (const sd of [-1, 1]) { ctx.save(); ctx.translate(sd * (g + 80), 0); ctx.rotate(sd * open * 0.25);
      half(sd); ctx.fillStyle = body; ctx.fill();
      ctx.save(); half(sd); ctx.clip(); ctx.beginPath(); ctx.ellipse(sd * 90, 10, 60, 200, 0, 0, TAU); ctx.fillStyle = shade; ctx.fill(); ctx.restore();
      ctx.strokeStyle = shade; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(sd * 20, -175); ctx.quadraticCurveTo(sd * 75, 0, sd * 20, 175); ctx.stroke();
      line([[0, -186], [0, 186]], C.gum, 14);
      ctx.restore(); }
  } else {
    ctx.beginPath(); ctx.ellipse(0, 0, 120, 190, 0, 0, TAU); ctx.fillStyle = body; ctx.fill();
    ctx.save(); ctx.beginPath(); ctx.ellipse(0, 0, 120, 190, 0, 0, TAU); ctx.clip(); ctx.beginPath(); ctx.ellipse(60, 10, 90, 200, 0, 0, TAU); ctx.fillStyle = shade; ctx.fill(); ctx.restore();
    ctx.strokeStyle = shade; ctx.lineWidth = 9; ctx.lineCap = 'round';
    for (const k of [-70, -25, 25]) { ctx.beginPath(); ctx.moveTo(k * 0.3, -180); ctx.quadraticCurveTo(k * 1.5, 0, k * 0.3, 180); ctx.stroke(); }
    ell(-55, -80, 18, 44, C.white, 0.2); ctx.globalAlpha = 1;
    rr(-14, -230, 28, 50, 8); ctx.fillStyle = C.bark; ctx.fill();
  }
  ctx.restore();
}
/** one cacao bean. kind: 'pulp' (in white pulp) | 'raw' (purple) | 'dry' | 'roast' */
export function bean(x, y, s, rot = 0, kind = 'raw') {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  if (kind === 'pulp') ell(0, 0, 40, 50, C.gum);
  const col = { pulp: C.beanRaw, raw: C.beanRaw, dry: C.beanDry, roast: C.choc }[kind];
  ell(0, 0, 28, 38, col); ell(8, 4, 14, 26, kind === 'roast' ? C.chocDark : C.chocDark, 0); ctx.globalAlpha = 0.9; ell(-9, -12, 7, 11, kind === 'roast' ? C.chocLight : C.white, -0.3); ctx.globalAlpha = 1;
  line([[0, -30], [0, 30]], kind === 'roast' ? C.chocDark : C.woodDark, 4);
  ctx.restore();
}
/** cacao tree (trunk + canopy). (x, y) = foot of the trunk. podsAt = list of [x, y, rot, scale 0..1] on the trunk */
export function cacaoTree(x, y, s, t, podsAt = []) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  for (const [cx, cy, r] of [[-220, -1180, 200], [200, -1150, 210], [0, -1320, 240], [-330, -980, 150], [330, -960, 150]]) ell(cx + Math.sin(t + cx) * 6, cy, r, r * 0.8, C.leafDark);
  for (const [cx, cy, r] of [[-150, -1220, 150], [180, -1230, 140], [10, -1360, 160]]) ell(cx, cy, r, r * 0.75, C.leaf);
  ctx.beginPath(); ctx.moveTo(-90, 0); ctx.lineTo(-60, -1000); ctx.lineTo(60, -1000); ctx.lineTo(90, 0); ctx.closePath(); ctx.fillStyle = C.bark; ctx.fill();
  ctx.fillStyle = C.barkDark; ctx.fillRect(30, -1000, 40, 1000);
  line([[-40, -980], [-240, -1120]], C.bark, 44); line([[40, -980], [230, -1110]], C.bark, 44);
  for (const [px, py, r, k] of podsAt) if (k > 0) pod(px, py, 0.42 * k, r);
  ctx.restore();
}
/** wooden fermenting box with a heap of beans; cover 0..1 slides banana leaves over it; heat 0..1 */
export function crate(x, y, w, h, fill, cover, heat, t) {
  rr(x - w / 2, y - h / 2, w, h, 14); ctx.fillStyle = C.woodDark; ctx.fill();
  ctx.save(); rr(x - w / 2 + 20, y - h / 2, w - 40, h - 20, 8); ctx.clip();
  for (let i = 0; i < 60 * fill; i++) bean(x - w / 2 + 50 + rnd(i) * (w - 100), y + h / 2 - 50 - Math.floor(i / 8) * 34 - rnd(i + 3) * 10, 0.9, rnd(i + 5) * 3, 'pulp');
  ctx.restore();
  for (let k = 0; k < 4; k++) { ctx.fillStyle = C.wood; ctx.fillRect(x - w / 2, y - h / 2 + 30 + k * (h - 40) / 4, w, (h - 40) / 4 - 14); }
  if (cover > 0) { for (let i = 0; i < 4; i++) { const lx = lerp(x - w * 1.4, x - w / 2 + 70 + i * (w - 140) / 3, cover); ell(lx, y - h / 2 + 4, 120, 46, i % 2 ? C.leaf : C.leafDark, -0.15 + i * 0.1); line([[lx - 100, y - h / 2 + 4], [lx + 100, y - h / 2 + 4]], C.leafDark, 6); } }
  if (heat > 0) { ctx.save(); ctx.globalAlpha = 0.6 * heat; ctx.strokeStyle = C.orange; ctx.lineWidth = 10; ctx.lineCap = 'round';
    for (let k = -1; k <= 1; k++) { ctx.beginPath(); for (let i = 0; i <= 10; i++) { const yy = y - h / 2 - 50 - i * 18, xx = x + k * 160 + Math.sin(i * 0.9 + t * 6 + k) * 16; i ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.stroke(); }
    ctx.restore(); }
}
/** flat sun with rays */
export function sun(x, y, r, t, a = 1) {
  if (a <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(a, a); ctx.rotate(t * 0.6);
  for (let i = 0; i < 12; i++) { ctx.rotate(Math.PI / 6); rr(-10, -r - 70, 20, 50, 10); ctx.fillStyle = C.yellow; ctx.fill(); }
  ctx.restore(); circle(x, y, r * a, C.yellow); circle(x - r * 0.3 * a, y - r * 0.3 * a, r * 0.22 * a, '#FFE680');
}
/** roasting drum (side view) with beans tumbling inside; spin = phase */
export function roaster(x, y, s, spin, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-300, 230, 600, 70, 16); ctx.fillStyle = C.chipBlack; ctx.fill();
  for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(-220 + i * 88, 230); ctx.quadraticCurveTo(-200 + i * 88 + Math.sin(t * 9 + i) * 10, 170, -220 + i * 88, 130); ctx.quadraticCurveTo(-250 + i * 88, 190, -220 + i * 88, 230); ctx.fillStyle = i % 2 ? C.orange : C.yellow; ctx.fill(); }
  circle(0, 0, 230, C.metalDark); circle(0, 0, 210, C.chipTop);
  ctx.save(); ctx.beginPath(); ctx.arc(0, 0, 210, 0, TAU); ctx.clip();
  for (let i = 0; i < 26; i++) { const a = spin + i * 0.24, r = 60 + rnd(i) * 130; bean(Math.cos(a) * r * 0.8, 60 + Math.sin(a) * r * 0.5, 1.1, a * 2 + i, 'roast'); }
  ctx.restore();
  ctx.save(); ctx.rotate(spin); for (let k = 0; k < 4; k++) { ctx.rotate(Math.PI / 2); rr(-8, -210, 16, 210, 6); ctx.fillStyle = C.metalLight; ctx.globalAlpha = 0.5; ctx.fill(); } ctx.restore();
  circle(0, 0, 30, C.metal);
  ctx.restore();
}
/** a cocoa nib (small broken piece) */
export function nib(x, y, s, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-20, -14); ctx.lineTo(10, -22); ctx.lineTo(24, 2); ctx.lineTo(8, 20); ctx.lineTo(-22, 12); ctx.closePath(); ctx.fillStyle = C.choc; ctx.fill();
  ctx.beginPath(); ctx.moveTo(10, -22); ctx.lineTo(24, 2); ctx.lineTo(4, 0); ctx.closePath(); ctx.fillStyle = C.chocLight; ctx.fill();
  ctx.restore();
}
/** stone grinder (melangeur) from the front: steel bowl of liquid chocolate, two granite wheels rolling. level 0..1 */
export function grinder(x, y, s, level, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-300, -120); ctx.lineTo(300, -120); ctx.lineTo(250, 220); ctx.quadraticCurveTo(0, 250, -250, 220); ctx.closePath(); ctx.fillStyle = C.metal; ctx.fill();
  ctx.save(); ctx.clip();
  const ly = lerp(210, -80, level);
  ctx.beginPath(); ctx.moveTo(-320, 300); for (let xx = -320; xx <= 320; xx += 20) ctx.lineTo(xx, ly + Math.sin(xx * 0.02 + t * 5) * 8); ctx.lineTo(320, 300); ctx.closePath(); ctx.fillStyle = C.choc; ctx.fill();
  ctx.strokeStyle = C.chocLight; ctx.lineWidth = 8; ctx.lineCap = 'round'; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(-120 + i * 120, ly + 40, 40, t * 3 + i, t * 3 + i + 2.5); ctx.stroke(); }
  ctx.restore();
  ell(0, -120, 300, 46, C.metalLight); ell(0, -120, 270, 34, level > 0.6 ? C.choc : C.metalDark);
  for (const sd of [-1, 1]) { const wx = sd * 120 + Math.sin(t * 3) * sd * 20; ell(wx, -150, 70, 110, '#9C9690'); ell(wx, -150, 50, 84, '#B7B1AA'); circle(wx, -150, 16, C.metalDark); }
  line([[-120, -150], [120, -150]], C.metalDark, 22); rr(-30, -420, 60, 270, 12); ctx.fillStyle = C.metalDark; ctx.fill();
  ctx.restore();
}
/** conche tank (top view): chocolate swirling, a paddle turning; spin = paddle angle */
export function conche(x, y, r, spin, t) {
  circle(x, y, r + 40, C.metalDark); circle(x, y, r + 22, C.metal); circle(x, y, r, C.choc);
  ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.clip(); ctx.strokeStyle = C.chocLight; ctx.lineWidth = 12; ctx.lineCap = 'round';
  for (let i = 1; i < 5; i++) { ctx.beginPath(); ctx.arc(x, y, i * r / 5, spin * 0.7 + i, spin * 0.7 + i + 2.2); ctx.stroke(); }
  ctx.restore();
  ctx.save(); ctx.translate(x, y); ctx.rotate(spin); rr(-r * 0.92, -20, r * 1.84, 40, 16); ctx.fillStyle = C.metalLight; ctx.fill(); rr(-20, -r * 0.6, 40, r * 1.2, 16); ctx.fill(); circle(0, 0, 44, C.metalDark); ctx.restore();
}
/** chocolate bar (front). snap 0..1 breaks it in two at the middle; shine = sweep phase 0..1 (-1 = none) */
export function chocBar(x, y, s, rot = 0, { snap = 0, shine = -1, bite = false } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  const halfBar = (sd) => {
    ctx.save(); ctx.translate(sd * snap * 60, -snap * 30 * Math.abs(sd)); ctx.rotate(sd * snap * 0.18);
    ctx.save(); ctx.beginPath(); ctx.rect(sd < 0 ? -200 : 0, -300, 200, 600); ctx.clip();
    rr(-180, -280, 360, 560, 26); ctx.fillStyle = C.chocDark; ctx.fill(); rr(-172, -272, 344, 544, 22); ctx.fillStyle = C.choc; ctx.fill();
    for (let r = 0; r < 4; r++) for (let c = 0; c < 2; c++) { const bx = -150 + c * 154, by = -250 + r * 128; rr(bx, by, 146, 116, 12); ctx.fillStyle = C.chocDark; ctx.fill(); rr(bx + 10, by + 8, 126, 96, 10); ctx.fillStyle = C.chocLight; ctx.fill(); rr(bx + 16, by + 14, 114, 84, 8); ctx.fillStyle = C.choc; ctx.fill(); }
    if (shine >= 0 && shine <= 1) { ctx.rotate(-0.5); ctx.fillStyle = C.white; ctx.globalAlpha = 0.45; const sx = lerp(-420, 420, shine); ctx.fillRect(sx, -600, 60, 1200); ctx.fillRect(sx + 80, -600, 18, 1200); }
    ctx.restore(); ctx.restore();
  };
  halfBar(-1); halfBar(1);
  ctx.restore();
}
/** marble slab with chocolate spread on it, a scraper at sx (0..1 across) */
export function slab(x, y, w, h, sx, t) {
  rr(x - w / 2, y - h / 2 + 20, w, h, 20); ctx.fillStyle = C.metalDark; ctx.fill();
  rr(x - w / 2, y - h / 2, w, h, 20); ctx.fillStyle = C.metalLight; ctx.fill();
  ctx.strokeStyle = C.metal; ctx.lineWidth = 5; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(x - w / 2 + rnd(i) * w, y - h / 2); ctx.quadraticCurveTo(x - w / 2 + rnd(i + 3) * w, y, x - w / 2 + rnd(i + 6) * w, y + h / 2); ctx.stroke(); }
  const px = x - w / 2 + 60 + sx * (w - 120);
  ctx.beginPath(); ctx.moveTo(x - w / 2 + 60, y - h / 2 + 50); for (let yy = y - h / 2 + 50; yy <= y + h / 2 - 50; yy += 20) ctx.lineTo(px + Math.sin(yy * 0.03 + t * 2) * 16, yy); ctx.lineTo(x - w / 2 + 60, y + h / 2 - 50); ctx.closePath(); ctx.fillStyle = C.choc; ctx.fill();
  rr(px - 6, y - h / 2 + 30, 26, h - 60, 8); ctx.fillStyle = C.metal; ctx.fill(); rr(px + 20, y - 40, 120, 80, 18); ctx.fillStyle = C.chipTop; ctx.fill();
}
/** thermometer; v 0..1 = level, col = fluid colour */
export function thermometer(x, y, s, v, col = C.red) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-34, -260, 68, 300, 34); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
  circle(0, 70, 60, C.ink); circle(0, 70, 50, col);
  const top = lerp(30, -230, clamp(v)); rr(-14, top, 28, 60 - top, 14); ctx.fillStyle = col; ctx.fill();
  for (let i = 0; i < 5; i++) line([[16, -200 + i * 50], [30, -200 + i * 50]], C.ink, 5);
  ctx.restore();
}
