// HOW IS A CAR TIRE MADE?: the shot list (the only file that changes per video, with script.json).
// A shot: { id, at, cam: [cx, cy], zoom, note, draw(lt, d, t) }  · lt = time in shot, d = shot length, t = film time.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, fillAll, circle, ell, line, rr, mixHex } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const sub = (word, i) => Wd(word, i) - 0.1;
  const bg = () => fillAll(C.bg);
  const DOUGH = '#55585F';

  // ── 1 · HOOK: a cup of tree sap… a tire? ───────────────────────────────
  {
    const st = cut(0), sap = Wd('sap', 0) - st, ti = Wd('tire', 0) - st;
    add({ id: 'S01', at: st, cam: [560, 820], note: 'hero holds a cup of white sap, a tire pops in on "tire"',
      draw(lt) {
        K.room();
        const arm = K.armPose(K.ARM.down, K.ARM.palm, eio(seg(lt, 0, 0.35)));
        const pulse = lt > sap ? Math.exp(-(lt - sap) * 5) : 0, pop = lt > ti ? eob(seg(lt, ti, ti + 0.25)) : 0;
        K.man({ x: 600, y: 1210, s: 1.2, arm, look: pop > 0 ? -1 : 0, brow: pop > 0 ? 0.9 : 0.3, mouth: pop > 0 ? 'o' : 'smile', eyes: pop > 0 ? 'wide' : 'n',
          holding: (x, y) => K.latexCup(x + 6, y - 22, 0.8 * (1 + pulse * 0.2), 1) });
        if (pulse > 0.05) for (let i = 0; i < 4; i++) K.star(950 + Math.cos(i * 1.6) * 90, 1000 + Math.sin(i * 1.6) * 60, 22 * pulse, pulse, C.yellow);
        if (pop > 0) { K.tire(250, 520, 170 * pop, { spin: lt * 2 }); bigText('?', 470, 330, 200, C.yellow, 0.15, pop); }
      } });
    cue(st + sap, 'sparkle', { dur: 0.5, gain: 0.5 }); cue(st + ti, 'pop'); cue(st + ti + 0.05, 'boing', { gain: 0.4 });
  }

  // ── 2 · milky white sap called latex ────────────────────────────────────
  {
    const st = cut(1), wh = Wd('white', 1) - st, lx = Wd('latex', 1) - st;
    add({ id: 'S02', at: st, cam: [540, 820], zoom: 0.12, note: 'white drops fall into a cup, LATEX tag on "latex"',
      draw(lt, d, t) {
        fillAll(C.bark); ctx.fillStyle = C.barkDark; ctx.fillRect(760, -300, 600, H + 600);
        for (let i = 0; i < 12; i++) line([[60 + rnd(i) * 900, -200 + i * 190], [100 + rnd(i) * 900, -90 + i * 190]], C.barkDark, 12);
        const fill = seg(lt, 0.2, 2.6);
        for (let i = 0; i < 6; i++) { const ph = (lt * 1.4 + i / 6) % 1, y = lerp(160, 760, ph * ph); ell(540, y, 30, 42, C.latexShade); ell(540, y - 3, 26, 38, C.latex); ell(530, y - 14, 8, 12, C.white); }
        K.latexCup(540, 900, 2.4, fill);
        if (lt > wh) { const p = seg(lt, wh, wh + 0.5); ctx.save(); ctx.globalAlpha = 1 - p; ctx.beginPath(); ctx.ellipse(540, 760, 200 * (0.4 + p), 40 * (0.4 + p), 0, 0, Math.PI * 2); ctx.lineWidth = 10; ctx.strokeStyle = C.latexShade; ctx.stroke(); ctx.restore(); }
        K.tag('LATEX', 820, 430, 640, 740, 64, lt > lx ? eob(seg(lt, lx, lx + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); for (let i = 0; i < 4; i++) cue(st + 0.4 + i * 0.7, 'plop', { gain: 0.4 }); cue(st + lx, 'pop');
  }

  // ── 3 · tapped from the bark of rubber trees ───────────────────────────
  {
    const st = cut(2), tp = Wd('tapped', 2) - st, tr = Wd('trees', 2) - st;
    add({ id: 'S03', at: st, cam: [540, 760], zoom: 0.12, note: 'rubber tree: a diagonal cut is made, latex runs down into the cup',
      draw(lt, d, t) {
        fillAll(C.sky); ctx.fillStyle = C.leaf; ctx.fillRect(-300, 1180, W + 600, 1100);
        for (const [x, y, r] of [[120, 160, 200], [380, 90, 220], [700, 120, 230], [960, 180, 200], [250, 300, 160], [850, 320, 170]]) ell(x, y, r, r * 0.6, mixHex(C.leaf, C.ink, 0.15));
        K.rubberTree(1000, 1200, 0.9, 1, 0, 0);                   // a second tree in the back row
        K.rubberTree(540, 1240, 1, eio(seg(lt, tp - 0.1, tp + 0.5)), seg(lt, tp + 0.4, tr + 0.5), t);
        if (lt > tr) for (let i = 0; i < 3; i++) K.star(420 + i * 120, 560 + (i % 2) * 50, 26, Math.sin(seg(lt, tr + i * 0.08, tr + 0.6) * Math.PI), C.white);
      } });
    cue(st, 'whoosh'); cue(st + tp, 'zip', { gain: 0.5 }); cue(st + tp + 0.5, 'slide', { dur: 1.2, gain: 0.35 }); cue(st + tr + 0.2, 'plop', { gain: 0.5 });
  }

  // ── 4a · a giant mixer ──────────────────────────────────────────────────
  {
    const st = cut(3), mx = Wd('mixer', 3) - st;
    add({ id: 'S04', at: st, cam: [540, 800], zoom: 0.1, note: 'giant mixer drops in, latex churned by two rotors',
      draw(lt, d, t) {
        bg();
        const drop = eob(seg(lt, 0.05, mx + 0.05));
        ctx.save(); ctx.translate(0, lerp(-1400, 0, drop)); K.mixer(540, 860, 1.25, t, C.latex, 1); ctx.restore();
      } });
    cue(st, 'whoosh'); cue(st + mx + 0.05, 'thud');
  }

  // ── 4b · …with synthetic rubber, oil and chemicals ──────────────────────
  {
    const st = sub('synthetic', 3), sy = Wd('synthetic', 3) - st, oi = Wd('oil', 3) - st, ch = Wd('chemicals', 3) - st;
    const fallTo = (t0, lt) => seg(lt, t0 - 0.1, t0 + 0.45);
    add({ id: 'S05', at: st, cam: [540, 760], note: 'rubber bales, an oil drop and powder fall into the hopper on their words, dough darkens',
      draw(lt, d, t) {
        bg();
        const dark = seg(lt, sy + 0.4, ch + 0.8);
        K.mixer(540, 920, 1.0, t, mixHex(C.latex, DOUGH, dark), 1);
        const hop = [540, 450];
        const drop = (p, draw) => { if (p <= 0 || p >= 1) return; const y = lerp(-150, hop[1], eio(p)); draw(lerp(540 + 0, hop[0], p), y, 1 - seg(p, 0.85, 1)); };
        drop(fallTo(sy, lt), (x, y) => { rr(x - 110, y - 60, 220, 120, 16); ctx.fillStyle = C.rubber; ctx.fill(); line([[x - 80, y - 20], [x + 80, y - 20]], C.rubberHi, 8); });
        drop(fallTo(oi, lt), (x, y) => { ctx.beginPath(); ctx.moveTo(x, y - 90); ctx.quadraticCurveTo(x + 70, y + 10, x, y + 50); ctx.quadraticCurveTo(x - 70, y + 10, x, y - 90); ctx.fillStyle = C.yellow; ctx.fill(); ell(x - 18, y, 10, 18, C.white); });
        const pc = seg(lt, ch - 0.1, ch + 0.7); if (pc > 0 && pc < 1) for (let i = 0; i < 30; i++) { const ph = (pc * 1.4 + rnd(i) * 0.4) % 1; circle(540 + (rnd(i + 4) - 0.5) * 120 * (1 - ph * 0.6), lerp(-60, 450, ph), 9, i % 2 ? C.yellow : C.white); }
        if (lt > sy) K.pill('SYNTHETIC RUBBER', 540, 230, 50, C.ink, C.white, eob(seg(lt, sy, sy + 0.3)) * (1 - seg(lt, oi - 0.1, oi)));
        if (lt > oi) K.pill('OIL', 540, 230, 50, C.ink, C.white, eob(seg(lt, oi, oi + 0.3)) * (1 - seg(lt, ch - 0.1, ch)));
        if (lt > ch) K.pill('CHEMICALS', 540, 230, 50, C.ink, C.white, eob(seg(lt, ch, ch + 0.3)));
      } });
    cue(st + sy + 0.35, 'thud', { gain: 0.6 }); cue(st + oi + 0.35, 'plop'); cue(st + ch, 'sparkle', { dur: 0.7, gain: 0.5 }); cue(st + 0.1, 'bubbles', { dur: d5() - 0.2, gain: 0.4 });
    function d5() { return cut(4) - st; }
  }

  // ── 5 · rolled into long sheets and strips ──────────────────────────────
  {
    const st = cut(4), ro = Wd('rolled', 4) - st, sh = Wd('sheets', 4) - st, stp = Wd('strips', 4) - st;
    add({ id: 'S06', at: st, cam: [600, 760], zoom: 0.1, note: 'dough squeezed between rollers into a sheet, slit into strips on "strips"',
      draw(lt, d, t) {
        bg();
        const k = seg(lt, ro - 0.2, d);
        ctx.save(); ctx.translate(lerp(0, 120, k), 0);
        ell(lerp(260, 330, k), 760, lerp(150, 60, k), lerp(110, 40, k), DOUGH);
        ctx.restore();
        K.rollers(420, 760, lt > ro - 0.2 ? lt : 0, lerp(0, 900, eio(k)), DOUGH, seg(lt, stp - 0.1, stp + 0.3));
        if (lt > sh) K.tag('SHEET', 860, 480, 860, 740, 56, eob(seg(lt, sh, sh + 0.3)) * (1 - seg(lt, stp - 0.1, stp)));
        if (lt > stp) K.tag('STRIPS', 860, 480, 900, 750, 56, eob(seg(lt, stp, stp + 0.3)));
      } });
    cue(st, 'whoosh'); cue(st + ro - 0.2, 'slide', { dur: d6() - ro, gain: 0.5 }); cue(st + sh, 'pop', { gain: 0.5 }); cue(st + stp, 'pop', { gain: 0.5 });
    function d6() { return cut(5) - st; }
  }

  // ── 6 · wrapped around a spinning drum ──────────────────────────────────
  {
    const st = cut(5), dr = Wd('drum', 5) - st;
    add({ id: 'S07', at: st, cam: [540, 760], zoom: 0.12, note: 'a rubber strip feeds down and wraps the spinning building drum',
      draw(lt, d, t) {
        bg();
        const k = eio(seg(lt, 0.3, d - 0.1));
        if (k < 1) { rr(400, -300, 280, 300 + 540 * (1 - 0) - 30, 6); ctx.fillStyle = DOUGH; ctx.fill(); }
        K.buildDrum(560, 820, 700, 440, t, [{ col: DOUGH, k, kind: 'rubber' }], 0);
        if (lt > dr) K.speedLines(220, 820, 1 - seg(lt, dr, dr + 0.8));
      } });
    cue(st, 'whoosh'); cue(st + 0.3, 'slide', { dur: 1.7, gain: 0.5 });
  }

  // ── 7 · fabric, steel belts and two rings of steel wire ────────────────
  {
    const st = cut(6), fa = Wd('fabric', 6) - st + 0.15, be = Wd('belts', 6) - st, ri = Wd('rings', 6) - st;
    add({ id: 'S08', at: st, cam: [560, 800], zoom: 0.08, note: 'fabric layer, steel belt layer, then two steel bead rings snap on, on their words',
      draw(lt, d, t) {
        bg();
        K.buildDrum(560, 820, 700, 440, t, [{ col: DOUGH, k: 1, kind: 'rubber' }, { col: C.fabric, k: eio(seg(lt, fa - 0.25, fa + 0.35)), kind: 'fabric' }, { col: C.metal, k: eio(seg(lt, be - 0.25, be + 0.35)), kind: 'steel' }], seg(lt, ri - 0.25, ri + 0.15));
        K.pill('FABRIC', 560, 420, 50, C.ink, C.white, lt > fa ? eob(seg(lt, fa, fa + 0.25)) * (1 - seg(lt, be - 0.15, be)) : 0);
        K.pill('STEEL BELTS', 560, 420, 50, C.ink, C.white, lt > be ? eob(seg(lt, be, be + 0.25)) * (1 - seg(lt, ri - 0.15, ri)) : 0);
        K.pill('STEEL BEAD RINGS', 560, 420, 50, C.ink, C.white, lt > ri ? eob(seg(lt, ri, ri + 0.25)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + fa - 0.2, 'slide', { dur: 0.5, gain: 0.5 }); cue(st + be - 0.2, 'slide', { dur: 0.5, gain: 0.5 }); cue(st + ri + 0.12, 'slam', { gain: 0.5 });
  }

  // ── 8 · the soft "green tire" goes into a hot mold ─────────────────────
  {
    const st = cut(7), gr = Wd('green', 7) - st, mo = Wd('mold', 7) - st;
    add({ id: 'S09', at: st, cam: [540, 780], note: 'smooth grey green tire pops in, GREEN TIRE tag, mould halves slam shut on "mold"',
      draw(lt, d, t) {
        bg();
        const pop = eob(seg(lt, 0, 0.3)), wob = Math.sin(lt * 9) * 0.04 * Math.exp(-lt * 1.5);
        ctx.save(); ctx.translate(540, 780); ctx.scale(1 + wob, 1 - wob); K.tire(0, 0, 320 * pop, { green: true, tread: 0, hub: false }); ctx.restore();
        K.mould(540, 780, 320, eio(seg(lt, mo - 0.45, mo)), seg(lt, mo, mo + 0.5));
        K.tag('GREEN = NOT YET COOKED', 540, 290, 540, 470, 56, lt > gr ? eob(seg(lt, gr, gr + 0.3)) * (1 - seg(lt, mo - 0.4, mo - 0.2)) : 0);
        if (lt > mo) K.burst(540, 470, 2, 1 - seg(lt, mo, mo + 0.4));
      } });
    cue(st, 'whoosh'); cue(st + 0.25, 'boing', { gain: 0.4 }); cue(st + gr, 'pop'); cue(st + mo, 'slam');
  }

  // ── 9a · a hot balloon inflates inside ──────────────────────────────────
  {
    const st = cut(8), bl = Wd('balloon', 8) - st, inf = Wd('inflates', 8) - st;
    add({ id: 'S10', at: st, cam: [540, 780], zoom: 0.14, note: 'closed glowing mould, orange bladder inflates in the middle, steam',
      draw(lt, d, t) {
        bg();
        const b = eio(seg(lt, inf - 0.2, d));
        K.tire(540, 780, 320 * (1 + b * 0.02), { green: true, tread: 0, hub: false });
        if (lt > bl - 0.1) { circle(540, 780, lerp(40, 190, b), mixHex(C.orange, C.red, 0.3)); circle(540, 780, lerp(30, 176, b), C.orange); ell(480, 720, 30 * b + 6, 16 * b + 4, C.yellow, -0.6); }
        K.mould(540, 780, 320, 1, 0.6 + 0.2 * Math.sin(t * 5));
        ctx.save(); ctx.strokeStyle = C.white; ctx.lineWidth = 12; ctx.lineCap = 'round'; for (let i = 0; i < 4; i++) { const ph = (lt * 0.9 + i / 4) % 1; ctx.globalAlpha = 0.7 * (1 - ph); ctx.beginPath(); for (let k = 0; k <= 8; k++) { const yy = 360 - ph * 220 - k * 14, xx = 330 + i * 140 + Math.sin(k * 0.9 + t * 5) * 16; k ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.stroke(); } ctx.restore();
      } });
    cue(st, 'whoosh'); cue(st + 0.1, 'sizzle', { dur: 1.8, gain: 0.5 }); cue(st + inf - 0.2, 'slide', { dur: 1.2, gain: 0.5 });
  }

  // ── 9b · pressing the tread into the rubber ────────────────────────────
  {
    const st = sub('pressing', 8), tr = Wd('tread', 8) - st, ru = Wd('rubber', 8) - st;
    add({ id: 'S11', at: st, cam: [540, 780], note: 'mould opens: the tire is now black with a deep tread, shine on "tread"',
      draw(lt, d, t) {
        bg();
        const open = eio(seg(lt, tr - 0.5, tr - 0.05));
        K.tire(540, 780, 326, { tread: seg(lt, tr - 0.5, tr - 0.3), hub: false, spin: lt > tr ? (lt - tr) * 0.6 : 0 });
        if (open < 1) K.mould(540, 780, 326, 1 - open, 0.6 * (1 - open));
        if (lt > tr) for (let i = 0; i < 5; i++) K.star(540 + Math.cos(i * 1.25 - 1) * 380, 780 + Math.sin(i * 1.25 - 1) * 380, 34, Math.sin(seg(lt, tr + i * 0.07, tr + 0.6 + i * 0.07) * Math.PI), C.yellow);
      } });
    cue(st + 0.05, 'sizzle', { dur: 0.5, gain: 0.4 }); cue(st + Math.max(0.1, tr - 0.5), 'whoosh'); cue(st + tr, 'sparkle', { dur: 0.7 }); cue(st + ru, 'pop', { gain: 0.5 });
  }

  // ── 10 · but here's the weird part ──────────────────────────────────────
  {
    const st = cut(9), wi = Wd('weird', 9) - st;
    add({ id: 'S12', at: st, cam: [540, 700], zoom: 0.1, note: 'hero close-up raises a finger, eyes go wide on "weird"',
      draw(lt) {
        K.room();
        const w = lt > wi, shake = w ? Math.sin(lt * 70) * 6 * Math.max(0, 1 - (lt - wi) * 2) : 0;
        K.man({ x: 540 + shake, y: 1300, s: 1.9, arm: K.armPose(K.ARM.down, K.ARM.point, eio(seg(lt, 0, 0.35))), finger: 0, eyes: w ? 'wide' : 'n', brow: w ? 1 : 0.4, mouth: w ? 'o' : 'smirk', smirk: !w });
        K.shockLines(540, 640, 300, w ? clamp((lt - wi) * 5) : 0);
      } });
    cue(st, 'whoosh'); cue(st + wi, 'boing', { gain: 0.5 });
  }

  // ── 11 · the first tires were actually white ────────────────────────────
  {
    const st = cut(10), fi = Wd('first', 10) - st, wh = Wd('white', 10) - st;
    add({ id: 'S13', at: st, cam: [540, 820], zoom: 0.1, note: 'vintage car rolls in on white tires, EARLY CARS pill, sparkle on "white"',
      draw(lt, d, t) {
        fillAll(C.sky); ctx.fillStyle = C.road; ctx.fillRect(-300, 1000, W + 600, 1200); ctx.fillStyle = C.white; for (let x = -200; x < W + 200; x += 220) ctx.fillRect(x, 1090, 120, 16);
        const p = eo(seg(lt, 0, 0.9)), x = lerp(-500, 560, p);
        K.oldCar(x, 900, 1.25, 1, -lerp(0, 9, p));
        K.pill('EARLY CARS', 540, 330, 56, C.ink, C.white, lt > fi ? eob(seg(lt, fi, fi + 0.3)) : 0);
        if (lt > wh) for (const wx of [-230, 250]) for (let i = 0; i < 3; i++) K.star(x + wx * 1.25 + Math.cos(i * 2.1) * 150, 937 + Math.sin(i * 2.1) * 150, 30, Math.sin(seg(lt, wh + i * 0.08, wh + 0.6 + i * 0.08) * Math.PI), C.yellow);
      } });
    cue(st, 'whoosh'); cue(st + 0.05, 'slide', { dur: 0.9, gain: 0.5 }); cue(st + fi, 'pop', { gain: 0.5 }); cue(st + wh, 'sparkle', { dur: 0.7 });
  }

  // ── 12 · adding carbon black turned them black ─────────────────────────
  {
    const st = cut(11), cb = Wd('carbon', 11) - st, bl = Wd('black', 11) - st, tu = Wd('turned', 11) - st;
    add({ id: 'S14', at: st, cam: [540, 800], note: 'black powder pours onto a white tire, it turns black on "turned them black"',
      draw(lt, d, t) {
        bg();
        const dark = eio(seg(lt, bl, tu + 0.6));
        K.tire(540, 880, 300, { white: 1 - dark, spin: lt * 0.8 });
        // the scoop + falling powder
        const sc = eob(seg(lt, 0, 0.3)), pour = seg(lt, cb, tu + 0.6);
        ctx.save(); ctx.translate(540, 280); ctx.rotate(lerp(0, 0.5, eio(seg(lt, cb - 0.2, cb + 0.1)))); ctx.scale(sc, sc);
        rr(-170, -70, 340, 140, 30); ctx.fillStyle = C.metal; ctx.fill(); rr(-150, -50, 300, 60, 20); ctx.fillStyle = C.rubber; ctx.fill(); ctx.restore();
        K.pill('CARBON BLACK', 540, 150, 46, C.ink, C.white, lt > cb ? eob(seg(lt, cb, cb + 0.3)) : 0);
        if (pour > 0 && pour < 1) for (let i = 0; i < 40; i++) { const ph = (lt * 1.8 + rnd(i)) % 1; circle(560 + (rnd(i + 3) - 0.5) * (60 + ph * 200), lerp(360, 760, ph), 8 + rnd(i) * 6, C.rubber); }
        if (lt > tu) { const q = seg(lt, tu, tu + 0.5); ctx.save(); ctx.globalAlpha = 1 - q; ctx.beginPath(); ctx.arc(540, 880, 300 + q * 120, 0, Math.PI * 2); ctx.lineWidth = 20; ctx.strokeStyle = C.rubber; ctx.stroke(); ctx.restore(); }
      } });
    cue(st, 'whoosh'); cue(st + cb, 'slide', { dur: 1.2, gain: 0.5 }); cue(st + tu + 0.4, 'thud', { gain: 0.6 });
  }

  // ── 13 · and made them last way longer ──────────────────────────────────
  {
    const st = cut(12), la = Wd('last', 12) - st, lo = Wd('longer', 12) - st;
    add({ id: 'S15', at: st, cam: [540, 800], note: 'white tire goes flat with a red X, black tire keeps rolling with speed lines',
      draw(lt, d, t) {
        fillAll(C.sky); ctx.fillStyle = C.road; ctx.fillRect(-300, 1060, W + 600, 1200);
        const fl = eio(seg(lt, la - 0.3, la + 0.1));
        ctx.save(); ctx.translate(790, 1060); ctx.scale(1 + fl * 0.25, 1 - fl * 0.35); K.tire(0, -200, 200, { white: 1, tread: 0.3 }); ctx.restore();
        if (lt > la) K.redX(790, 860, 0.45, eob(seg(lt, la, la + 0.25)));
        const bounce = Math.abs(Math.sin(lt * 7)) * 14;
        K.tire(300, 860 - bounce, 200, { spin: lt * 8 });
        K.speedLines(110, 860 - bounce, 1);
        if (lt > lo) K.star(310, 560, 50, Math.sin(seg(lt, lo, lo + 0.6) * Math.PI), C.yellow);
      } });
    cue(st, 'whoosh'); cue(st + la - 0.1, 'boing', { gain: 0.5 }); cue(st + la + 0.05, 'slam', { gain: 0.5 }); cue(st + lo, 'sparkle', { dur: 0.6 });
  }

  // ── 14 · that black tire? It started as white tree sap ─────────────────
  {
    const st = cut(13), tt = Wd('tire', 13) - st, sa = Wd('started', 13) - st, sp = Wd('sap', 13) - st;
    add({ id: 'S16', at: st, cam: [540, 880], zoom: 0.08, note: 'hero holds a black tire; it melts down into a cup of white sap on "started… sap" (loops to the hook)',
      draw(lt) {
        K.room();
        const er = eio(seg(lt, sa, sp + 0.35)), cutY = lerp(-170, 210, er);
        K.man({ x: 540, y: 1030, s: 1.6, arm: K.armPose(K.ARM.down, K.ARM.hold, eio(seg(lt, 0, 0.3))), eyes: 'n', brow: lt > tt ? 0.7 : 0.2,
          mouth: lt > sp ? 'grin' : 'smirk', smirk: lt <= sp,
          front: () => {
            if (er < 1) { ctx.save(); ctx.beginPath(); ctx.rect(-400, cutY, 800, 600); ctx.clip(); K.tire(0, 20, 180, { spin: lt * 0.5 }); ctx.restore(); }
            for (let i = 0; i < 24 && er > 0 && er < 1; i++) { const ph = (lt * 2.4 + rnd(i)) % 1, x = (rnd(i + 7) - 0.5) * 220; ell(x, lerp(cutY, 70, ph), 9, 13, C.latex); }
            if (er > 0) K.latexCup(0, 110, 1.25 * Math.min(1, er * 2), er);
          } });
        if (lt > sp) for (let i = 0; i < 5; i++) K.star(540 + Math.cos(i * 1.3) * 300, 1100 + Math.sin(i * 1.3) * 80 - 100, 30, Math.sin(seg(lt, sp + i * 0.08, sp + 0.7 + i * 0.08) * Math.PI), C.yellow);
      } });
    cue(st, 'whoosh'); cue(st + tt, 'pop', { gain: 0.4 }); cue(st + sa, 'sparkle', { dur: sp - sa + 0.6 }); cue(st + sp + 0.1, 'plop', { gain: 0.6 });
  }

  return { shots: S, cues: CUES };
}
