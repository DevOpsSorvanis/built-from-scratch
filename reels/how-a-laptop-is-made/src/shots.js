// HOW IS A LAPTOP MADE?: the shot list (the only file that changes per video, with script.json).
// A shot: { id, at, cam: [cx, cy], zoom, note, draw(lt, d, t) }  · lt = time in shot, d = shot length, t = film time.
// It runs until the next shot's `at`; the last one ends at T.dur. Cut = L(i) - 0.08 (picture changes just before the line).
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, fillAll, circle, ell, line, rr } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const sub = (word, i) => Wd(word, i) - 0.1;            // a second shot inside a long line, just before `word`
  const bg = () => fillAll(C.bg);

  // ── 1 · HOOK: sand in his hand… a laptop? ───────────────────────────────
  {
    const st = cut(0), sand = Wd('sand', 0) - st, lap = Wd('laptop', 0) - st;
    add({ id: 'S01', at: st, cam: [560, 820], note: 'hero holds a pile of sand, laptop pops in on "laptop"',
      draw(lt) {
        K.room();
        const arm = K.armPose(K.ARM.down, K.ARM.palm, eio(seg(lt, 0, 0.35)));
        const pulse = lt > sand ? Math.exp(-(lt - sand) * 5) : 0;
        const pop = lt > lap ? eob(seg(lt, lap, lap + 0.25)) : 0;
        K.man({ x: 600, y: 1210, s: 1.2, arm, look: pop > 0 ? -1 : 0, brow: pop > 0 ? 0.9 : 0.3, mouth: pop > 0 ? 'o' : 'smile', eyes: pop > 0 ? 'wide' : 'n',
          holding: (x, y) => K.sandPile(x + 6, y + 30, 0.42 * (1 + pulse * 0.25)) });
        if (pulse > 0.05) for (let i = 0; i < 4; i++) K.star(940 + Math.cos(i * 1.6) * 90, 1000 + Math.sin(i * 1.6) * 60, 22 * pulse, pulse, C.yellow);
        if (pop > 0) { K.laptop(250, 600, 0.6 * pop); bigText('?', 445, 360, 200, C.yellow, 0.15, pop); }
      } });
    cue(st + sand, 'sparkle', { dur: 0.5, gain: 0.5 }); cue(st + lap, 'pop'); cue(st + lap + 0.05, 'boing', { gain: 0.4 });
  }

  // ── 2a · the sand pours into a crucible and melts ──────────────────────
  {
    const st = cut(1), melt = Wd('melted', 1) - st, end = sub('purified', 1);
    add({ id: 'S02', at: st, cam: [540, 880], zoom: 0.12, note: 'sand pours into a crucible, glows and melts on "melted"',
      draw(lt, d, t) {
        bg();
        const m = eio(seg(lt, melt - 0.1, melt + 0.5));
        // hopper + falling stream (stops as it melts)
        ctx.fillStyle = C.metalDark; ctx.beginPath(); ctx.moveTo(380, 200); ctx.lineTo(700, 200); ctx.lineTo(570, 360); ctx.lineTo(510, 360); ctx.closePath(); ctx.fill();
        rr(500, 340, 80, 40, 8); ctx.fillStyle = C.chipTop; ctx.fill();
        const flow = 1 - seg(lt, melt - 0.25, melt);
        if (flow > 0) for (let i = 0; i < 40; i++) { const ph = (lt * 1.6 + rnd(i)) % 1, y = 380 + ph * 460; if (y > 380 + flow * 470) continue; circle(540 + (rnd(i + 3) - 0.5) * 34, y, 7, i % 3 ? C.sand : C.sandShade); }
        K.crucible(540, 900, 1.05, m, t);
        K.sandPile(540, 890, 1.0, Math.min(seg(lt, 0, 1.0) * 0.9 + 0.1, 1) * (1 - m));
      } });
    cue(st + 0.1, 'slide', { dur: melt - 0.2, gain: 0.5 }); cue(st + melt - 0.05, 'sizzle', { dur: end - st - melt + 0.1, gain: 0.7 });
  }

  // ── 2b · purified into super pure silicon ───────────────────────────────
  {
    const st = sub('purified', 1), sup = Wd('super', 1) - st, si = Wd('silicon', 1) - st;
    add({ id: 'S03', at: st, cam: [540, 760], note: 'red impurity specks fly off a silicon lump, 99.9999999% tag on "silicon"',
      draw(lt) {
        bg();
        const land = eob(seg(lt, 0, 0.35));
        K.siliconLump(540, lerp(420, 800, land), 1.9, Math.sin(lt * 1.2) * 0.06);
        for (let i = 0; i < 14; i++) {
          const an = rnd(i) * Math.PI * 2, t0 = 0.3 + rnd(i + 9) * 0.5, p = seg(lt, t0, t0 + 0.7);
          if (p >= 1) continue;
          const r = 110 + eo(p) * 420; circle(540 + Math.cos(an) * r, 800 + Math.sin(an) * r * 0.8, 14 * (1 - p * 0.5), C.red);
        }
        if (lt > sup) for (let i = 0; i < 6; i++) { const ph = ((lt - sup) * 1.3 + i / 6) % 1; K.star(540 + Math.cos(i * 1.9) * 230, 800 + Math.sin(i * 1.9) * 170, 34 * Math.sin(ph * Math.PI), 1, C.yellow); }
        K.tag('99.9999999% PURE', 540, 400, 540, 620, 58, lt > si ? eob(seg(lt, si, si + 0.3)) : 0);
      } });
    cue(st + 0.32, 'thud'); cue(st + 0.4, 'pop', { gain: 0.35 }); cue(st + sup, 'sparkle', { dur: 1.2 }); cue(st + si, 'pop');
  }

  // ── 3a · a giant crystal is pulled out of the melt ──────────────────────
  {
    const st = cut(2), cry = Wd('crystal', 2) - st;
    add({ id: 'S04', at: st, cam: [540, 760], zoom: 0.1, note: 'ingot grows upward out of the glowing melt, spinning',
      draw(lt, d, t) {
        bg();
        const len = lerp(30, 640, eio(seg(lt, 0.1, cry + 0.2)));
        K.ingot(540, 1046, 1, len, lt * 3);
        K.crucible(540, 1060, 0.85, 1, t);
        if (lt > cry) { const a = seg(lt, cry, cry + 0.2); for (let i = 0; i < 5; i++) K.star(450 + rnd(i) * 180, 1046 - len + 40 + rnd(i + 4) * (len - 80), 30 * a, Math.sin(((lt - cry) * 2 + i * 0.2) * Math.PI), C.white); }
      } });
    cue(st + 0.1, 'slide', { dur: cry, gain: 0.5 }); cue(st + cry, 'sparkle', { dur: 0.7 });
  }

  // ── 3b · sliced into wafers ─────────────────────────────────────────────
  {
    const st = sub('sliced', 2), waf = Wd('wafers', 2) - st, N = 5;
    add({ id: 'S05', at: st, cam: [540, 760], note: 'slices peel off the ingot and turn face-on as wafers',
      draw(lt) {
        bg();
        const taken = Array.from({ length: N }, (_, i) => lt > 0.08 + i * 0.12).filter(Boolean).length;
        const x0 = 190 + taken * 16;
        // the ingot lying down (right end runs off screen)
        rr(x0, 430, 1200, 200, 0); ctx.fillStyle = C.metal; ctx.fill();
        ctx.fillStyle = C.metalLight; ctx.fillRect(x0, 462, 1200, 22); ctx.fillStyle = C.metalDark; ctx.fillRect(x0, 590, 1200, 40);
        ell(x0, 530, 30, 100, C.metalLight); ell(x0, 530, 22, 92, C.metal);
        line([[x0 - 6, 380], [x0 - 6, 680]], C.metalDark, 6);                           // the cutting wire
        for (let i = 0; i < N; i++) {
          const t0 = 0.08 + i * 0.12, p = eio(seg(lt, t0, t0 + 0.5)); if (lt < t0) continue;
          const tx = 160 + i * 190, ty = 980, x = lerp(x0 - 20, tx, p), y = lerp(530, ty, p) - Math.sin(p * Math.PI) * 120;
          K.wafer(x, y, lerp(100, 88, p), { rot: Math.PI / 2, sy: lerp(0.22, 1, p), shine: lt > waf ? seg(lt, waf + i * 0.06, waf + 0.45 + i * 0.06) : -1 });
        }
      } });
    for (let i = 0; i < N; i++) cue(st + 0.08 + i * 0.12, 'pop', { gain: 0.3 }); cue(st + waf, 'sparkle', { dur: 0.7 });
  }

  // ── 4 · in rooms cleaner than a hospital ────────────────────────────────
  {
    const st = cut(3), cl = Wd('cleaner', 3) - st, ho = Wd('hospital', 3) - st;
    add({ id: 'S06', at: st, cam: [540, 820], note: 'yellow-lit cleanroom, hero in a bunny suit waves, hospital badge on "hospital"',
      draw(lt, d, t) {
        K.cleanroom(t);
        const w = 0.5 + 0.5 * Math.sin(lt * 9);
        K.man({ x: 540, y: 1130, s: 1.12, suit: true, arm: K.armPose(K.ARM.down, K.armPose(K.ARM.wave, K.ARM.point, w), eio(seg(lt, 0, 0.3))), brow: 0.3, eyes: lt > cl ? 'closed' : 'n' });
        if (lt > cl) for (let i = 0; i < 7; i++) { const ph = ((lt - cl) * 1.6 + i / 7) % 1; K.star(540 + Math.cos(i * 0.9 + 0.4) * 330, 860 + Math.sin(i * 0.9 + 0.4) * 300, 40 * Math.sin(ph * Math.PI), 1, C.white); }
        const b = lt > ho ? eob(seg(lt, ho, ho + 0.3)) : 0;
        if (b > 0) { ctx.save(); ctx.translate(250, 450); ctx.scale(b, b);
          rr(-95, -95, 190, 190, 30); ctx.fillStyle = C.white; ctx.fill(); rr(-26, -70, 52, 140, 8); ctx.fillStyle = C.red; ctx.fill(); rr(-70, -26, 140, 52, 8); ctx.fill();
          for (let i = 0; i < 9; i++) circle(-80 + rnd(i) * 160, -80 + rnd(i + 2) * 160, 6, C.ink); ctx.restore(); }
      } });
    cue(st, 'whoosh'); cue(st + cl, 'sparkle', { dur: 1.0 }); cue(st + ho, 'pop');
  }

  // ── 5a · machines use light to print… ───────────────────────────────────
  {
    const st = cut(4), li = Wd('light', 4) - st, pr = Wd('print', 4) - st;
    add({ id: 'S07', at: st, cam: [540, 820], zoom: 0.1, note: 'lithography: beam turns on on "light", chip grid prints onto the wafer',
      draw(lt, d, t) {
        fillAll(C.fab);
        const on = lt > li ? seg(lt, li, li + 0.12) : 0, bx = 540 + Math.sin((lt - li) * 7) * 190;
        K.wafer(540, 1050, 360, { sy: 0.36, grid: on > 0 ? seg(lt, li + 0.05, d + 0.05) : 0 });
        if (on > 0) { ctx.save(); ctx.globalAlpha = 0.35 * on; ctx.fillStyle = C.yellow; ctx.beginPath(); ctx.moveTo(490, 470); ctx.lineTo(590, 470); ctx.lineTo(bx + 110, 1050); ctx.lineTo(bx - 110, 1050); ctx.closePath(); ctx.fill();
          ctx.globalAlpha = 0.75 * on; ctx.fillStyle = C.white; ctx.beginPath(); ctx.moveTo(515, 470); ctx.lineTo(565, 470); ctx.lineTo(bx + 50, 1050); ctx.lineTo(bx - 50, 1050); ctx.closePath(); ctx.fill(); ctx.restore();
          ell(bx, 1050, 70, 24, C.white); }
        // the machine + its lens + the patterned mask
        rr(220, 60, 640, 320, 30); ctx.fillStyle = C.metal; ctx.fill(); rr(260, 100, 260, 90, 14); ctx.fillStyle = C.chipTop; ctx.fill();
        circle(800, 140, 18, on > 0 ? C.yellow : C.metalDark);
        ctx.beginPath(); ctx.moveTo(420, 380); ctx.lineTo(660, 380); ctx.lineTo(590, 470); ctx.lineTo(490, 470); ctx.closePath(); ctx.fillStyle = C.metalDark; ctx.fill();
        rr(330, 560, 420, 44, 8); ctx.fillStyle = C.chipTop; ctx.fill(); for (let i = 0; i < 9; i++) { rr(350 + i * 44, 570, 26, 24, 3); ctx.fillStyle = i % 2 ? C.fab : C.metalLight; ctx.fill(); }
      } });
    cue(st, 'whoosh'); cue(st + li, 'sparkle', { dur: 0.6, gain: 0.6 }); cue(st + li + 0.05, 'slide', { dur: d0(st) - li - 0.1, gain: 0.35 });
    function d0(s) { return sub('billions', 4) - s; }
  }

  // ── 5b · …billions of tiny switches onto every chip ────────────────────
  {
    const st = sub('billions', 4), ch = Wd('chip', 4) - st, N = 11, CS = 70;
    add({ id: 'S08', at: st, cam: [540, 760], zoom: 0.08, note: 'inside the chip: a grid of switches flicks on, shrinks into a chip on "chip"',
      draw(lt, d, t) {
        K.xray(t);
        const z = eio(seg(lt, ch - 0.12, ch + 0.3)), sc = lerp(1, 0.3, z);
        if (z > 0) K.chip(540, 760, lerp(0.4, 1.85, z));
        ctx.save(); ctx.translate(540, 760); ctx.scale(sc, sc);
        for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
          const k = j * N + i, dist = Math.hypot(i - 5, j - 5), t0 = 0.05 + dist * 0.09 + rnd(k) * 0.12;
          let on = lt > t0 ? 1 : 0;
          if (on && ((Math.floor(lt * 5 + rnd(k + 50) * 5) + k) % 7 === 0)) on = 0;     // they keep flicking
          K.switchIcon((i - 5) * CS, (j - 5) * CS, CS * 0.78, on);
        }
        ctx.restore();
      } });
    cue(st, 'whoosh'); cue(st + 0.05, 'sparkle', { dur: 1.3 }); cue(st + ch, 'pop');
  }

  // ── 6 · robots place over a thousand parts ──────────────────────────────
  {
    const st = cut(5), d6 = cut(6) - st;
    const P = [['chip', 560, 720], ['ram', 290, 560], ['ram', 290, 700], ['ram', 290, 840], ['cap', 760, 560], ['res', 780, 680], ['cap', 840, 560],
      ['res', 880, 680], ['cap', 920, 560], ['res', 780, 780], ['res', 880, 780], ['cap', 480, 960], ['chip', 870, 960], ['cap', 580, 960], ['cap', 680, 960]];
    const t0 = 0.3, step = (d6 - 0.8) / P.length, tp = (i) => t0 + (i + 1) * step;
    add({ id: 'S09', at: st, cam: [560, 760], zoom: 0.08, note: 'pick-and-place head zips around the board, parts pop in, counter to 1,000+',
      draw(lt) {
        bg();
        K.pcb(560, 760, 880, 680);
        let placed = 0; while (placed < P.length && lt >= tp(placed)) placed++;
        for (let i = 0; i < placed; i++) K.part(P[i][0], P[i][1], P[i][2], eob(seg(lt, tp(i), tp(i) + 0.15)));
        let hx, hy;
        if (placed >= P.length) { const q = eio(seg(lt, tp(P.length - 1), tp(P.length - 1) + 0.4)); hx = lerp(P[P.length - 1][1], 1000, q); hy = lerp(P[P.length - 1][2] - 10, 420, q); }
        else { const a = placed ? P[placed - 1] : [0, 560, 330], b = P[placed], q = eio(seg(lt, placed ? tp(placed - 1) : 0, tp(placed))); hx = lerp(a[1], b[1], q); hy = lerp(a[2] - 10, b[2] - 10, q); }
        const carrying = placed < P.length ? (x, y) => K.part(P[placed][0], x, y + 6, 0.8) : null;
        K.robotHead(hx, hy - 30, 170, carrying);
        const n = Math.round(lerp(0, 1000, eio(seg(lt, t0, d6 - 0.35))));
        K.pill(n >= 1000 ? '1,000+ PARTS' : n.toLocaleString('en-US'), 560, 1180, 54, C.ink, C.white, eob(seg(lt, 0.1, 0.35)));
      } });
    cue(st, 'whoosh'); for (let i = 0; i < P.length; i += 2) cue(st + tp(i), 'pop', { gain: 0.35 });
  }

  // ── 7 · an oven melts the solder ────────────────────────────────────────
  {
    const st = cut(6), so = Wd('solder', 6) - st, lk = Wd('lock', 6) - st;
    const parts = [['chip', -40, -10], ['ram', -150, -10], ['cap', 90, -60], ['cap', 90, 30], ['res', 160, -20]];
    add({ id: 'S10', at: st, cam: [540, 780], note: 'board rides into a glowing reflow oven, solder shines, exits on "lock"',
      draw(lt, d, t) {
        bg();
        ctx.fillStyle = C.chipBlack; ctx.fillRect(-300, 990, W + 600, 34); for (let x = -200; x < W + 200; x += 90) circle(x + (lt * 200) % 90, 1007, 12, C.metalDark);
        const bx = lt < lk - 0.1 ? lerp(-260, 540, eo(seg(lt, 0, 0.6))) : lerp(540, 1380, eio(seg(lt, lk - 0.1, d)));
        const heat = seg(lt, 0.45, 1.0) * (1 - seg(lt, lk, lk + 0.6) * 0.6), shiny = seg(lt, so - 0.25, so + 0.2);
        ctx.save(); ctx.translate(bx, 880); K.pcb(0, 0, 400, 210);
        for (const [k, x, y] of parts) K.part(k, x, y, k === 'chip' ? 0.8 : 0.75, lt > lk ? 1 - seg(lt, lk + 0.5, lk + 0.9) : 0);
        for (let i = 0; i < 8; i++) { const jx = -150 + i * 44, jy = 80; circle(jx, jy, 10, shiny > rnd(i) * 0.6 ? C.metalLight : C.metalDark); if (shiny > 0.5) circle(jx - 3, jy - 3, 3, C.white); }
        ctx.restore();
        K.oven(540, 760, 720, 560, heat, t);
        K.tag('SOLDER', 540, 330, Math.min(bx + 20, 900), 940, 56, lt > so ? eob(seg(lt, so, so + 0.3)) * (1 - seg(lt, lk - 0.1, lk + 0.1)) : 0);
        if (lt > lk) K.burst(bx, 860, 2.2, 1 - seg(lt, lk, lk + 0.5));
      } });
    cue(st, 'whoosh'); cue(st + 0.1, 'slide', { dur: 0.5 }); cue(st + 0.45, 'sizzle', { dur: lk - 0.45, gain: 0.6 }); cue(st + so, 'pop', { gain: 0.5 }); cue(st + lk, 'zip');
  }

  // ── 8 · the case is carved from solid aluminum ──────────────────────────
  {
    const st = cut(7), cv = Wd('carved', 7) - st, al = Wd('aluminum', 7) - st;
    add({ id: 'S11', at: st, cam: [540, 800], zoom: 0.1, note: 'milling bit spins across a metal block, carving the laptop pocket; shine on "aluminum"',
      draw(lt, d) {
        bg();
        const drop = eob(seg(lt, 0, 0.4)), carve = eio(seg(lt, cv - 0.35, al + 0.25));
        ctx.save(); ctx.translate(0, lerp(-900, 0, drop)); K.alBlock(540, 820, 740, 480, carve); ctx.restore();
        const left = 540 - 370 + 40, bx = left + Math.max(30, (740 - 80) * carve) - 20, by = 820 + Math.sin(lt * 10) * 130 * (carve > 0 && carve < 1 ? 1 : 0);
        const lower = eio(seg(lt, 0.35, cv - 0.3)), exit = eio(seg(lt, al + 0.3, al + 0.7));
        const bitX = lerp(bx, 1250, exit), bitY = lerp(300, by, lower);
        rr(bitX - 30, -300, 60, bitY + 300 - 70, 10); ctx.fillStyle = C.metalDark; ctx.fill();
        if (carve > 0 && carve < 1) for (let i = 0; i < 18; i++) {
          const ph = (lt * 2.2 + rnd(i)) % 1, an = -0.4 - rnd(i + 3) * 2.4;
          ctx.save(); ctx.globalAlpha = 1 - ph; ctx.translate(bitX + Math.cos(an) * (70 + ph * 260), bitY + Math.sin(an) * (70 + ph * 260) + ph * ph * 200); ctx.rotate(ph * 8 + i);
          ctx.beginPath(); ctx.arc(0, 0, 14, 0, 4.2); ctx.strokeStyle = C.metalLight; ctx.lineWidth = 7; ctx.stroke(); ctx.restore();
        }
        K.millBit(bitX, bitY, 58, lt * 30);
        if (lt > al) { const p = seg(lt, al, al + 0.6); ctx.save(); rr(170, 580, 740, 480, 26); ctx.clip(); ctx.rotate(-0.4); ctx.fillStyle = C.white; ctx.globalAlpha = 0.5; ctx.fillRect(lerp(-200, 1300, p), 0, 70, 2400); ctx.restore(); }
      } });
    cue(st + 0.38, 'thud'); cue(st + cv - 0.35, 'slide', { dur: al - cv + 0.6, gain: 0.55 }); cue(st + al, 'sparkle', { dur: 0.6 });
  }

  // ── 9 · screen, battery, keyboard click into place ──────────────────────
  {
    const st = cut(8), sc = Wd('screen', 8) - st, ba = Wd('battery', 8) - st, kb = Wd('keyboard', 8) - st, ck = Wd('click', 8) - st;
    add({ id: 'S12', at: st, cam: [540, 760], note: 'flat laptop from above: screen, battery, keyboard drop in on their words, lights up on "click"',
      draw(lt) {
        bg();
        const lit = seg(lt, ck, ck + 0.25);
        K.laptopTop(540, 770, 1, { screen: eo(seg(lt, sc - 0.3, sc + 0.05)), battery: eo(seg(lt, ba - 0.3, ba + 0.05)), keys: eo(seg(lt, kb - 0.25, kb + 0.05)), lit });
        if (lt > ck) { K.burst(540, 560, 3.2, 1 - seg(lt, ck, ck + 0.5)); for (let i = 0; i < 4; i++) K.star(300 + i * 160, 380 + (i % 2) * 60, 30, Math.sin(seg(lt, ck + i * 0.1, ck + 0.6 + i * 0.1) * Math.PI), C.yellow); }
      } });
    cue(st, 'whoosh'); cue(st + sc + 0.03, 'thud', { gain: 0.7 }); cue(st + ba + 0.03, 'thud', { gain: 0.7 }); cue(st + kb + 0.03, 'thud', { gain: 0.7 }); cue(st + ck, 'pop'); cue(st + ck + 0.05, 'sparkle', { dur: 0.6 });
  }

  // ── 10 · but here's the wild part ───────────────────────────────────────
  {
    const st = cut(9), wi = Wd('wild', 9) - st;
    add({ id: 'S13', at: st, cam: [540, 700], zoom: 0.1, note: 'hero close-up raises a finger, eyes go wide on "wild"',
      draw(lt) {
        K.room();
        const w = lt > wi, shake = w ? Math.sin(lt * 70) * 6 * Math.max(0, 1 - (lt - wi) * 2) : 0;
        K.man({ x: 540 + shake, y: 1300, s: 1.9, arm: K.armPose(K.ARM.down, K.ARM.point, eio(seg(lt, 0, 0.35))), finger: 0, eyes: w ? 'wide' : 'n', brow: w ? 1 : 0.4, mouth: w ? 'o' : 'smirk', smirk: !w });
        K.shockLines(540, 640, 300, w ? clamp((lt - wi) * 5) : 0);
      } });
    cue(st, 'whoosh'); cue(st + wi, 'boing', { gain: 0.5 });
  }

  // ── 11 · the tiniest wires on that chip ────────────────────────────────
  {
    const st = cut(10), ti = Wd('tiniest', 10) - st, wr = Wd('wires', 10) - st;
    add({ id: 'S14', at: st, cam: [600, 720], zoom: 0.14, note: 'magnifier slides over a chip; inside: dense cyan wires, current flows on "wires"',
      draw(lt, d, t) {
        bg();
        K.chip(540, 760, 2.3);
        const p = eo(seg(lt, 0, ti + 0.25)), mx = lerp(1300, 600, p), my = lerp(260, 700, p), r = lerp(240, 270, seg(lt, wr, wr + 0.3));
        K.magnifier(mx, my, r, () => {
          ctx.fillStyle = C.navy; ctx.fillRect(mx - r, my - r, r * 2, r * 2);
          const ox = (t * 20) % 44;
          for (let y = my - r; y < my + r; y += 30) line([[mx - r, y], [mx + r, y]], C.cyan, 9);
          for (let x = mx - r + ox; x < mx + r; x += 88) { line([[x, my - r], [x, my + r]], C.cyan, 5); for (let y = my - r; y < my + r; y += 60) circle(x, y, 8, C.white); }
          if (lt > wr) { ctx.globalAlpha = clamp((lt - wr) * 4); for (let k = 0; k < 10; k++) { const y = my - r + 15 + Math.floor(rnd(k) * (2 * r / 30)) * 30, x = mx - r + ((t * 500 + rnd(k + 9) * 600) % (2 * r)); line([[x, y], [x + 40, y]], C.yellow, 9); } ctx.globalAlpha = 1; }
        });
      } });
    cue(st, 'whoosh'); cue(st + 0.05, 'slide', { dur: ti + 0.2, gain: 0.5 }); cue(st + wr, 'sparkle', { dur: 0.8 });
  }

  // ── 12 · thousands of times thinner than a hair ─────────────────────────
  {
    const st = cut(11), th = Wd('thousands', 11) - st, tn = Wd('thinner', 11) - st, ha = Wd('hair', 11) - st;
    add({ id: 'S15', at: st, cam: [600, 740], zoom: 0.08, note: 'a giant human hair next to a hairline chip wire; ring on "thinner", HUMAN HAIR tag on "hair"',
      draw(lt, d, t) {
        bg();
        K.hairStrand(lerp(-400, 320, eo(seg(lt, th - 0.2, th + 0.25))), 460, t);
        const wa = seg(lt, 0.45, 0.65);
        if (wa > 0) { ctx.save(); ctx.globalAlpha = wa; line([[840, 420], [840, 1160]], C.ink, 3); ctx.restore(); }
        K.tag('CHIP WIRE', 840, 330, 840, 520, 52, eob(seg(lt, 0.45, 0.75)));
        if (lt > tn) { const p = eob(seg(lt, tn, tn + 0.3)); ctx.beginPath(); ctx.arc(840, 800, 70 * p, 0, Math.PI * 2); ctx.lineWidth = 12; ctx.strokeStyle = C.yellow; ctx.stroke(); K.burst(840, 800, 2.2 * p, 1 - seg(lt, tn + 0.2, tn + 0.8)); }
        K.pill('HUMAN HAIR', 320, 330, 52, C.ink, C.white, lt > ha ? eob(seg(lt, ha, ha + 0.3)) : 0);
      } });
    cue(st + th - 0.2, 'slide', { dur: 0.45, gain: 0.5 }); cue(st + 0.5, 'pop', { gain: 0.5 }); cue(st + tn, 'boing', { gain: 0.4 }); cue(st + ha, 'pop');
  }

  // ── 13 · that laptop you're holding? It started as sand ────────────────
  {
    const st = cut(12), lp = Wd('laptop', 12) - st, ho = Wd('holding', 12) - st, sa = Wd('started', 12) - st, sd = Wd('sand', 12) - st;
    add({ id: 'S16', at: st, cam: [540, 880], zoom: 0.08, note: 'hero holds the laptop to camera; it crumbles into sand on "started… sand" (loops to the hook)',
      draw(lt) {
        K.room();
        const er = eio(seg(lt, sa, sd + 0.35)), cutY = lerp(-185, 100, er);
        K.man({ x: 540, y: 1130, s: 1.6, arm: K.armPose(K.ARM.down, K.ARM.hold, eio(seg(lt, 0, 0.3))), eyes: 'n', brow: lt > ho ? 0.7 : 0.2,
          mouth: lt > sd ? 'grin' : 'smirk', smirk: lt <= sd,
          front: () => {
            if (er < 1) { ctx.save(); ctx.beginPath(); ctx.rect(-400, cutY, 800, 400); ctx.clip(); K.laptop(0, 40, 0.5, { glow: lt > lp ? Math.exp(-(lt - lp) * 4) : 0 }); ctx.restore(); }
            for (let i = 0; i < 34 && er > 0 && er < 1; i++) { const ph = (lt * 2.4 + rnd(i)) % 1, x = (rnd(i + 7) - 0.5) * 260; circle(x, lerp(cutY, 66, ph), 6, i % 3 ? C.sand : C.sandShade); }
            K.sandPile(0, 72, 0.8, er);
          } });
        if (lt > sd) for (let i = 0; i < 5; i++) K.star(540 + Math.cos(i * 1.3) * 300, 1170 + Math.sin(i * 1.3) * 80 - 100, 30, Math.sin(seg(lt, sd + i * 0.08, sd + 0.7 + i * 0.08) * Math.PI), C.yellow);
      } });
    cue(st, 'whoosh'); cue(st + lp, 'pop', { gain: 0.4 }); cue(st + sa, 'sparkle', { dur: sd - sa + 0.6 }); cue(st + sd + 0.1, 'slide', { dur: 0.5, gain: 0.5 });
  }

  return { shots: S, cues: CUES };
}
